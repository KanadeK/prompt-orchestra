import { conditionMatches, interpolate } from "./template";
import { redact } from "./redact";
import { validate } from "./schema";
import { topologicalBatches, validateWorkflow } from "./workflow";
import type {
  Json,
  Receipt,
  RunOptions,
  TimelineEvent,
  Workflow,
  WorkflowStep,
} from "./types";

const systemClock = { now: () => Date.now() };
function cost(step: WorkflowStep, pricePer1kTokens: number): number {
  return Number(
    (((step.estimatedTokens ?? 0) / 1000) * pricePer1kTokens).toFixed(6),
  );
}

export async function runWorkflow(
  workflow: Workflow,
  options: RunOptions,
): Promise<Receipt> {
  validateWorkflow(workflow);
  const clock = options.clock ?? systemClock;
  const variables: Record<string, Json> = structuredClone(
    options.initialVariables,
  );
  for (const [key, schema] of Object.entries(workflow.inputs))
    validate(variables[key], schema, `Input ${key}`);
  const started = clock.now();
  const events: TimelineEvent[] = [];
  let timelineCursor = started;
  for (const batch of topologicalBatches(workflow.steps)) {
    const batchEvents = await Promise.all(
      batch.map((step) =>
        executeStep(step, variables, options, timelineCursor),
      ),
    );
    for (const event of batchEvents) {
      events.push(event);
      if (event.status === "succeeded" && event.output !== undefined)
        variables.steps = {
          ...(variables.steps as Record<string, Json> | undefined),
          [event.stepId]: event.output,
        };
    }
    timelineCursor = Math.max(
      timelineCursor,
      ...batchEvents.map((event) => event.endMs),
    );
  }
  const finished = Math.max(started, ...events.map((event) => event.endMs));
  return {
    workflowId: workflow.id,
    workflowTitle: workflow.title,
    startedAt: new Date(started).toISOString(),
    finishedAt: new Date(finished).toISOString(),
    provider: options.provider.name,
    events,
    totalCostUsd: Number(
      events.reduce((sum, event) => sum + event.costUsd, 0).toFixed(6),
    ),
    variables,
  };
}

async function executeStep(
  step: WorkflowStep,
  variables: Record<string, Json>,
  options: RunOptions,
  startMs: number,
): Promise<TimelineEvent> {
  const price = options.pricePer1kTokens ?? 0.002;
  const endMs = startMs + (step.estimatedDurationMs ?? 100);
  if (!conditionMatches(step.condition, variables))
    return {
      stepId: step.id,
      title: step.title,
      status: "skipped",
      startMs,
      endMs: startMs,
      attempt: 0,
      costUsd: 0,
    };
  const rendered = interpolate(step.prompt, variables);
  const input = { prompt: rendered } as Json;
  validate(input, step.inputSchema, `Step ${step.id} input`);
  let lastError = "Unknown execution error";
  const attempts = Math.max(1, step.retry?.attempts ?? 1);
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const output = await options.provider.complete({
        step,
        prompt: rendered,
        variables,
        attempt,
      });
      const checked = validate(
        output,
        step.outputSchema,
        `Step ${step.id} output`,
      );
      return {
        stepId: step.id,
        title: step.title,
        status: "succeeded",
        startMs,
        endMs,
        attempt,
        input,
        output: checked,
        costUsd: cost(step, price),
      };
    } catch (error) {
      lastError = redact(
        error instanceof Error ? error.message : String(error),
      );
    }
  }
  return {
    stepId: step.id,
    title: step.title,
    status: "failed",
    startMs,
    endMs,
    attempt: attempts,
    input,
    error: lastError,
    costUsd: cost(step, price),
  };
}
