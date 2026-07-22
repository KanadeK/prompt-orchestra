import { execSync } from "node:child_process";

execSync('npx playwright test --grep "runs a research workflow"', {
  stdio: "inherit",
  env: { ...process.env, CAPTURE_DEMO: "1" },
});
