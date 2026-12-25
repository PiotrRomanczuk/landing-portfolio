import { expect, test, type Page } from "@playwright/test";
import { expectDay, openBoard } from "./helpers/board";
import { swipe } from "./helpers/finger";
import { onDesktopOnly } from "./helpers/once";
import { ALL_PAGES } from "./helpers/pages";

/** A phone held sideways: a low window, and an iPhone's camera takes up to 62 px of it on either side. */
test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });
test.beforeEach(onDesktopOnly);

/** Words broken in the middle, and words that cross the line of their column. */
const broken = (page: Page) =>
  page.evaluate(() => {
    const visible = [...document.querySelectorAll<HTMLElement>("h1, h2, h3, h4, .role, .stops .name, .btn")].filter((element) => element.offsetParent);
    const isTorn = (text: Node, start: number, end: number) => {
      const word = document.createRange();
      word.setStart(text, start);
      word.setEnd(text, end);
      return new Set([...word.getClientRects()].filter(({ width }) => width > 1).map(({ top }) => Math.round(top))).size > 1;
    };
    const torn = visible.flatMap((element) => {
      const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const words: string[] = [];
      for (let text = texts.nextNode(); text; text = texts.nextNode()) {
        for (const { 0: word, index } of text.textContent!.matchAll(/[\p{L}\p{N}]+/gu)) if (isTorn(text, index, index + word.length)) words.push(word);
      }
      return words;
    });
    const outside = visible.filter((element) => {
      const words = document.createRange();
      words.selectNodeContents(element);
      const column = element.closest(".col, .stops button");
      return column && words.getBoundingClientRect().right > column.getBoundingClientRect().right;
    });
    return [...torn, ...outside.map((element) => element.textContent)];
  });

/** Three iPhones with the camera at the side, then half the screen of two phones held upright. */
for (const [width, height, margin] of [[852, 393, 59], [874, 402, 62], [956, 440, 62], [360, 400, 0], [412, 440, 0]]) {
  test(`words stay whole in a window of ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const phone = await page.context().newCDPSession(page);
    await phone.send("Emulation.setSafeAreaInsetsOverride", { insets: { left: margin, right: margin } });
    for (const { path } of ALL_PAGES) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      expect(await broken(page), path).toEqual([]);
    }
  });
}

test("the board stands right under the date while it moves", async ({ page }) => {
  await openBoard(page);
  await swipe(page, -700, 0);
  await expectDay(page, 0);
  const [axis, now] = [(await page.locator(".axis").boundingBox())!, (await page.locator(".col.now h4").first().boundingBox())!];
  expect(axis.y).toBeLessThan(1);
  expect(now.y).toBeGreaterThanOrEqual(axis.height);
  expect(now.y + now.height).toBeLessThan(390);
});
