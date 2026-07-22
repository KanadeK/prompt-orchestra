import { create } from "zustand";
import { DeterministicMockProvider } from "../adapters/providers";
import { saveReceipt } from "../adapters/store";
import { demoInputs, examples } from "../examples";
import { runWorkflow } from "../core/runner";
import type { Receipt, Workflow } from "../core/types";

type OrchestraState = {
  workflow: Workflow;
  inputs: Record<string, string>;
  receipt?: Receipt;
  running: boolean;
  error?: string;
  choose(id: string): void;
  setInput(key: string, value: string): void;
  run(): Promise<void>;
};
export const useOrchestraStore = create<OrchestraState>((set, get) => ({
  workflow: examples[0],
  inputs: demoInputs[examples[0].id],
  running: false,
  choose: (id) => {
    const workflow = examples.find((item) => item.id === id) ?? examples[0];
    set({
      workflow,
      inputs: demoInputs[workflow.id],
      receipt: undefined,
      error: undefined,
    });
  },
  setInput: (key, value) =>
    set((state) => ({ inputs: { ...state.inputs, [key]: value } })),
  run: async () => {
    set({ running: true, error: undefined });
    try {
      const receipt = await runWorkflow(get().workflow, {
        provider: new DeterministicMockProvider(),
        initialVariables: get().inputs,
      });
      await saveReceipt(receipt);
      set({ receipt, running: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        running: false,
      });
    }
  },
}));
