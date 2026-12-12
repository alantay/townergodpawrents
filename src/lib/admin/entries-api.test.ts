import assert from "node:assert/strict";
import test from "node:test";
import { COOKIE } from "./auth.ts";
import { entriesApi } from "./entries-api.ts";
import { GitHubError, type CommitFile, type GitHub } from "./github.ts";
import { sign } from "./session.ts";
import { memoryStore, type KeyStore } from "./store.ts";
import type { GuestInfo } from "./types.ts";
import { MAX_TEXT, TOO_LONG } from "./validate.ts";

const SECRET = "s".repeat(32);
const NOW = 1_800_000_000_000;
const DIR = "src/content/guests";
const GUESTS: GuestInfo[] = [
  { id: "luna", name: "Luna", recent: [], stays: [{ checkIn: "2026-10-13", checkOut: "2026-10-21" }] },
  { id: "guapo", name: "Guapo", recent: [], stays: [{ checkIn: "2026-10-15", checkOut: "2026-10-18" }] },
];
const LUNA = `---\nname: Luna\n---\n\n## 16 Oct\n\n### 9:45pm\n\n<!-- entry-id: e098 -->\n\nSupervising from the doorway.\n\n![Luna](./luna/luna-door.jpg)\n\n![Luna clip](./luna/luna-zoom.mp4)\n\n### 8am\n\n<!-- entry-id: e097 -->\n\nBreakfast.\n\n![Luna again](./luna/luna-door.jpg)\n\n## 15 Oct\n\n### 7pm\n\n<!-- entry-id: e096 -->\n\nWords only.\n`;
const GUAPO = `---\nname: Guapo\n---\n\n## 15 Oct\n\n### 8am\n\n<!-- entry-id: e101 -->\n\nArrived.\n`;

function fakeRepo(files: Record<string, string>, failCommits = 0) {
  const state = { files: new Map<string, string | Uint8Array | null>(Object.entries(files)), head: "sha1", commits: [] as { files: CommitFile[]; message: string }[], failCommits, reads: 0 };
  const gh: GitHub = {
    async dispatch() { throw new Error("unused"); },
    async head() { return state.head; },
    async readFile(path) {
      state.reads++;
      const file = state.files.get(path);
      if (typeof file !== "string") throw new GitHubError(404, path);
      return file;
    },
    async listDir(path) {
      return [...state.files.entries()].filter(([p, c]) => c !== null && p.startsWith(`${path}/`) && !p.slice(path.length + 1).includes("/")).map(([p]) => p.slice(path.length + 1));
    },
    async commit(parent, files, message) {
      if (state.failCommits > 0) { state.failCommits--; state.head = "moved"; throw new GitHubError(422, "not a fast forward"); }
      assert.equal(parent, state.head);
      for (const f of files) state.files.set(f.path, f.content);
      state.commits.push({ files, message });
      state.head = `sha${state.commits.length + 1}`;
      return state.head;
    },
  };
  return { state, gh };
}

function setup(opts: { failCommits?: number; store?: KeyStore; codeText?: string; lunaMd?: string } = {}) {
  const repo = fakeRepo({
    [`${DIR}/luna.md`]: opts.lunaMd ?? LUNA, [`${DIR}/guapo.md`]: GUAPO,
    [`${DIR}/luna/luna-door.jpg`]: "jpg", [`${DIR}/luna/luna-zoom.mp4`]: "mp4", [`${DIR}/luna/luna-zoom.mp4.json`]: "{}",
  }, opts.failCommits);
  const store = opts.store ?? memoryStore();
  const api = entriesApi({ secret: SECRET, now: () => NOW, guests: async () => GUESTS, gitHub: () => repo.gh, store: () => store, codeText: () => opts.codeText ?? "" });
  return { api, repo, store };
}

function req(body: Record<string, unknown>, authed = true): Request {
  return new Request("https://example.test/api/admin/entries", {
    method: "POST",
    headers: { "content-type": "application/json", ...(authed ? { cookie: `${COOKIE}=${sign(NOW + 1000, SECRET)}` } : {}) },
    body: JSON.stringify(body),
  });
}

async function versionOf(api: ReturnType<typeof setup>["api"], id: string) {
  return (await api.list()).find((e) => e.id === id)!.version;
}
const lunaMd = (repo: ReturnType<typeof fakeRepo>) => String(repo.state.files.get(`${DIR}/luna.md`));

