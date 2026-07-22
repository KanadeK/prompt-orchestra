export type Json =
  | null
  | boolean
  | number
  | string
  | Json[]
  | { [key: string]: Json };

export type Schema = {
  type: "string" | "number" | "boolean" | "object" | "array";
  required?: boolean;
  properties?: Record<string, Schema>;
  items?: Schema;
};
export type StepMode = "serial" | "parallel";
export type StepStatus =
  | "pending"
  | "running"
  | "succeeded"
  | "failed"
  | "skipped";

export interface WorkflowStep {
  id: string;
  title: string;
  prompt: string;
  dependsOn?: string[];
  mode?: StepMode;
  inputSchema: Schema;
  outputSchema: Schema;
  condition?: string;
  retry?: { attempts: number };
  estimatedTokens?: number;
  estimatedDurationMs?: number;
}

export interface Workflow {
  version: "1";
  id: string;
  title: string;
  description: string;
  inputs: Record<string, Schema>;
  steps: WorkflowStep[];
}
export interface TimelineEvent {
  stepId: string;
  title: string;
  status: StepStatus;
  startMs: number;
  endMs: number;
  attempt: number;
  input?: Json;
  output?: Json;
  error?: string;
  costUsd: number;
}
export interface Receipt {
  workflowId: string;
  workflowTitle: string;
  startedAt: string;
  finishedAt: string;
  provider: string;
  events: TimelineEvent[];
  totalCostUsd: number;
  variables: Record<string, Json>;
}
export interface Provider {
  name: string;
  complete(input: {
    step: WorkflowStep;
    prompt: string;
    variables: Record<string, Json>;
    attempt: number;
  }): Promise<Json>;
}
export interface RunOptions {
  provider: Provider;
  clock?: Clock;
  initialVariables: Record<string, Json>;
  pricePer1kTokens?: number;
}
export interface Clock {
  now(): number;
}

export class FixedClock implements Clock {
  constructor(private value = 0) {}
  now(): number {
    return this.value;
  }
  advance(ms: number): void {
    this.value += ms;
  }
}
