import { expect, test, type Page } from "@playwright/test";
import { STRUMMY, STRUMMY_PARTS } from "@/data/strummy";
import { stopClock } from "./helpers/clock";
import { onDesktopOnly } from "./helpers/once";
import { button, expectPart, openStrummy, part, point, press, section } from "./helpers/strummy";

/** The list of Strummy's parts under a mouse, which may stand on a part without meaning it. */
test.beforeEach(onDesktopOnly);

/** Scrolls until the list begins near the top of the window. */
const raiseList = (page: Page) =>
  button(page, STRUMMY_PARTS[0]).evaluate((first) => scrollBy({ top: first.getBoundingClientRect().top - 40, behavior: "instant" }));

test("a mouse that rests on a part opens it, one that only crosses the list does not", async ({ page }) => {
  await stopClock(page);
  await openStrummy(page);
  // Every part that is marked on the way is written down.
  await section(page).evaluate((strummy) => {
    const marked: string[] = [];
    Object.assign(window, { marked });
    new MutationObserver((changes) => {
      for (const { target } of changes) if (target instanceof Element && target.ariaPressed === "true") marked.push(target.querySelector("b")!.textContent);
    }).observe(strummy, { attributeFilter: ["aria-pressed"], subtree: true });
  });
  for (const id of ["billing", "assistant", "theory", "songs"]) {
    await page.clock.runFor(60);
    await point(page, part(id));
  }
  await page.clock.runFor(1000);
  await expectPart(page, part("songs"));
  expect(await page.evaluate(() => (window as unknown as { marked: string[] }).marked)).toEqual([STRUMMY.pl.parts.songs.name]);
});

test("a click opens the part it falls on, also when the picture begins above the window", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 780 });
  await openStrummy(page);
  await raiseList(page);
  await press(page, part("lesson"));
  await expectPart(page, part("lesson"));
});

test("in a narrow window with a mouse the picture comes back when none of it is left to be seen", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 780 });
  await openStrummy(page);
  const picture = section(page).locator("figure .frame");
  await raiseList(page);
  await expect(picture).not.toBeInViewport();
  await press(page, part("theory"));
  await expect(picture).toBeInViewport({ ratio: 0.9 });
  await expectPart(page, part("theory"));
});
