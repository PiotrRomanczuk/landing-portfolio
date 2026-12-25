import { expect, test } from "@playwright/test";
import { BOARD } from "@/data/board-copy";
import { DAYS, expectDay, openBoard, readBoard, TODAY } from "./helpers/board";
import { stopClock } from "./helpers/clock";
import { onDesktopOnly } from "./helpers/once";

/** "Play from 2015": the board goes through its days by itself. */
const { play, stop } = BOARD.pl;

test.beforeEach(onDesktopOnly);

test("Play goes through every day and ends today", async ({ page }) => {
  await stopClock(page);
  await openBoard(page);
  await page.getByRole("button", { name: play }).click();
  await expect(page.getByRole("button", { name: stop })).toBeVisible();
  // Every rest on a marked day is written down, from the first one in 2015.
  const days: number[] = [];
  for (let step = 0; step < 60 && days.at(-1) !== TODAY; step++) {
    await page.clock.runFor(200);
    const { at } = await readBoard(page);
    if (at >= 0 && at !== days.at(-1) && (at === 0 || days.length)) days.push(at);
  }
  expect(days).toEqual(DAYS.map((_, place) => place));
  // The date has come, its cards are still in the air.
  await page.clock.runFor(2000);
  await expectDay(page, TODAY);
  await expect(page.getByRole("button", { name: play })).toBeVisible();
});

test("in a small window the button that stops it stays in sight, and what is \"now\" comes into sight", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 553 });
  await openBoard(page);
  await page.getByRole("button", { name: play }).click();
  await expect.poll(async () => (await readBoard(page)).at, { intervals: [50] }).toBe(0);
  const [axis, button] = await Promise.all([".axis", ".play"].map(async (part) => (await page.locator(part).boundingBox())!));
  expect(button.y).toBeGreaterThan(axis.y + axis.height);
  // The card has to land first.
  await expect(page.locator(".col.now h4").first()).toBeInViewport({ ratio: 1 });
});

for (const [when, after] of [["on the way back to 2015", "back"], ["on the way to the next day", "next"]] as const) {
  test(`Stop ${when} still ends on a marked day`, async ({ page }) => {
    await openBoard(page);
    await page.getByRole("button", { name: play }).click();
    if (after === "next") await expect.poll(async () => (await readBoard(page)).at, { intervals: [50] }).toBe(0);
    // Pressed in the very frame in which the date stands between two days, and not halfway: there it could go either way.
    const pressed = await page.waitForFunction((name) => {
      const left = (selector: string) => document.querySelector(selector)!.getBoundingClientRect().left;
      const place = (left("[role=slider]") - left('[data-place="0"]')) / (left('[data-place="1"]') - left('[data-place="0"]'));
      if (Math.abs(place - Math.round(place)) < 0.2 || Math.abs(place - Math.round(place)) > 0.4) return null;
      [...document.querySelectorAll("button")].find((button) => button.textContent === name)!.click();
      return { place };
    }, stop);
    const { place } = (await pressed.jsonValue())!;
    await expectDay(page, Math.round(place));
    await expect(page.getByRole("button", { name: play })).toBeVisible();
  });
}
