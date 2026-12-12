# Admin edit and delete entries Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/admin/entries` lists the 10 most recent entries; Alan and Weiwen can change an entry's words or delete it from a phone.

**Architecture:** Pure markdown functions in `diary-file.ts` find, rewrite and remove one entry block. `entries-api.ts` reads every diary file at the branch head through the existing `GitHub` client, lists recent entries, and lands one commit per change (deletions via tree entries with `sha: null`). A new Astro page and client script give it a phone UI, reusing `/api/admin/polish`.

**Tech Stack:** Astro (on-demand routes), TypeScript, `node --test`, GitHub REST API, Upstash Redis.

**Spec:** `docs/adr/0013-admin-edits-and-deletes-entries.md` plus the decisions below.

## Global Constraints

- Words only: time, label, "with", credit, media lines and alt text are kept byte-for-byte.
- The list is the 10 entries with the highest numeric ID (`eNNN`) across all guests, newest first.
- An entry is written once, in its owner guest's file; `with` copies are render-time only. Reactions key: `reactions:<ownerGuest>:<id>`.
- Edited words go through `sanitizeText` and `MAX_TEXT`/`TOO_LONG` from `validate.ts`.
- Emptying the words of an entry with no media is refused: "Write something, or delete it instead."
- Stale entry (missing, or its block changed since the list loaded): 409 "That entry changed. Reload and try again."
- Commit messages: `Edit <Name> <id> entry (via admin)` / `Delete <Name> <id> entry (via admin)`.
- Delete removes each media file plus a clip's `.json` and `.jpg` sidecars, unless another entry still references it; drops the `## day` divider if it has no entries left; clears the reactions key (failure logged, not fatal).
- Copy follows `docs/agents/voice.md`: no "lah", no em dashes.

## Review Focus

- Entry with a `<!-- credit: ... -->` comment: editing must keep the credit. Test in Task 1.
- Hand-written entry whose text sits after its image line: edit keeps the image and puts the new words before it. Test in Task 1.
- Two phones: Weiwen edits while Alan's list is open. Alan's save must 409, not overwrite. Test in Task 2.
- Branch moved between read and commit (another post landed): retry once against the fresh head, as posting does. Test in Task 2.
- Words with `## ` or `<!--` typed into the edit box can't break the file. Covered by `sanitizeText`; test in Task 2.

---

### Task 1: Entry block edits in `diary-file.ts`

**Files:**
- Modify: `src/lib/diary-file.ts`
- Test: `src/lib/diary-file.test.ts`

**Interfaces:**
- Produces:
  - `findEntry(markdown: string, id: string): { start: number; end: number; raw: string } | undefined` (offsets into the whole markdown; `raw` is from `### ` to the next heading or end, trimmed)
  - `replaceEntryText(markdown: string, id: string, text: string): string` (throws if not found)
  - `removeEntry(markdown: string, id: string): { markdown: string; media: string[] }` (`media` = srcs as written, e.g. `./guapo/x.jpg`; throws if not found)

- [ ] **Step 1: Failing tests**
  - `replaceEntryText` on an entry with id/with/label/credit comments and two images yields heading, the same comments in order, new text, same image lines; `parseDiary` of result gives new text and identical media/with/label/credit.
  - Text written after the image in the source: result has text before images, images intact.
  - Other entries and frontmatter unchanged (compare the rest of the string).
  - `removeEntry` of one of two entries in a day keeps the `## day`; of the only entry removes the divider too; returns media srcs; result parses.
  - Unknown id throws.
- [ ] **Step 2:** `npm test` → new tests FAIL.
- [ ] **Step 3:** Implement using `HEADING_RE`, `ENTRY_ID_RE`, `IMAGE_RE`. Rebuild an edited block as `[heading, comments joined "\n", text?, ...imageLines].join("\n\n")`, where comments are every `<!-- ... -->` in the raw block. Splice with existing `splice` style so blank-line spacing matches `insertEntry`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `Add entry find, rewrite and remove to diary-file`.

### Task 2: `entries-api.ts` (list, edit, delete) and GitHub deletions

**Files:**
- Modify: `src/lib/admin/github.ts` (`CommitFile.content: string | Uint8Array | null`; `null` → tree entry `{ path, mode: "100644", type: "blob", sha: null }`, no blob)
- Modify: `src/lib/admin/github.test.ts`
- Create: `src/lib/admin/entries-api.ts`, `src/lib/admin/entries-api.test.ts`

