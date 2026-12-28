import { expect, test, type Page } from "@playwright/test";
import { ANCHORS } from "@/data/locale";
import { UI } from "@/data/ui";
import { dateInWarsaw, expectAlive, expectDay, handle, isOnItsWay, TODAY } from "./helpers/board";
import { stopClock } from "./helpers/clock";
import { onDesktopOnly } from "./helpers/once";
import { PORTFOLIO } from "./helpers/pages";

/** On the first visit the date runs from 2015 to today. Whatever happens on the way, it ends today. */

/** Notes every date the handle shows, on every page from its first moment. */
async function watchDates(page: Page) {
  await page.addInitScript(() => {
    const dates: string[] = [];
    Object.assign(window, { dates });
    new MutationObserver(() => {
      const date = document.querySelector("[role=slider] b")?.textContent;
      if (date && date !== dates.at(-1)) dates.push(date);
    }).observe(document, { childList: true, characterData: true, subtree: true });
  });
  return () => page.evaluate(() => (window as unknown as { dates: string[] }).dates);
}

/** The board answers to hands, and all the date has ever said is today. */
async function expectNoEntrance(page: Page, dates: () => Promise<string[]>) {
  await expectAlive(page);
  await expect(page.locator("html")).not.toHaveAttribute("data-entrance", /./);
  expect(await dates()).toEqual([dateInWarsaw("pl")]);
}

test("on the first visit the date runs from 2015 to today", async ({ page }) => {
  const dates = await watchDates(page);
  await page.goto(PORTFOLIO.pl);
  await expectDay(page, TODAY);
  const [asSent, ...run] = await dates();
  expect([asSent, run[0], run.at(-1)]).toEqual([dateInWarsaw("pl"), "2015", dateInWarsaw("pl")]);
  expect(run.length, "it runs, it does not jump").toBeGreaterThan(5);
  const years = run.map((date) => Number(date.slice(-4)));
  expect(years, "it never goes back").toEqual([...years].sort());
});

test("it does not play again for whoever comes back from another page", async ({ page }) => {
  onDesktopOnly();
  const dates = await watchDates(page);
  await page.goto("/cv");
  await page.getByRole("navigation", { name: UI.pl.mainNav }).getByRole("link", { name: "Portfolio" }).click();
  await page.waitForURL(PORTFOLIO.pl);
  await expectNoEntrance(page, dates);

  await page.goto("/cv");
  await page.goBack();
  await expectNoEntrance(page, dates);
});

test("it does not play for whoever comes straight to a section", async ({ page }) => {
  onDesktopOnly();
  const dates = await watchDates(page);
  await page.goto(`${PORTFOLIO.pl}#${ANCHORS.contact.pl}`);
  await expectNoEntrance(page, dates);
});

test("with reduced motion the date stands on today from the start and jumps instead of gliding", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dates = await watchDates(page);
  await page.goto(PORTFOLIO.pl);
  await expectNoEntrance(page, dates);
  await handle(page).press("Home");
  await expectDay(page, 0);
  expect(await dates()).toEqual([dateInWarsaw("pl"), "2015"]);
});

test("turning the phone on the way still ends today", async ({ page }) => {
  await page.goto(PORTFOLIO.pl);
  await isOnItsWay(page);
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: height, height: width });
  await expectDay(page, TODAY);
});

test("a visitor who takes the date before it sets off keeps it", async ({ page }) => {
  onDesktopOnly();
  await stopClock(page);
  await page.goto(PORTFOLIO.pl);
  await expectAlive(page);
  await expect(handle(page)).toContainText("2015");
  await handle(page).press("ArrowRight");
  await page.clock.runFor(5000);
  await expectDay(page, 1);
});

test("a visitor who takes the date on its way keeps it", async ({ page }) => {
  onDesktopOnly();
  await page.goto(PORTFOLIO.pl);
  await isOnItsWay(page);
  await handle(page).press("Home");
  await expectDay(page, 0);
});

test("whoever already reads below the board keeps their place while the date runs above", async ({ page }) => {
  await stopClock(page);
  await page.goto(PORTFOLIO.pl);
  await expectAlive(page);
  // On a phone every day is as high as its cards. Chrome makes up for that by itself, Safari does not: so here it is switched off.
  await page.addStyleTag({ content: "* { overflow-anchor: none !important; }" });
  const heading = page.getByRole("heading", { level: 2, name: "Strummy" });
  await heading.evaluate((h2) => h2.scrollIntoView({ block: "center", behavior: "instant" }));
  const top = () => heading.evaluate((h2) => Math.round(h2.getBoundingClientRect().top));
  const place = await top();
  await expect(handle(page)).toContainText("2015");
  for (let step = 0; step < 16; step++) {
    await page.clock.runFor(200);
    expect(await top()).toBe(place);
  }
  await expectDay(page, TODAY);
});
