import assert from "node:assert/strict";
import test from "node:test";
import { gemini } from "./gemini.ts";

const CTX = { name: "Luna", withNames: [], recent: [] };

test("Gemini uses its own key and endpoint with the shared photo polish schema", async () => {
  const fetch = (async (url, init) => {
    assert.equal(url, "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions");
    assert.equal((init!.headers as Record<string, string>).authorization, "Bearer gemini-key");
    const body = JSON.parse(String(init!.body));
    assert.equal(body.model, "gemini-3.5-flash-lite");
    assert.equal(body.reasoning_effort, "minimal");
    assert.equal(body.response_format.json_schema.name, "polish");
    assert.match(body.messages[1].content[1].image_url.url, /^data:image\/jpeg;base64,/);
    return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ polished: "Luna slept.", alts: ["Luna on the sofa."] }) } }] }));
  }) as typeof globalThis.fetch;
  const result = await gemini({ key: "gemini-key", voice: "v", rules: "r", fetch })
    .polish("draft", CTX, [{ bytes: new Uint8Array([1]), type: "image/jpeg" }]);
  assert.equal(result.polished, "Luna slept.");
  assert.deepEqual(result.alts, ["Luna on the sofa."]);
});

test("Gemini supports a model override and separate alt text requests", async () => {
  const fetch = (async (_url, init) => {
    const body = JSON.parse(String(init!.body));
    assert.equal(body.model, "another-gemini-model");
    assert.equal(body.response_format.json_schema.name, "alt_text");
    return new Response(JSON.stringify({ choices: [{ message: { content: '{"alt":"Luna asleep."}' } }] }));
  }) as typeof globalThis.fetch;
  assert.equal(await gemini({ key: "k", voice: "v", rules: "r", model: "another-gemini-model", fetch })
    .altText(new Uint8Array([1]), CTX, ""), "Luna asleep.");
});
