import type { Workflow } from "./core/types";

const promptInput = {
  type: "object",
  properties: { prompt: { type: "string" } },
} as const;
const mockOutput = {
  type: "object",
  properties: {
    summary: { type: "string" },
    digest: { type: "string" },
    model: { type: "string" },
  },
} as const;

export const examples: Workflow[] = [
  {
    version: "1",
    id: "research-brief",
    title: "Research brief",
    description:
      "Parallel source angles followed by a deterministic synthesis.",
    inputs: { topic: { type: "string" } },
    steps: [
      {
        id: "market",
        title: "Market lens",
        mode: "parallel",
        prompt: "Research market signals for {{topic}}.",
        inputSchema: promptInput,
        outputSchema: mockOutput,
        estimatedTokens: 500,
      },
      {
        id: "risk",
        title: "Risk lens",
        mode: "parallel",
        prompt: "List delivery risks for {{topic}}.",
        inputSchema: promptInput,
        outputSchema: mockOutput,
        estimatedTokens: 450,
      },
      {
        id: "brief",
        title: "Executive brief",
        dependsOn: ["market", "risk"],
        prompt:
          "Synthesize {{steps.market.summary}} and {{steps.risk.summary}}.",
        inputSchema: promptInput,
        outputSchema: mockOutput,
        estimatedTokens: 700,
      },
    ],
  },
  {
    version: "1",
    id: "code-review",
    title: "Code review",
    description: "Review a change and conditionally produce a handoff.",
    inputs: { change: { type: "string" }, severity: { type: "string" } },
    steps: [
      {
        id: "inspect",
        title: "Inspect diff",
        prompt: "Inspect this change: {{change}}.",
        inputSchema: promptInput,
        outputSchema: mockOutput,
        retry: { attempts: 2 },
        estimatedTokens: 350,
      },
      {
        id: "handoff",
        title: "Review handoff",
        dependsOn: ["inspect"],
        condition: "severity != low",
        prompt: "Prepare handoff from {{steps.inspect.summary}}.",
        inputSchema: promptInput,
        outputSchema: mockOutput,
        estimatedTokens: 250,
      },
    ],
  },
  {
    version: "1",
    id: "content-production",
    title: "Content production",
    description:
      "Create parallel copy variants, then assemble a production note.",
    inputs: { product: { type: "string" } },
    steps: [
      {
        id: "headline",
        title: "Headline options",
        mode: "parallel",
        prompt: "Draft headline options for {{product}}.",
        inputSchema: promptInput,
        outputSchema: mockOutput,
        estimatedTokens: 220,
      },
      {
        id: "social",
        title: "Social caption",
        mode: "parallel",
        prompt: "Draft a social caption for {{product}}.",
        inputSchema: promptInput,
        outputSchema: mockOutput,
        estimatedTokens: 280,
      },
      {
        id: "package",
        title: "Production package",
        dependsOn: ["headline", "social"],
        prompt:
          "Package {{steps.headline.summary}} with {{steps.social.summary}}.",
        inputSchema: promptInput,
        outputSchema: mockOutput,
        estimatedTokens: 300,
      },
    ],
  },
];

export const demoInputs: Record<string, Record<string, string>> = {
  "research-brief": { topic: "local-first agent workflows" },
  "code-review": {
    change: "Add a retry policy to export jobs",
    severity: "high",
  },
  "content-production": { product: "Prompt Orchestra" },
};
