import { chatCompletions } from "./chat-completions.ts";
import type { AiOptions } from "./openai.ts";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export function gemini(deps: AiOptions) {
  return chatCompletions({
    ...deps,
    model: deps.model || DEFAULT_GEMINI_MODEL,
    endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    provider: "Gemini",
    reasoning: { reasoning_effort: "minimal" },
  });
}
