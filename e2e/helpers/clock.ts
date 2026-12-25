import type { Page } from "@playwright/test";

/**
 * Stops the clock of the page before it opens: timers, and movements made by scripts, wait until the test calls
 * page.clock.runFor(). So a slow machine sees the same as a fast one. Loading and CSS animations go on as usual.
 */
export async function stopClock(page: Page) {
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + 1000);
}
