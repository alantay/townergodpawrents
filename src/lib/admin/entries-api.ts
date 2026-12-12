// /admin/entries: the 10 newest entries, and POST /api/admin/entries to change
// an entry's words or delete it. Reads every diary file at the branch head,
// like posting does, and lands one commit. See ADR 0013.
import { requireAuth } from "./auth.ts";
import type { GitHub } from "./github.ts";
import { json } from "./http.ts";
import { findEntry, parseDiary, removeEntry, replaceEntryText, sanitizeText, splitFrontmatter, type MediaKind } from "../diary-file.ts";
import type { KeyStore } from "./store.ts";
import type { GuestInfo } from "./types.ts";
import { MAX_TEXT, TOO_LONG } from "./validate.ts";

const GUESTS_DIR = "src/content/guests";
const RECENT = 10;
const CHANGED = "That entry changed. Reload and try again.";
const NOT_SAVED = "Couldn't save it. Nothing changed. Try again.";
const BAD_SEND = "That didn't send properly. Try again.";
const EMPTY = "Write something, or delete it instead.";
/** A clip carries its size and poster beside it (prep-video.sh). */
const CLIP_SIDECARS = [".json", ".jpg"];

/** A refusal from inside a commit attempt: answer with it, don't retry. */
class Refused extends Error {
  response: Response;
  constructor(response: Response) {
    super("refused");
    this.response = response;
  }
}

export interface RecentEntry {
  guest: string;
  name: string;
  id: string;
  iso: string;
  time: string;
  label?: string;
  text: string;
  media: { src: string; kind: MediaKind }[];
  /** Other guests this moment is shared with, for polish. */
  with: string[];
  /** Changes whenever the entry's markdown does, so a stale save is caught. */
  version: string;
}

/** FNV-1a, hex. Just a change detector, not security. */
function hash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16);
}

const idNumber = (id: string) => Number(/^e(\d+)$/.exec(id)?.[1] ?? -1);
const mediaPath = (src: string) => `${GUESTS_DIR}/${src.replace(/^\.\//, "")}`;

export function entriesApi(deps: {
  secret: string | undefined;
  guests: () => Promise<GuestInfo[]>;
  gitHub: () => GitHub;
  store: () => KeyStore;
  /** The site's own source (pages, components), to spot media it imports.
   * Taken at build time: code only changes with a deploy. */
  codeText?: () => string;
  now?: () => number;
}) {
  async function readAll(gh: GitHub, head: string): Promise<Record<string, string>> {
    const names = (await gh.listDir(GUESTS_DIR, head)).filter((name) => name.endsWith(".md"));
    return Object.fromEntries(await Promise.all(
      names.map(async (name) => [name.slice(0, -3), await gh.readFile(`${GUESTS_DIR}/${name}`, head)]),
    ));
  }

  return {
    /** Only call after the login check. Throws if GitHub can't be read. */
    async list(): Promise<RecentEntry[]> {
      const gh = deps.gitHub();
      const markdowns = await readAll(gh, await gh.head());
      const all: RecentEntry[] = [];
      for (const guest of await deps.guests()) {
        const markdown = markdowns[guest.id];
        if (!markdown) continue;
        // Stays come from the last deploy, the diary from now: a stay pushed
        // since can't be read until the redeploy. Skip that dog, not the page.
        let days;
        try {
          days = parseDiary(splitFrontmatter(markdown).body, guest.stays, guest.id);
        } catch (error) {
          console.error("[admin] skipped a diary that didn't parse", guest.id, error);
          continue;
        }
        for (const day of days) {
          for (const e of day.entries) {
            all.push({
              guest: guest.id, name: guest.name, id: e.id, iso: day.iso, time: e.time,
              ...(e.label && { label: e.label }), text: e.text,
              media: e.media.map(({ src, kind }) => ({ src, kind })),
              with: e.with,
              version: hash(findEntry(markdown, e.id)!.raw),
            });
          }
        }
      }
      return all.sort((a, b) => idNumber(b.id) - idNumber(a.id)).slice(0, RECENT);
    },

    async post(request: Request): Promise<Response> {
      const denied = requireAuth(request, deps.secret, deps.now?.());
      if (denied) return denied;

      const body: Record<string, unknown> = await request.json().catch(() => ({})) ?? {};
      const { action, id, version } = body;
      const guest = (await deps.guests()).find((g) => g.id === body.guest);
      if (!guest || (action !== "edit" && action !== "delete") || typeof id !== "string" || typeof version !== "string") {
        return json({ error: BAD_SEND }, 400);
      }
      const text = action === "edit" ? sanitizeText(typeof body.text === "string" ? body.text : "") : "";
      if (text.length > MAX_TEXT) return json({ error: TOO_LONG }, 400);

      const path = `${GUESTS_DIR}/${guest.id}.md`;

      async function attempt(): Promise<void> {
        const gh = deps.gitHub();
        const head = await gh.head();
        const markdown = await gh.readFile(path, head);
        const found = findEntry(markdown, id as string);
        if (!found || hash(found.raw) !== version) throw new Refused(json({ error: CHANGED }, 409));

        const removed = removeEntry(markdown, id as string);
        if (action === "edit") {
          if (!text && !removed.media.length) throw new Refused(json({ error: EMPTY }, 400));
          await gh.commit(head, [{ path, content: replaceEntryText(markdown, id as string, text) }], `Edit ${guest!.name} ${id} entry (via admin)`);
          return;
        }

        // Keep a file anything else still shows: another entry, a portrait in
        // frontmatter, or a page that imports it. Matched by file name alone,
        // so a near miss keeps the file rather than breaking the build.
        const after = [...Object.values({ ...(await readAll(gh, head)), [guest!.id]: removed.markdown }), deps.codeText?.() ?? ""];
        const stillUsed = (src: string) => after.some((text) => text.includes(src.split("/").pop()!));
        // Only files that exist, each once: deleting a missing path fails the commit.
        const candidates = [...new Set(removed.media.filter((src) => !stillUsed(src)).map(mediaPath))];
        const withSidecars = candidates.flatMap((p) => [p, ...(p.endsWith(".mp4") ? CLIP_SIDECARS.map((ext) => p + ext) : [])]);
        const folders = [...new Set(withSidecars.map((p) => p.slice(0, p.lastIndexOf("/"))))];
        const present = new Set((await Promise.all(folders.map(async (f) => (await gh.listDir(f, head)).map((name) => `${f}/${name}`)))).flat());
        const gone = withSidecars.filter((p) => present.has(p));
        await gh.commit(
          head,
          [{ path, content: removed.markdown }, ...gone.map((p) => ({ path: p, content: null }))],
          `Delete ${guest!.name} ${id} entry (via admin)`,
        );
      }

      try {
        await attempt().catch((error) => { if (error instanceof Refused) throw error; return attempt(); });
      } catch (error) {
        if (error instanceof Refused) return error.response;
        console.error("[admin] entry change failed", error);
        return json({ error: NOT_SAVED }, 502);
      }

      if (action === "delete") {
        // A reused ID would inherit these otherwise (ADR 0013).
        try {
          await deps.store().del(`reactions:${guest.id}:${id}`);
        } catch (error) {
          console.error("[admin] reactions not cleared", id, error);
        }
      }
      return json({ ok: true, url: `/guests/${guest.id}` });
    },
  };
}
