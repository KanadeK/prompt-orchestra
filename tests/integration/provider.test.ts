import { afterEach, describe, expect, it, vi } from "vitest";
import { OpenAICompatibleProvider } from "../../src/adapters/providers";
import { examples } from "../../src/examples";

const provider = () =>
  new OpenAICompatibleProvider({
    baseUrl: "http://fixture.local/v1/",
    apiKey: "local-key",
    model: "fixture-model",
  });
afterEach(() => vi.unstubAllGlobals());
describe("OpenAI-compatible adapter", () => {
  it("uses the configured local endpoint and returns provider content", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: "fixture reply" } }],
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetcher);
    await expect(
      provider().complete({
        step: examples[0].steps[0],
        prompt: "hello",
        variables: {},
        attempt: 1,
      }),
    ).resolves.toEqual({ summary: "fixture reply" });
    expect(fetcher).toHaveBeenCalledWith(
      "http://fixture.local/v1/chat/completions",
      expect.objectContaining({ method: "POST" }),
    );
  });
  it("turns a provider network response failure into a real error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("", { status: 503 })),
    );
    await expect(
      provider().complete({
        step: examples[0].steps[0],
        prompt: "hello",
        variables: {},
        attempt: 1,
      }),
    ).rejects.toThrow("503");
  });
});
