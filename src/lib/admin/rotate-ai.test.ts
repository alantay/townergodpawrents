import assert from "node:assert/strict";
import test from "node:test";
import { rotateAi } from "./rotate-ai.ts";
import type { Ai } from "./types.ts";

const CTX = { name: "Luna", withNames: [], recent: [] };
const RESULT = { polished: "Luna slept.", twist: null, rewritten: null, rewrittenTechnique: null, wordplay: null, wordplayTechnique: null, note: null };

function provider(name: string, calls: string[], fails = false): Ai {
  return {
    async polish() { calls.push(name); if (fails) throw new Error(name); return RESULT; },
    async altText() { calls.push(name); if (fails) throw new Error(name); return name; },
  };
}

test("either provider can handle a request without calling the other", async () => {
  const calls: string[] = [];
  const providers = [provider("openai", calls), provider("gemini", calls)];
  assert.equal(await rotateAi(providers, () => 0).polish("x", CTX), RESULT);
  assert.equal(await rotateAi(providers, () => 0.99).altText(new Uint8Array(), CTX, ""), "gemini");
  assert.deepEqual(calls, ["openai", "gemini"]);
});

test("fallback works in either direction and forwards the original inputs", async () => {
  for (const start of [0, 0.99]) {
    const calls: string[] = [];
    const photos = [{ bytes: new Uint8Array([1]), type: "image/jpeg" }];
    const good: Ai = {
      async polish(text, ctx, received) {
        calls.push("good");
        assert.equal(text, "draft"); assert.equal(ctx, CTX); assert.equal(received, photos);
        return RESULT;
      },
      async altText() { return "alt"; },
    };
    const bad = provider("bad", calls, true);
    const ai = rotateAi(start === 0 ? [bad, good] : [good, bad], () => start);
    assert.equal(await ai.polish("draft", CTX, photos), RESULT);
    assert.deepEqual(calls, ["bad", "good"]);
  }
});

test("alt text falls back too; total failure tries each provider only once", async () => {
  const calls: string[] = [];
  const ai = rotateAi([provider("bad", calls, true), provider("good", calls)], () => 0);
  assert.equal(await ai.altText(new Uint8Array(), CTX, ""), "good");
  calls.length = 0;
  await assert.rejects(rotateAi([provider("one", calls, true), provider("two", calls, true)], () => 0)
    .polish("x", CTX), /two/);
  assert.deepEqual(calls, ["one", "two"]);
});

test("one key works on its own and no keys fails immediately", async () => {
  assert.throws(() => rotateAi([]), /No AI provider/);
  assert.equal(await rotateAi([provider("only", [])]).polish("x", CTX), RESULT);
  const calls: string[] = [];
  await assert.rejects(rotateAi([provider("only", calls, true)]).polish("x", CTX), /only/);
  assert.deepEqual(calls, ["only"]);
});