test("list gives the newest entries across guests, by ID", async () => {
  const { api } = setup();
  const list = await api.list();
  assert.deepEqual(list.map((e) => e.id), ["e101", "e098", "e097", "e096"]);
  assert.deepEqual({ ...list[1], version: "" }, {
    guest: "luna", name: "Luna", id: "e098", iso: "2026-10-16", time: "9:45pm", text: "Supervising from the doorway.",
    media: [{ src: "./luna/luna-door.jpg", kind: "photo" }, { src: "./luna/luna-zoom.mp4", kind: "video" }], with: [], version: "",
  });
  assert.match(list[1].version, /^[0-9a-f]+$/);
});

test("list carries the other dogs a shared entry is with", async () => {
  const { api } = setup({ lunaMd: LUNA.replace("<!-- entry-id: e098 -->", "<!-- entry-id: e098 -->\n<!-- with: guapo -->") });
  assert.deepEqual((await api.list()).find((e) => e.id === "e098")!.with, ["guapo"]);
});

test("one diary that won't parse doesn't hide the rest", async () => {
  // A stay pushed before the deploy that knows about it.
  const repo = fakeRepo({ [`${DIR}/luna.md`]: LUNA, [`${DIR}/guapo.md`]: GUAPO.replace("## 15 Oct", "## 30 Oct") });
  const api = entriesApi({ secret: SECRET, now: () => NOW, guests: async () => GUESTS, gitHub: () => repo.gh, store: () => memoryStore() });
  assert.deepEqual((await api.list()).map((e) => e.id), ["e098", "e097", "e096"]);
});

test("list stops at 10", async () => {
  const days = Array.from({ length: 12 }, (_, i) => `### ${i + 1}am\n\n<!-- entry-id: e${200 + i} -->\n\nHi ${i}.`).join("\n\n");
  const repo = fakeRepo({ [`${DIR}/luna.md`]: `---\nname: Luna\n---\n\n## 16 Oct\n\n${days}\n` });
  const api = entriesApi({ secret: SECRET, now: () => NOW, guests: async () => GUESTS, gitHub: () => repo.gh, store: () => memoryStore() });
  const list = await api.list();
  assert.equal(list.length, 10);
  assert.equal(list[0].id, "e211");
});

test("edit changes the words in one commit", async () => {
  const { api, repo } = setup();
  const res = await api.post(req({ action: "edit", guest: "luna", id: "e098", version: await versionOf(api, "e098"), text: "Guarding the door." }));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, url: "/guests/luna" });
  assert.equal(repo.state.commits.length, 1);
  assert.equal(repo.state.commits[0].message, "Edit Luna e098 entry (via admin)");
  assert.match(lunaMd(repo), /Guarding the door\./);
  assert.doesNotMatch(lunaMd(repo), /Supervising/);
  assert.match(lunaMd(repo), /luna-zoom\.mp4/);
});

test("no cookie, no edit", async () => {
  const { api, repo } = setup();
  assert.equal((await api.post(req({ action: "edit", guest: "luna", id: "e098", version: "x", text: "Hi" }, false))).status, 401);
  assert.equal(repo.state.commits.length, 0);
});

test("a stale version is refused", async () => {
  const { api, repo } = setup();
  const res = await api.post(req({ action: "edit", guest: "luna", id: "e098", version: "deadbeef", text: "Hi" }));
  assert.equal(res.status, 409);
  assert.deepEqual(await res.json(), { error: "That entry changed. Reload and try again." });
  assert.equal(repo.state.commits.length, 0);
});

test("an entry that's gone is refused the same way", async () => {
  const { api } = setup();
  assert.equal((await api.post(req({ action: "delete", guest: "luna", id: "e555", version: "x" }))).status, 409);
});

test("emptying a words-only entry is refused, a photo entry may lose its words", async () => {
  const { api, repo } = setup();
  const res = await api.post(req({ action: "edit", guest: "luna", id: "e096", version: await versionOf(api, "e096"), text: "  " }));
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: "Write something, or delete it instead." });
  const ok = await api.post(req({ action: "edit", guest: "luna", id: "e097", version: await versionOf(api, "e097"), text: "" }));
  assert.equal(ok.status, 200);
  assert.equal(repo.state.commits.length, 1);
});

