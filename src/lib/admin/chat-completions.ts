// Shared OpenAI-compatible transport for polish and photo descriptions.
import { cleanAi } from "./clean-ai.ts";
import { ALT_SCHEMA, POLISH_SCHEMA, altMessages, polishMessages, type Message } from "./prompts.ts";
import type { Ai, AiContext, Photo, PolishResult } from "./types.ts";

export function chatCompletions(deps: {
  key: string;
  model: string;
  endpoint: string;
  provider: string;
  reasoning?: Record<string, string>;
  voice: string;
  rules: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}): Ai {
  const doFetch = deps.fetch ?? fetch;
  const model = deps.model;
  const timeoutMs = deps.timeoutMs ?? 15_000;

  async function ask(messages: Message[], schema: object, maxTokens: number): Promise<Record<string, unknown>> {
    const response = await doFetch(deps.endpoint, {
      method: "POST",
      headers: { authorization: `Bearer ${deps.key}`, "content-type": "application/json" },
      body: JSON.stringify({
        model,
        messages,
        response_format: { type: "json_schema", json_schema: schema },
        max_completion_tokens: maxTokens,
        ...deps.reasoning,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) throw new Error(`[admin] ${deps.provider} ${response.status}: ${await response.text().catch(() => "")}`);
    const message = (await response.json())?.choices?.[0]?.message;
    if (message?.refusal) throw new Error(`[admin] ${deps.provider} refused: ${message.refusal}`);
    if (!message?.content) throw new Error(`[admin] ${deps.provider} sent nothing back`);
    return JSON.parse(message.content);
  }

  const clean = (value: unknown): string | null => {
    if (typeof value !== "string") return null;
    return cleanAi(value) || null;
  };

  return {
    async polish(text: string, ctx: AiContext, photos: Photo[] = []): Promise<PolishResult> {
      const answer = await ask(polishMessages(text, ctx, deps.voice, deps.rules, photos), POLISH_SCHEMA, 1500);
      const polished = clean(answer.polished);
      if (!polished) throw new Error(`[admin] ${deps.provider} polish came back empty`);
      const alts = Array.isArray(answer.alts) && answer.alts.length === photos.length
        ? answer.alts.map((alt) => clean(alt) ?? "") : [];
      return { polished, twist: clean(answer.twist), rewritten: clean(answer.rewritten), rewrittenTechnique: clean(answer.rewrittenTechnique), wordplay: clean(answer.wordplay), wordplayTechnique: clean(answer.wordplayTechnique), note: clean(answer.note), alts };
    },

    async altText(photo: Uint8Array, ctx: AiContext, text: string): Promise<string> {
      const answer = await ask(altMessages(photo, ctx, text), ALT_SCHEMA, 400);
      const alt = clean(answer.alt);
      if (!alt) throw new Error(`[admin] ${deps.provider} alt text came back empty`);
      return alt;
    },
  };
}