**Interfaces:**
- Consumes: Task 1 functions; `GitHub`, `KeyStore`, `requireAuth`, `json`, `sanitizeText`, `parseDiary`, `MAX_TEXT`, `TOO_LONG`.
- Produces:
  - `interface RecentEntry { guest: string; name: string; id: string; iso: string; time: string; label?: string; text: string; media: { src: string; kind: MediaKind }[]; version: string }` (`version` = short hash of `raw`, no node imports needed, e.g. FNV-1a hex)
  - `entriesApi(deps: { secret; guests: () => Promise<GuestInfo[]>; gitHub: () => GitHub; store: () => KeyStore; now?: () => number })` returning `{ list(): Promise<RecentEntry[]>; post(request: Request): Promise<Response> }`
  - POST JSON `{ action: "edit" | "delete", guest, id, version, text? }` → `{ ok: true, url: "/guests/<guest>" }` or `{ error }`.

- [ ] **Step 1: Failing tests** (reuse the `fakeRepo` pattern from `post-entry.test.ts`; extend it so `content: null` deletes)
  - `list()` returns the 10 highest IDs across two guests, newest first, with name, text, version.
  - Edit: one commit, message `Edit Luna e098 entry (via admin)`, file has new text; 401 without cookie.
  - Edit with stale version → 409 "That entry changed. Reload and try again.", no commit.
  - Edit to empty text on a words-only entry → 400 "Write something, or delete it instead."; on an entry with a photo → OK.
  - Edit text `## 13 Sep\n<!-- x -->` lands sanitized and the file still parses.
  - Edit text over `MAX_TEXT` → 400 `TOO_LONG`.
  - Delete: commit removes entry, its jpg, an mp4 plus `.mp4.json`/`.mp4.jpg`; keeps a file another entry references; `store.del("reactions:luna:e098")` called.
  - Delete when store throws → still 200, commit landed.
  - First commit 422 → retried once on fresh head, succeeds.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement. Read files at `head` like `post-entry.ts` `attempt()`. Media paths: `src/content/guests/` + src without `./`. For sidecars only include ones `listDir` shows exist. On commit failure → 502 "Couldn't save it. Nothing changed. Try again."
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `Add admin entries API for editing and deleting`.

### Task 3: Page, route and client script

**Files:**
- Modify: `src/lib/admin/server.ts` (export `entries = () => entriesApi({ secret: secret(), guests: adminGuests, gitHub: gh, store })`)
- Create: `src/pages/api/admin/entries.ts` (`POST` → `entries().post(request)`, `prerender = false`)
- Create: `src/pages/admin/entries.astro` (layout and nav like `notes.astro`; title "Recent entries"; nav links "New entry", "Notes", Log out; if GitHub read fails show "Can't load entries right now. Try again in a bit.")
- Create: `src/scripts/admin-entries.ts`
- Modify: `src/pages/admin.astro`, `src/pages/admin/notes.astro` (add "Entries" nav link)

**Interfaces:**
- Consumes: `entries().list()`, POST `/api/admin/entries`, POST `/api/admin/polish` (JSON `{ guest, text, with }` → `{ polished, ... }`).

- [ ] **Step 1:** Page: each entry is a slip (reuse `.slip` styling) showing dog name, day + time (or label), the words, a small count of prints/clips. Data attributes carry `guest`, `id`, `version`, `has-media`.
- [ ] **Step 2:** Script: tap "Change words" → textarea with the words, "Polish" (shows `polished` as a tappable suggestion that fills the textarea), "Save", "Cancel". Tap "Delete" → inline "Delete <Name>'s <time> entry? It can't be undone here." with "Yes, delete" / "Keep it". On success: "Saved. Live in a minute or two." / "Deleted." and reload the list. Errors show in the slip's `.err`. Buttons disabled while sending.
- [ ] **Step 3:** `npm test` and `npx astro check` (or `npm run build`) → pass.
- [ ] **Step 4:** Run `astro dev --background`, log in with a local `.env`, open `/admin/entries` in Chrome at phone width, screenshot for Alan. Don't save or delete against the real repo unless `ADMIN_BRANCH` points at a scratch branch.
- [ ] **Step 5:** Commit `Add /admin/entries page`, along with ADR 0013, the ADR 0009 line and this plan.
