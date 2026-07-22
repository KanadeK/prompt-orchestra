# Prompt Orchestra

[![CI](https://github.com/KanadeK/prompt-orchestra/actions/workflows/ci.yml/badge.svg)](https://github.com/KanadeK/prompt-orchestra/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/license-MIT-8a72ff.svg)](LICENSE) [![Release](https://img.shields.io/github/v/release/KanadeK/prompt-orchestra)](https://github.com/KanadeK/prompt-orchestra/releases)

> **v0.1.0** — Compose agent and prompt workflows as a readable timeline, then simulate, price, replay, and export every decision locally.

![Prompt Orchestra running the research workflow](docs/assets/prompt-orchestra-demo.png)

Prompt Orchestra replaces node-maze prototypes with an ordered score: every prompt has an input/output contract, dependencies, a condition, retry policy, estimated cost, and a replayable receipt.

- Run deterministic offline simulations without an API key.
- Inspect serial and parallel timing, schema failures, retries, branch skips, and estimated cost.
- Export a portable workflow JSON, real execution receipt, and Mermaid dependency graph.

## Quick start

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite, choose a bundled workflow, and select **Run simulation**. The default research workflow produces a receipt such as:

```json
{
  "provider": "deterministic-mock",
  "events": [{ "stepId": "market", "status": "succeeded" }],
  "totalCostUsd": 0.0033
}
```

## What it does

Each workflow defines inputs, typed step input/output schemas, serial or parallel steps, dependencies, conditions, retry counts, and token estimates. The domain core validates the graph and inputs before a provider receives work. It then writes the outcome as a receipt and saves browser runs locally in IndexedDB.

Bundled offline examples are research summary, code review, and content production. `DeterministicMockProvider` is stable for the same input and is the default. `OpenAICompatibleProvider` is optional; keep its endpoint and API key in your local application boundary—Prompt Orchestra does not persist keys.

## Commands

```bash
npm run lint && npm run typecheck && npm run test:coverage && npm run test:e2e && npm run build
npm run package
make verify
make demo
make package
make release-check
```

If `make` is unavailable, use the equivalent `npm run verify`, `npm run demo`, `npm run package`, and `npm run release-check` commands. `demo` writes an actual deterministic receipt from committed sample data. `package` creates `dist-release/` plus SHA-256 checksums.

## Interface and exports

The browser interface can select a sample, edit inputs, run the real core, view the timeline and receipt, and download workflow JSON, a Mermaid graph, or receipt JSON. The same pure core is used by the CLI scripts and tests.

```ts
import { runWorkflow } from "./src/core/runner";
import { DeterministicMockProvider } from "./src/adapters/providers";
// runWorkflow(workflow, { provider: new DeterministicMockProvider(), initialVariables })
```

## Architecture

`src/core/` owns schemas, dependency ordering, interpolation, execution, redaction, and exports. `src/adapters/` owns providers and browser persistence. `src/features/` is the React/Zustand UI; `src/workers/` performs schedule calculation without blocking UI. See [Architecture](docs/ARCHITECTURE.md).

## Security and privacy

Default execution has no network access. Receipts are saved only in the browser's IndexedDB. The optional compatible-provider adapter keeps the API key in its caller configuration and redacts key-shaped values from recorded failures. Do not put credentials into workflow input text. Details: [Privacy and security](docs/PRIVACY_AND_SECURITY.md).

## Non-goals

This MVP is not a hosted multi-tenant service, agent marketplace, or a replacement for full distributed job scheduling. It deliberately prioritizes local simulation and transparent receipts.

## Tests and quality

Unit tests cover graph ordering, template errors, schemas, and exports. Integration tests cover deterministic runs, branching, retry/failure, redaction, and IndexedDB. Playwright covers three user paths: simulate/export a receipt, choose a conditional branch, and export Mermaid. Core/adapters are enforced at 80% line/function coverage.

## Competitor differentiation

An [open-repository sample scan](docs/COMPETITOR_SCAN.md) found adjacent prompt orchestrators, MCP examples, and governance projects, but no active same-name/highly congruent project. Prompt Orchestra differentiates through timeline-first local simulation, deterministic replay receipts, typed preflight checks, and direct Mermaid/JSON exports.

## Roadmap

- Editable visual step authoring and import validation feedback.
- Local fixture server for adapter contract testing.
- Optional Pages demo after deployment verification.

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md). This project is MIT licensed.
