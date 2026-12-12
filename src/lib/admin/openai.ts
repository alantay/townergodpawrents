import { chatCompletions } from "./chat-completions.ts";

export const DEFAULT_MODEL = "gpt-6-luna";

export interface AiOptions {
  key: string;
  model?: string;
  voice: string;
  rules: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

export function openAI(deps: AiOptions) {
  const model = deps.model || DEFAULT_MODEL;
  return chatCompletions({
    ...deps,
    model,
    endpoint: "https://api.openai.com/v1/chat/completions",
    provider: "OpenAI",
    reasoning: model.startsWith("gpt-6") ? { reasoning_effort: "none" }
      : model.startsWith("gpt-5") ? { reasoning_effort: "minimal" } : {},
  });
}