test("typed headings and comments are defused", async () => {
  const { api, repo } = setup();
  const res = await api.post(req({ action: "edit", guest: "luna", id: "e098", version: await versionOf(api, "e098"), text: "## 13 Sep\n<!-- entry-id: e001 -->" }));
  assert.equal(res.status, 200);
  assert.doesNotMatch(lunaMd(repo), /^## 13 Sep/m);
  assert.equal([...lunaMd(repo).matchAll(/<!-- entry-id/g)].length, 3);
});

test("too many words are refused", async () => {
  const { api } = setup();
  const res = await api.post(req({ action: "edit", guest: "luna", id: "e098", version: await versionOf(api, "e098"), text: "a".repeat(MAX_TEXT + 1) }));
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: TOO_LONG });
});

test("delete removes the entry, its media and sidecars, and its reactions", async () => {
  const store = memoryStore();
  store.data.set("reactions:luna:e098", "x");
  const { api, repo } = setup({ store });
  const res = await api.post(req({ action: "delete", guest: "luna", id: "e098", version: await versionOf(api, "e098") }));
  assert.equal(res.status, 200);
  const c = repo.state.commits[0];
  assert.equal(c.message, "Delete Luna e098 entry (via admin)");
  const deleted = c.files.filter((f) => f.content === null).map((f) => f.path).sort();
  assert.deepEqual(deleted, [`${DIR}/luna/luna-zoom.mp4`, `${DIR}/luna/luna-zoom.mp4.json`]);
  assert.doesNotMatch(lunaMd(repo), /e098/);
  assert.equal(store.data.has("reactions:luna:e098"), false);
});

test("delete still lands when Redis is down", async () => {
  const store: KeyStore = { ...memoryStore(), del: async () => { throw new Error("down"); } };
  const { api, repo } = setup({ store });
  const res = await api.post(req({ action: "delete", guest: "luna", id: "e096", version: await versionOf(api, "e096") }));
  assert.equal(res.status, 200);
  assert.equal(repo.state.commits.length, 1);
  assert.doesNotMatch(lunaMd(repo), /## 15 Oct/);
});

test("a branch that moved is retried once against the new head", async () => {
  const { api, repo } = setup({ failCommits: 1 });
  const res = await api.post(req({ action: "edit", guest: "luna", id: "e098", version: await versionOf(api, "e098"), text: "Retry." }));
  assert.equal(res.status, 200);
  assert.equal(repo.state.commits.length, 1);
});

test("a commit that keeps failing says nothing changed", async () => {
  const { api } = setup({ failCommits: 2 });
  const res = await api.post(req({ action: "edit", guest: "luna", id: "e098", version: await versionOf(api, "e098"), text: "Nope." }));
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), { error: "Couldn't save it. Nothing changed. Try again." });
});

test("unknown guest or action is refused", async () => {
  const { api } = setup();
  assert.equal((await api.post(req({ action: "edit", guest: "nobody", id: "e098", version: "x", text: "Hi" }))).status, 400);
  assert.equal((await api.post(req({ action: "shred", guest: "luna", id: "e098", version: "x" }))).status, 400);
});

test("delete only removes media files that exist, each once", async () => {
  const md = LUNA.replace("![Luna](./luna/luna-door.jpg)\n\n![Luna clip]", "![Solo](./luna/solo.jpg)\n\n![Gone](./luna/missing.jpg)\n\n![Solo again](./luna/solo.jpg)\n\n![Luna clip]");
  const repo = fakeRepo({ [`${DIR}/luna.md`]: md, [`${DIR}/luna/solo.jpg`]: "jpg", [`${DIR}/luna/luna-zoom.mp4`]: "mp4" });
  const api = entriesApi({ secret: SECRET, now: () => NOW, guests: async () => GUESTS, gitHub: () => repo.gh, store: () => memoryStore() });
  const res = await api.post(req({ action: "delete", guest: "luna", id: "e098", version: await versionOf(api, "e098") }));
  assert.equal(res.status, 200);
  const deleted = repo.state.commits[0].files.filter((f) => f.content === null).map((f) => f.path).sort();
  assert.deepEqual(deleted, [`${DIR}/luna/luna-zoom.mp4`, `${DIR}/luna/solo.jpg`]);
});

test("delete keeps a clip a page imports, or one used as a portrait", async () => {
  for (const opts of [
    { codeText: 'import x from "../content/guests/luna/luna-zoom.mp4";' },
    { lunaMd: LUNA.replace("name: Luna", "name: Luna\nphoto: ./luna/luna-zoom.mp4") },
  ]) {
    const { api, repo } = setup(opts);
    assert.equal((await api.post(req({ action: "delete", guest: "luna", id: "e098", version: await versionOf(api, "e098") }))).status, 200);
    assert.deepEqual(repo.state.commits[0].files.filter((f) => f.content === null), []);
  }
});
