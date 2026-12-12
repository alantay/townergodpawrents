// The only admin file that knows about Astro and env vars. Routes and the
// page call these; everything else is plain, tested code.
import { getCollection } from "astro:content";
import { getSecret } from "astro:env/server";
import { Redis } from "@upstash/redis";
import { put } from "@vercel/blob";
import addEntryMd from "../../../docs/agents/add-entry.md?raw";
import voiceMd from "../../../docs/agents/voice.md?raw";
import { parseDiary } from "../diary-file.ts";
import { dateStr, type Stay } from "../guests.ts";
import { isAuthed, loginApi } from "./auth.ts";
import { entriesApi } from "./entries-api.ts";
import { gitHub, type GitHub } from "./github.ts";
import { openAI } from "./openai.ts";
import { gemini } from "./gemini.ts";
import { rotateAi } from "./rotate-ai.ts";
import { notesApi } from "./notes-api.ts";
import { redisNotesStore, type Note } from "./notes-store.ts";
import { polishApi } from "./polish-api.ts";
import { postApi } from "./post-entry.ts";
import { polishRules } from "./prompts.ts";
import { redisStore, type KeyStore } from "./store.ts";
import type { Ai, GuestInfo } from "./types.ts";
import { videoUploadApi } from "./video-upload.ts";

const REPO = "alantay/townergodpawrents";

const guestList = getCollection("guests").then((guests) =>
  guests.map((guest): GuestInfo => {
    const stays: Stay[] = guest.data.stays.map((stay) => ({ checkIn: dateStr(stay.checkIn), checkOut: dateStr(stay.checkOut) }));
    const recent = parseDiary(guest.body ?? "", stays, guest.id)
      .flatMap((day) => day.entries.map((entry) => entry.text))
      .filter(Boolean)
      .slice(0, 3);
    return { id: guest.id, name: guest.data.name, stays, recent };
  }),
);

export const adminGuests = (): Promise<GuestInfo[]> => guestList;

let redis: Redis | undefined;
function redisClient(): Redis {
  // Same variables as src/pages/api/reactions.ts.
  const url = getSecret("KV_REST_API_URL") ?? getSecret("UPSTASH_REDIS_REST_URL");
  const token = getSecret("KV_REST_API_TOKEN") ?? getSecret("UPSTASH_REDIS_REST_TOKEN");
  if (!url || !token) throw new Error("[admin] Redis isn't configured");
  // One quick retry, so a Redis outage costs a second, not the request.
  redis ??= new Redis({ url, token, retry: { retries: 1 } });
  return redis;
}
const store = (): KeyStore => redisStore(redisClient());
const notesStore = () => redisNotesStore(redisClient());

function gh(): GitHub {
  const token = getSecret("GITHUB_TOKEN");
  if (!token) throw new Error("[admin] GITHUB_TOKEN isn't set");
  return gitHub({ token, repo: REPO, branch: getSecret("ADMIN_BRANCH") || "main" });
}

function ai(): Ai {
  const openaiKey = getSecret("OPENAI_API_KEY");
  const geminiKey = getSecret("GEMINI_API_KEY");
  const shared = { voice: voiceMd, rules: polishRules(addEntryMd) };
  const providers: Ai[] = [];
  if (openaiKey) providers.push(openAI({ ...shared, key: openaiKey, model: getSecret("OPENAI_MODEL") }));
  if (geminiKey) providers.push(gemini({ ...shared, key: geminiKey, model: getSecret("GEMINI_MODEL") }));
  return rotateAi(providers);
}

function upload() {
  const token = getSecret("BLOB_READ_WRITE_TOKEN");
  if (!token) throw new Error("[admin] BLOB_READ_WRITE_TOKEN isn't set");
  return async (path: string, bytes: Uint8Array) =>
    (await put(path, Buffer.from(bytes), { access: "public", token, contentType: "image/jpeg", addRandomSuffix: true })).url;
}

const secret = () => getSecret("ADMIN_SECRET");

export const authed = (request: Request) => isAuthed(request, secret());
export const login = () => loginApi({ passphrase: getSecret("ADMIN_PASSPHRASE"), secret: secret(), store });
export const polish = () => polishApi({ secret: secret(), guests: adminGuests, ai });
export const post = () => postApi({ secret: secret(), guests: adminGuests, ai, gitHub: gh, store, upload });

// Pages and components that might import a guest's photo directly.
const siteCode = Object.values(import.meta.glob(["/src/**/*.{astro,ts,tsx,css,json}", "!/src/content/**", "!/src/**/*.test.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>).join("\n");

export const entries = () => entriesApi({ secret: secret(), guests: adminGuests, gitHub: gh, store, codeText: () => siteCode });

export const notes = () => notesApi({ secret: secret(), guests: adminGuests, notesStore });

/** Every guest's notes, for /admin/notes. Only call after authed(). Throws if Redis is down. */
export async function notesFor(ids: string[]): Promise<Map<string, Note[]>> {
  const s = notesStore();
  return new Map(await Promise.all(ids.map(async (id) => [id, await s.list(id)] as const)));
}

export const videoUpload = (request: Request) => videoUploadApi(request, { secret: secret(), token: getSecret("BLOB_READ_WRITE_TOKEN") });

/** Vercel gives clientAddress; fall back to the forwarded header. */
export function clientIp(request: Request, clientAddress: () => string): string {
  try {
    return clientAddress();
  } catch {
    return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  }
}
