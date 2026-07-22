# Architecture

```mermaid
flowchart LR
  UI[React + Zustand] --> Core[Core runner]
  Core --> Graph[Graph and schemas]
  Core --> Provider[Provider adapter]
  Core --> Receipt[Replay receipt]
  UI --> IDB[IndexedDB adapter]
  Worker[Web Worker] --> Graph
```

The core has no React, browser storage, or network dependency. `validateWorkflow` rejects cycles/missing dependencies; input schemas are checked before execution; `topologicalBatches` makes independent parallel voices visible; runner results become immutable receipt events. Adapters isolate deterministic mock, optional compatible HTTP provider, and IndexedDB persistence. A worker can calculate batches outside the render path.
