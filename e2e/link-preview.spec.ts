import { expect, test } from "@playwright/test";

// A link pasted into LinkedIn, WhatsApp or Teams shows a picture only when the page names one.
// /portfolio lost it once by setting its own openGraph, which drops what the root layout provides.
const PAGES = ["/", "/en", "/portfolio", "/cv/fullstack"];

test.describe("link previews", () => {
  test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name !== "desktop", "head tags do not depend on the viewport"));

  for (const path of PAGES) {
    test(`${path} names a preview image that exists`, async ({ page, request }) => {
      await page.goto(path);
      const meta = (property: string) => page.locator(`meta[property="${property}"]`);
      await expect(meta("og:type")).toHaveAttribute("content", /^(website|profile)$/);
      await expect(meta("og:locale")).toHaveAttribute("content", /^(en_US|pl_PL)$/);
      const image = await meta("og:image").getAttribute("content");
      expect(image, "og:image").toMatch(/^https:\/\/romanczuk\.online\//);
      // The tag carries the production origin; fetch the same path from the server under test.
      const response = await request.get(new URL(image!).pathname + new URL(image!).search);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("image/png");
    });
  }

  test("/portfolio keeps its own address in the preview", async ({ page }) => {
    await page.goto("/portfolio");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://romanczuk.online/portfolio");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/portfolio\/opengraph-image/);
  });
});
