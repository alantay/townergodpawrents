import assert from "node:assert/strict";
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
