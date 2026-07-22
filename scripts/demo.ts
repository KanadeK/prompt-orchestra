import { writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { DeterministicMockProvider } from "../src/adapters/providers.js";
import { receiptJson } from "../src/core/export.js";
import { runWorkflow } from "../src/core/runner.js";
import { FixedClock } from "../src/core/types.js";
import { demoInputs, examples } from "../src/examples.js";

const output = process.argv[2] ?? "dist-release/demo-receipt.json";
await mkdir(dirname(output), { recursive: true });
const receipt = await runWorkflow(examples[0], {
  provider: new DeterministicMockProvider(),
  initialVariables: demoInputs["research-brief"],
  clock: new FixedClock(0),
});
await writeFile(output, receiptJson(receipt));
console.log(`Generated deterministic receipt: ${output}`);
