import { expect, test } from "@playwright/test";

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

test("portfolio has no readable text under 12px", async ({ page }) => {
  await page.goto("/portfolio");
  const small = await page.evaluate(() => {
    const found = new Set<string>();
    for (const el of document.querySelectorAll<HTMLElement>(".v5d-root *")) {
      // The project mock-ups are pictures of an interface, not text to read.
      if (el.closest(".mock, [class*='mock'], [class*='mk-'], .shot-pop")) continue;
      const ownText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      if (!ownText || !el.getClientRects().length) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 12) found.add(`${el.className || el.tagName} ${size}px`);
    }
    return [...found];
  });
  expect(small).toEqual([]);
});

test("the tool strip lists each tool once when it cannot move", async ({ page }) => {
  await page.goto("/portfolio");
  // One polled read for both checks: when hydration fails React replaces the page's elements, and a read can land in between.
  const verdict = async () => {
    const words = await page
      .locator(".marquee-word")
      .evaluateAll((els) => els.filter((el) => el.getClientRects().length).map((el) => el.textContent));
    if (words.length <= 5) return `only ${words.length} tools on show`;
    return words.filter((word, i) => words.indexOf(word) !== i).join(", ") || "each once";
  };
  await expect.poll(verdict).toBe("each once");
});

test("touch targets in the work list and contact rows are at least 44px tall", async ({ browser, baseURL }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "one phone-sized run is enough");
  // The projects do not emulate touch, and the larger targets are for touch only.
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/portfolio");
  expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
  const short = await page
    .locator(".filters .pill, .work-row-inner .meta a, .details-link, .channels a, .channels .channel-btn, .colophon a")
    .evaluateAll((els) =>
      els
        .map((el) => ({ label: el.textContent?.trim().slice(0, 20), height: Math.round(el.getBoundingClientRect().height) }))
        .filter((t) => t.height > 0 && t.height < 44),
    );
  expect(short).toEqual([]);
  await context.close();
});
