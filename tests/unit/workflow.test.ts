import { describe, expect, it } from "vitest";
import { mermaid } from "../../src/core/export";
import { interpolate } from "../../src/core/template";
import { topologicalBatches, validateWorkflow } from "../../src/core/workflow";
import { examples } from "../../src/examples";

describe("workflow graph", () => {
  it("keeps independent opening voices in one parallel batch", () => {
    expect(
      topologicalBatches(examples[0].steps).map((batch) =>
        batch.map((step) => step.id),
      ),
    ).toEqual([["market", "risk"], ["brief"]]);
  });
  it("rejects a cyclic dependency before a provider is called", () => {
    const copy = structuredClone(examples[0]);
    copy.steps[0].dependsOn = ["brief"];
    expect(() => validateWorkflow(copy)).toThrow("cycle");
  });
  it("renders Mermaid from real dependency edges", () => {
    expect(mermaid(examples[0])).toContain("market --> brief");
  });
  it("does not silently replace missing variables", () => {
    expect(() => interpolate("Hello {{missing}}", {})).toThrow(
      "Missing variable",
    );
  });
});
