import { topologicalBatches } from "../core/workflow";
import type { Workflow } from "../core/types";

self.onmessage = (event: MessageEvent<Workflow>) =>
  postMessage(
    topologicalBatches(event.data.steps).map((batch) =>
      batch.map((step) => step.id),
    ),
  );
