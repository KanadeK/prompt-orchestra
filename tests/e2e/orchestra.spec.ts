import { expect, test } from "@playwright/test";

test("runs a research workflow and exports a receipt", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Run simulation" }).click();
  await expect(page.getByText("Replay receipt")).toBeVisible();
  await expect(page.getByText("succeeded").first()).toBeVisible();
  if (process.env.CAPTURE_DEMO === "1") {
    await page.screenshot({
      path: "docs/assets/prompt-orchestra-demo.png",
      fullPage: true,
    });
  }
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export receipt" }).click();
  expect((await download).suggestedFilename()).toContain("receipt.json");
});
test("switches samples and evaluates the conditional branch", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Sample workflow").selectOption("code-review");
  await page.getByLabel("severity").fill("low");
  await page.getByRole("button", { name: "Run simulation" }).click();
  await expect(
    page.locator(".step .state", { hasText: "skipped" }),
  ).toBeVisible();
});
test("exports the workflow graph from the real sample", async ({ page }) => {
  await page.goto("/");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export Mermaid" }).click();
  expect((await download).suggestedFilename()).toBe("research-brief.mmd");
});
