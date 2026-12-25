import { expect, test } from "@playwright/test";
import { expectDay, isOnItsWay, openBoard, TODAY } from "./helpers/board";
import { swipe } from "./helpers/finger";
import { onDesktopOnly } from "./helpers/once";
import { PORTFOLIO } from "./helpers/pages";

/** A finger on the date may want to move it, or only to scroll the page past it. */
test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
test.beforeEach(onDesktopOnly);

test("swiping up scrolls the page and leaves the date on its way to today", async ({ page }) => {
  await page.goto(PORTFOLIO.pl);
  await isOnItsWay(page);
  // Slanted, as a thumb goes.
  await swipe(page, -70, -260);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
  await expectDay(page, TODAY);
});

test("swiping sideways moves the date", async ({ page }) => {
  await openBoard(page);
  await swipe(page, -330, 0);
  await expectDay(page, 0);
});
