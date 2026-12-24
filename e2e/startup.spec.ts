import { expect, test } from "@playwright/test";
import { background, breakHydration, countTransitions, hydrated, LIGHT, transitions } from "./portfolio";

test.describe("starting in the light theme", () => {
  for (const broken of [false, true]) {
    test(`does not ease every element into it${broken ? ", even when hydration fails" : ""}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await countTransitions(page);
      if (broken) await breakHydration(page);
      await page.goto("/portfolio");
      await hydrated(page);
      await page.waitForTimeout(1500);
      // About 1,500 to 1,900 when the theme flipped after hydration; a dozen or two belong to the intro.
      expect(await transitions(page)).toBeLessThan(150);
      expect(await background(page)).toBe(LIGHT);
    });
  }
});

test("nothing without a box is animated at start-up", async ({ page }) => {
  // GSAP moves a display:none target under <html> to measure it; in Safari each move costs about 20 ms.
  await page.addInitScript(() => {
    const state = window as unknown as { moves: number };
    state.moves = 0;
    const append = Element.prototype.appendChild;
    Element.prototype.appendChild = function <T extends Node>(this: Element, node: T): T {
      if (this === document.documentElement) state.moves++;
      return append.call(this, node) as T;
    };
  });
  await page.goto("/portfolio");
  await hydrated(page);
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => (window as unknown as { moves: number }).moves)).toBe(0);
});
