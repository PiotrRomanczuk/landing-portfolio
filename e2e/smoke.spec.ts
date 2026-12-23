import { test, expect } from "@playwright/test";

/**
 * Smoke suite: the critical recruiter-facing flows, no mocks.
 * Runs against the dev server (see playwright.config webServer).
 */

test("landing server-renders every project row (fail-open reveals)", async ({ page }) => {
  await page.goto("/portfolio");
  await expect(page.locator(".work-row")).toHaveCount(6);
  await expect(page.locator(".work-row-inner h3").first()).toHaveText("Strummy");
});

test("project detail card opens, traps focus, and closes on Escape", async ({ page }) => {
  await page.goto("/portfolio");
  await page.locator(".work-row-inner").first().click();
  const dialog = page.getByRole("dialog", { name: /Strummy/ });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("row-level security")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("work filters narrow the list", async ({ page }) => {
  await page.goto("/portfolio");
  await page.getByRole("button", { name: "shipping", exact: true }).click();
  await expect(page.locator(".work-row:not(.hidden)")).toHaveCount(2);
  await page.getByRole("button", { name: "all", exact: true }).click();
  await expect(page.locator(".work-row:not(.hidden)")).toHaveCount(6);
});

test("closed blog redirects to the business card", async ({ page }) => {
  for (const path of ["/blog", "/blog/three-production-lessons-from-shipping-strummy", "/blog/rss.xml"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/$/);
  }
});

test("portfolio has no Writing section while the blog is closed", async ({ page }) => {
  await page.goto("/portfolio");
  await expect(page.locator("#writing")).toHaveCount(0);
});

test("CV PDF is served", async ({ request }) => {
  const res = await request.get("/Romanczuk_Piotr_CV.pdf");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("pdf");
});
