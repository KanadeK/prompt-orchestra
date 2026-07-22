import { describe, expect, it } from "vitest";
import { DeterministicMockProvider } from "../../src/adapters/providers";
import { runWorkflow } from "../../src/core/runner";
import { FixedClock, type Provider } from "../../src/core/types";
import { examples } from "../../src/examples";

describe("workflow runner", () => {
  it("runs the research sample offline with a deterministic receipt", async () => {
    const first = await runWorkflow(examples[0], {
      provider: new DeterministicMockProvider(),
      initialVariables: { topic: "agents" },
      clock: new FixedClock(0),
    });
    const second = await runWorkflow(examples[0], {
      provider: new DeterministicMockProvider(),
      initialVariables: { topic: "agents" },
      clock: new FixedClock(0),
    });
    expect(first).toEqual(second);
    expect(first.events.map((event) => event.status)).toEqual([
      "succeeded",
      "succeeded",
      "succeeded",
    ]);
    expect(first.events[0].startMs).toBe(first.events[1].startMs);
    expect(first.events[2].startMs).toBeGreaterThanOrEqual(
      first.events[0].endMs,
    );
    expect(first.totalCostUsd).toBeGreaterThan(0);
  });
  it("skips a conditional code-review handoff without inventing output", async () => {
    const receipt = await runWorkflow(examples[1], {
      provider: new DeterministicMockProvider(),
      initialVariables: { change: "x", severity: "low" },
      clock: new FixedClock(),
    });
    expect(receipt.events[1].status).toBe("skipped");
    expect(receipt.variables.steps).not.toHaveProperty("handoff");
  });
  it("blocks invalid top-level inputs before invoking the provider", async () => {
    const provider: Provider = {
      name: "counter",
      complete: async () => {
        throw new Error("should not run");
      },
    };
    await expect(
      runWorkflow(examples[0], { provider, initialVariables: { topic: 1 } }),
    ).rejects.toThrow("Input topic schema mismatch");
  });
  it("retries then exposes a redacted failure receipt", async () => {
    const copy = structuredClone(examples[0]);
    copy.steps = [
      {
        ...copy.steps[0],
        retry: { attempts: 2 },
      },
    ];
    const leakyProvider: Provider = {
      name: "leaky-fixture",
      complete: async () => {
        throw new Error("Bearer fixture-secret-for-redaction");
      },
    };
    const receipt = await runWorkflow(copy, {
      provider: leakyProvider,
      initialVariables: { topic: "agents" },
      clock: new FixedClock(),
    });
    expect(receipt.events[0]).toMatchObject({ status: "failed", attempt: 2 });
    expect(receipt.events[0].error).toBe("[REDACTED]");
  });
});
