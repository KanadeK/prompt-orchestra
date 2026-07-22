import type { Json, Provider } from "../core/types";

function stableHash(value: string): string {
  let hash = 2166136261;
  for (const char of value) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export class DeterministicMockProvider implements Provider {
  readonly name = "deterministic-mock";
  async complete({
    prompt,
    step,
  }: Parameters<Provider["complete"]>[0]): Promise<Json> {
    if (prompt.includes("[FAIL]"))
      throw new Error("Mock provider rejected requested failure");
    const digest = stableHash(`${step.id}:${prompt}`);
    return {
      summary: `${step.title}: ${prompt.slice(0, 96)}`,
      digest,
      model: "mock-orchestra-1",
    };
  }
}

export class OpenAICompatibleProvider implements Provider {
  readonly name: string;
  constructor(
    private readonly config: { baseUrl: string; apiKey: string; model: string },
  ) {
    this.name = `openai-compatible:${config.model}`;
  }
  async complete({
    prompt,
  }: Parameters<Provider["complete"]>[0]): Promise<Json> {
    const response = await fetch(
      `${this.config.baseUrl.replace(/\/$/, "")}/chat/completions`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: [{ role: "user", content: prompt }],
        }),
      },
    );
    if (!response.ok)
      throw new Error(`Provider request failed: ${response.status}`);
    const body = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return { summary: body.choices?.[0]?.message?.content ?? "" };
  }
}
