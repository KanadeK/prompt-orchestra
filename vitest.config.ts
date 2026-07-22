import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    pool: "threads",
    poolOptions: { threads: { singleThread: true } },
    include: ["tests/unit/**/*.test.ts", "tests/integration/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      thresholds: { lines: 80, branches: 70, statements: 80 },
      include: ["src/core/**/*.ts", "src/adapters/**/*.ts"],
    },
  },
});
