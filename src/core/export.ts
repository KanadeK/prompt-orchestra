import type { Receipt, Workflow } from "./types";

export const workflowJson = (workflow: Workflow): string =>
  JSON.stringify(workflow, null, 2);
export const receiptJson = (receipt: Receipt): string =>
  JSON.stringify(receipt, null, 2);
export function mermaid(workflow: Workflow): string {
  const lines = ["flowchart LR"];
  for (const step of workflow.steps)
    lines.push(
      `  ${step.id}[${step.title.replaceAll("[", "").replaceAll("]", "")}]`,
    );
  for (const step of workflow.steps)
    for (const dependency of step.dependsOn ?? [])
      lines.push(`  ${dependency} --> ${step.id}`);
  return lines.join("\n");
}
