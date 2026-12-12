import type { Ai } from "./types.ts";

/** Spread requests across providers without relying on a server instance's memory. */
export function rotateAi(providers: Ai[], random = Math.random): Ai {
  if (!providers.length) throw new Error("[admin] No AI provider is configured");

  async function run<T>(call: (ai: Ai) => Promise<T>): Promise<T> {
    const start = Math.floor(random() * providers.length);
    for (let offset = 0; offset < providers.length; offset++) {
      try {
        return await call(providers[(start + offset) % providers.length]);
      } catch (error) {
        if (offset === providers.length - 1) throw error;
        // Do not log provider responses, which may contain private draft text.
        console.warn("[admin] AI provider failed; trying the next provider");
      }
    }
    throw new Error("[admin] No AI provider is available");
  }

  return {
    polish: (...args) => run((ai) => ai.polish(...args)),
    altText: (...args) => run((ai) => ai.altText(...args)),
  };
}
