import assert from "node:assert/strict";
import test from "node:test";
import type { Stay } from "./guests.ts";
import { findEntry, parseDiary, removeEntry, replaceEntryText, splitFrontmatter } from "./diary-file.ts";

const STAYS: Stay[] = [{ checkIn: "2026-10-13", checkOut: "2026-10-21" }];
const FRONT = `---\nname: Luna\n---`;
const MD = `${FRONT}

## 16 Oct

### 9:45pm

<!-- entry-id: e010 -->
<!-- with: guapo -->
<!-- label: Throwback -->

Old words here.

![Luna asleep](./luna/luna-asleep.jpg)

![Luna clip](./luna/luna-zoom.mp4)

<!-- credit: Music: Someone -->

### 8am

<!-- entry-id: e009 -->

![Luna eating](./luna/luna-eat.jpg)

Text after the photo.

## 15 Oct

### 7pm

<!-- entry-id: e008 -->

Only entry that day.
`;

const parse = (md: string) => parseDiary(splitFrontmatter(md).body, STAYS, "luna");
const entry = (md: string, id: string) => parse(md).flatMap((d) => d.entries).find((e) => e.id === id);

test("findEntry returns the block for an id, undefined for unknown", () => {
  const found = findEntry(MD, "e009")!;
  assert.match(found.raw, /^### 8am/);
  assert.match(found.raw, /Text after the photo\.$/);
  assert.equal(MD.slice(found.start, found.end).trim(), found.raw);
  assert.equal(findEntry(MD, "e999"), undefined);
});

test("replaceEntryText swaps words and keeps comments, media and credit", () => {
  const before = entry(MD, "e010")!;
  const out = replaceEntryText(MD, "e010", "New words.\n\nSecond para.");
  const after = entry(out, "e010")!;
  assert.equal(after.text, "New words.\n\nSecond para.");
  assert.deepEqual(after.media, before.media);
  assert.deepEqual(after.with, before.with);
  assert.equal(after.label, before.label);
  assert.equal(after.credit, before.credit);
  assert.equal(after.time, "9:45pm");
});

test("replaceEntryText puts words before media when the source had them after", () => {
  const out = replaceEntryText(MD, "e009", "Fresh.");
  const raw = findEntry(out, "e009")!.raw;
  assert.ok(raw.indexOf("Fresh.") < raw.indexOf("![Luna eating]"));
  assert.doesNotMatch(out, /Text after the photo/);
});

test("replaceEntryText leaves the rest of the file alone", () => {
  const out = replaceEntryText(MD, "e009", "Fresh.");
  const a = findEntry(MD, "e009")!, b = findEntry(out, "e009")!;
  assert.equal(out.slice(0, b.start), MD.slice(0, a.start));
  assert.equal(out.slice(b.end), MD.slice(a.end));
});

test("replaceEntryText with empty text keeps a media-only entry", () => {
  const out = replaceEntryText(MD, "e009", "");
  assert.equal(entry(out, "e009")!.text, "");
  assert.equal(entry(out, "e009")!.media.length, 1);
});

test("removeEntry keeps the day when others remain and returns media", () => {
  const { markdown, media } = removeEntry(MD, "e010");
  assert.deepEqual(media, ["./luna/luna-asleep.jpg", "./luna/luna-zoom.mp4"]);
  assert.equal(entry(markdown, "e010"), undefined);
  assert.match(markdown, /## 16 Oct\n\n### 8am/);
  assert.equal(parse(markdown).length, 2);
});

test("removeEntry drops a day left empty", () => {
  const { markdown, media } = removeEntry(MD, "e008");
  assert.deepEqual(media, []);
  assert.doesNotMatch(markdown, /## 15 Oct/);
  assert.ok(markdown.endsWith("Text after the photo.\n"));
  assert.deepEqual(parse(markdown).map((d) => d.label), ["16 Oct"]);
});

test("removeEntry of a middle day's only entry keeps the next day intact", () => {
  const md = MD.replace("## 15 Oct", "## 14 Oct\n\n### 6pm\n\n<!-- entry-id: e007 -->\n\nHi.\n\n## 15 Oct");
  const { markdown } = removeEntry(md, "e007");
  assert.match(markdown, /Text after the photo\.\n\n## 15 Oct\n\n### 7pm/);
});

test("replaceEntryText and removeEntry throw on unknown id", () => {
  assert.throws(() => replaceEntryText(MD, "e999", "x"), /e999/);
  assert.throws(() => removeEntry(MD, "e999"), /e999/);
});
