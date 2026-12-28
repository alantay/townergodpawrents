import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { festiveJs, occasions, resolveFestive } from "./festive.ts";

test("resolves fixed windows including year-wrapping New Year", () => {
  const xmasEve = resolveFestive("2026-12-24", occasions);
  assert.equal(xmasEve.active?.id, "christmas");
  assert.equal(xmasEve.dayName, "Christmas Eve");

  const xmasDay = resolveFestive("2026-12-25", occasions);
  assert.equal(xmasDay.active?.id, "christmas");
  assert.equal(xmasDay.dayName, "Christmas Day");

  const boxingDay = resolveFestive("2026-12-26", occasions);
  assert.equal(boxingDay.active?.id, "christmas");
  assert.equal(boxingDay.dayName, null);

  const nye = resolveFestive("2026-12-31", occasions);
  assert.equal(nye.active?.id, "new-year");
  assert.equal(nye.dayName, "New Year's Eve");

  const nyDay = resolveFestive("2027-01-01", occasions);
  assert.equal(nyDay.active?.id, "new-year");
  assert.equal(nyDay.dayName, "New Year's Day");

  const jan2 = resolveFestive("2027-01-02", occasions);
  assert.equal(jan2.active?.id, "new-year");
  assert.equal(jan2.dayName, null);

  const ndpBuild = resolveFestive("2027-08-05", occasions);
  assert.equal(ndpBuild.active?.id, "national-day");
  assert.equal(ndpBuild.dayName, null);

  const ndpDay = resolveFestive("2027-08-09", occasions);
  assert.equal(ndpDay.active?.id, "national-day");
  assert.equal(ndpDay.dayName, "National Day");
});

test("the sofa remembers: leftover triggers only on the day after an occasion ends", () => {
  const dec27 = resolveFestive("2026-12-27", occasions);
  assert.equal(dec27.active, null);
  assert.equal(dec27.leftover?.id, "christmas");

  const dec28 = resolveFestive("2026-12-28", occasions);
  assert.equal(dec28.active, null);
  assert.equal(dec28.leftover, null);

  const jan3 = resolveFestive("2027-01-03", occasions);
  assert.equal(jan3.active, null);
  assert.equal(jan3.leftover?.id, "new-year");

  const aug10 = resolveFestive("2027-08-10", occasions);
  assert.equal(aug10.active, null);
  assert.equal(aug10.leftover?.id, "national-day");
});

test("preview overrides: ?festive=<id>, ?festive=off, and unknown values", () => {
  const forced = resolveFestive("2026-06-15", occasions, "deepavali");
  assert.equal(forced.active?.id, "deepavali");
  assert.equal(forced.forced, true);
  assert.equal(forced.dayName, "Deepavali");

  const off = resolveFestive("2026-12-25", occasions, "off");
  assert.equal(off.active, null);
  assert.equal(off.leftover, null);

  const unknown = resolveFestive("2026-12-25", occasions, "halloween");
  assert.equal(unknown.active?.id, "christmas");
  assert.equal(unknown.forced, false);
});

test("serialized festiveJs runs standalone in an isolated browser-like context", () => {
  const sandbox: { window: Record<string, unknown> } = { window: {} };
  runInNewContext(festiveJs, sandbox);
  const fn = sandbox.window.__tgpResolveFestive as typeof resolveFestive;
  const match = fn("2027-02-06", occasions, null);
  assert.equal(match.active?.id, "cny");
  assert.equal(match.dayName, "Chinese New Year");
});

test("all 6 occasions carry house-voice copy without em dashes or banned particles", () => {
  assert.equal(occasions.length, 6);
  for (const occ of occasions) {
    const allCopy = [
      occ.peel,
      occ.defaultDayName,
      occ.rummageLine,
      occ.leftoverLine,
      occ.propAria,
      ...occ.patLines,
      ...occ.propNotes,
      ...(occ.voucherLines ?? []),
    ];
    for (const line of allCopy) {
      assert.ok(line.trim().length > 0, `${occ.id} has empty copy`);
      assert.equal(/[—–]/.test(line), false, `${occ.id} copy uses a dash: "${line}"`);
      assert.equal(/\b(lah|leh|lor|sia)\b/i.test(line), false, `${occ.id} uses banned Singlish particle: "${line}"`);
    }
  }
  const cny = occasions.find((o) => o.id === "cny");
  assert.ok((cny?.voucherLines?.length ?? 0) >= 3);
  for (const v of cny?.voucherLines ?? []) {
    assert.ok(v.length <= 16, `CNY voucher "${v}" should stay one short handwritten line`);
  }
});

function extractMediaBlocks(css: string, header: string): string[] {
  const blocks: string[] = [];
  let from = 0;
  while (true) {
    const start = css.indexOf(header, from);
    if (start === -1) break;
    const open = css.indexOf("{", start);
    if (open === -1) break;
    let depth = 0;
    let i = open;
    for (; i < css.length; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") {
        depth--;
        if (depth === 0) break;
      }
    }
    blocks.push(css.slice(open + 1, i));
    from = i + 1;
  }
  return blocks;
}

test("interactive festive and drop-in regressions stay guarded in index.astro and global.css", () => {
  const indexSrc = readFileSync(new URL("../pages/index.astro", import.meta.url), "utf8");
  const cssSrc = readFileSync(new URL("../styles/global.css", import.meta.url), "utf8");

  // New Year fireworks must not mount a transparent overlay that swallows diary links.
  assert.equal(indexSrc.includes("festive-sky-hit"), false);
  assert.equal(cssSrc.includes(".festive-sky-hit"), false);

  // Christmas lights must target <g class="festive-bulb"> with nth-of-type and honour reduced motion.
  assert.ok(cssSrc.includes(".festive-wire--chewed .festive-bulb:nth-of-type(3)"));
  const reducedBlocks = extractMediaBlocks(cssSrc, "@media (prefers-reduced-motion: reduce)");
  assert.ok(reducedBlocks.length > 0);
  const reducedNoneRules = reducedBlocks
    .flatMap((block) => Array.from(block.matchAll(/([^{}]+)\{[^}]*animation:\s*none\b[^}]*\}/g), (m) => m[1]))
    .join("\n");
  assert.ok(reducedNoneRules.includes(".festive-wire--twinkle .festive-bulb:nth-of-type(odd)"));
  assert.ok(reducedNoneRules.includes(".festive-wire--twinkle .festive-bulb:nth-of-type(even)"));
  assert.ok(reducedNoneRules.includes(".festive-wire--chewed .festive-bulb:nth-of-type(3)"));

  // Collapsed drop-in card details stay inert for assistive tech until expanded.
  assert.ok(indexSrc.includes('<div class="behind-info" inert>'));
  assert.ok(indexSrc.includes("info.inert = !open"));

  // Both reactDog() and the pat-dog click handler must clear dog-hop and dog-flinch before replaying.
  const reactDogBody = indexSrc.slice(
    indexSrc.indexOf("function reactDog("),
    indexSrc.indexOf("function spawnScraps("),
  );
  const patHandlerBody = indexSrc.slice(
    indexSrc.indexOf('b.className = "pat-dog'),
    indexSrc.indexOf("photosEl.appendChild(b);"),
  );
  assert.ok(reactDogBody.includes('img.classList.remove("dog-hop", "dog-flinch")'));
  assert.ok(patHandlerBody.includes('img.classList.remove("dog-hop", "dog-flinch")'));
});
