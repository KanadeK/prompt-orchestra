import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  fullyParallel: false,
  use: { baseURL: "http://127.0.0.1:45129", trace: "retain-on-failure" },
  webServer: {
    command:
      "npm run build && npm exec vite preview -- --host 127.0.0.1 --port 45129",
    url: "http://127.0.0.1:45129",
    reuseExistingServer: false,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
