import { expect, test } from "@playwright/test";

test("narrow screens get a section bar that jumps to a section and marks it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/portfolio");
  const bar = page.locator(".topnav");
  if ((page.viewportSize()?.width ?? 0) > 1240) {
    // Wide screens keep the right-hand rail instead.
    await expect(bar).toBeHidden();
    await expect(page.locator(".gutter-r .anchors")).toBeVisible();
    return;
  }
  await expect(bar).toBeVisible();
  // Page text scrolls under the bar: without the blur its labels sit on top of readable text.
  expect(await bar.evaluate((el) => getComputedStyle(el).backdropFilter)).toContain("blur");
  // Nothing at the top of the page hides under the bar.
  const barBottom = await bar.evaluate((el) => el.getBoundingClientRect().bottom);
  expect(await page.locator("#intro .status").evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(barBottom);

  const contact = bar.getByRole("link", { name: "contact" });
  await contact.click();
  await expect(page.locator("#contact .talk, #contact h2").first()).toBeInViewport();
  await expect(contact).toHaveAttribute("aria-current", "location");
  // The section's heading line lands below the bar, not under it.
  expect(await page.locator("#contact").evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(barBottom);

  await bar.getByRole("link", { name: "Back to the top" }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("case study progress bar fills one segment per panel", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 900, "phones get the stacked case study, which has no bar");
  await page.goto("/portfolio");
  await expect(page.locator(".case.is-h")).toBeVisible();
  const { width, height } = page.viewportSize()!;
  const pinAt = await page.locator(".case").evaluate((el) => {
    const box = el.closest(".pin-spacer") ?? el;
    return Math.round(box.getBoundingClientRect().top + window.scrollY);
  });
  const fillAt = async (offset: number) => {
    await page.evaluate((y) => window.scrollTo(0, y), pinAt + offset);
    // What the visitor sees: the fill's painted width as a share of the bar.
    return () =>
      page.locator(".case-progress").evaluate((el) => {
        const fill = el.firstElementChild!.getBoundingClientRect().width;
        return Math.round((fill / el.getBoundingClientRect().width) * 100);
      });
  };
  await expect(page.locator(".case-progress")).toBeVisible();
  const hold = 0.8 * height;
  await expect.poll(await fillAt(0)).toBe(0);
  await expect.poll(await fillAt(hold)).toBe(25);
  await expect.poll(await fillAt(hold + width)).toBe(50);
  await expect.poll(await fillAt(hold + 3 * width)).toBe(100);
});
