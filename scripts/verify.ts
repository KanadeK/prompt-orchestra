import { execSync } from "node:child_process";
for (const command of [
  "npm run lint",
  "npm run typecheck",
  "npm run test:coverage",
  "npm run build",
])
  execSync(command, { stdio: "inherit" });
