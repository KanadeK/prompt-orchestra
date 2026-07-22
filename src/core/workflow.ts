import type { Workflow, WorkflowStep } from "./types";

export function validateWorkflow(workflow: Workflow): void {
  const ids = new Set<string>();
  for (const step of workflow.steps) {
    if (!/^[a-z][a-z0-9_-]*$/.test(step.id))
      throw new Error(`Invalid step id: ${step.id}`);
    if (ids.has(step.id)) throw new Error(`Duplicate step id: ${step.id}`);
    ids.add(step.id);
  }
  for (const step of workflow.steps)
    for (const dependency of step.dependsOn ?? [])
      if (!ids.has(dependency))
        throw new Error(
          `Step ${step.id} depends on missing step ${dependency}`,
        );
  topologicalBatches(workflow.steps);
}

export function topologicalBatches(steps: WorkflowStep[]): WorkflowStep[][] {
  const remaining = new Map(steps.map((step) => [step.id, step]));
  const completed = new Set<string>();
  const batches: WorkflowStep[][] = [];
  while (remaining.size > 0) {
    const ready = [...remaining.values()].filter((step) =>
      (step.dependsOn ?? []).every((dependency) => completed.has(dependency)),
    );
    if (ready.length === 0)
      throw new Error("Workflow contains a dependency cycle");
    const serial = ready.find((step) => step.mode !== "parallel");
    const batch = serial ? [serial] : ready;
    batches.push(batch);
    for (const step of batch) {
      remaining.delete(step.id);
      completed.add(step.id);
    }
  }
  return batches;
}
