import { expect, test, type Page } from "@playwright/test";
import { expectDay, handle, isOnItsWay, openBoard, TODAY } from "./helpers/board";
import { onDesktopOnly } from "./helpers/once";
import { HOME } from "./helpers/pages";

/** A finger on the date may want to move it, or only to scroll the page past it. */
test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
test.beforeEach(onDesktopOnly);

/** Real touch events: the browser itself decides whether the finger scrolls the page or moves the date. */
async function swipe(page: Page, dx: number, dy: number) {
  const touch = await page.context().newCDPSession(page);
  const { x, y, width, height } = (await handle(page).boundingBox())!;
  const send = (type: "touchStart" | "touchMove" | "touchEnd", part = 0) =>
    touch.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: x + width / 2 + dx * part, y: y + height / 2 + dy * part }] });
  await send("touchStart");
  for (let step = 1; step <= 12; step++) await send("touchMove", step / 12);
  await send("touchEnd");
}

test("swiping up scrolls the page and leaves the date on its way to today", async ({ page }) => {
  await page.goto(HOME.pl);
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
