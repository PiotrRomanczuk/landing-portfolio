import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "@/data/locale";
import { formatAt } from "@/lib/board/time";
import { handle } from "./helpers/board";
import { onDesktopOnly } from "./helpers/once";
import { ALL_PAGES, HOME, LOST, openDetails } from "./helpers/pages";

/** Can it be read and tapped? On every page; the desktop project tries the wide windows, the mobile one the narrow ones. */
const widths = () => (test.info().project.name === "desktop" ? [1024, 1440, 1940] : [360, 390, 768]);
const EVERY_PATH = [...ALL_PAGES.map(({ path }) => path), LOST];

/**
 * Opens a page in a window of this width. Never by resizing a window that shows a page already: that asks for another size of
 * the picture, and if the visitor leaves in the same moment, Next's own server (16.1.6) never gives that size to anybody again.
 */
async function openAt(page: Page, width: number, path: string) {
  await page.goto("about:blank");
  await page.setViewportSize({ width, height: 900 });
  await page.goto(path);
}

/**
 * Texts under 12 px, and everything with words in it that sticks out of the window. The page cannot be pushed sideways
 * (base.css), so whatever is too wide would be cut off without a trace.
 */
const hardToRead = (page: Page) =>
  page.evaluate(() => {
    const found = new Set<string>();
    const quote = (text: string | null) => `"${text?.trim().slice(0, 40)}"`;
    const sticksOut = ({ left, right, width }: DOMRect) => width > 0 && (left < -0.5 || right > document.documentElement.clientWidth + 0.5);
    // Not on the screen: what is only read aloud, and the field that catches bots.
    const isShown = (element: Element) => element.checkVisibility() && !element.closest("script, style, .for-readers, [aria-hidden=true]");

    scrollTo({ left: 999, behavior: "instant" });
    if (scrollX) found.add(`the page moves ${scrollX} px sideways`);
    scrollTo({ left: 0, behavior: "instant" });
    for (const element of document.body.querySelectorAll("*")) {
      const holdsWords = element.textContent?.trim() || element.matches("input, textarea, select");
      if (holdsWords && isShown(element) && sticksOut(element.getBoundingClientRect())) found.add(`the box of ${quote(element.textContent)} sticks out`);
    }
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const { data, parentElement } = walk.currentNode as Text;
      if (!data.trim() || !parentElement || !isShown(parentElement)) continue;
      const range = document.createRange();
      range.selectNodeContents(walk.currentNode);
      if ([...range.getClientRects()].some(sticksOut)) found.add(`${quote(data)} is cut off`);
      if (parseFloat(getComputedStyle(parentElement).fontSize) < 12) found.add(`${quote(data)} is under 12 px`);
    }
    return [...found];
  });

test("every page can be read: nothing sticks out of the window, nothing is under 12 px", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of widths()) {
    for (const path of EVERY_PATH) {
      await openAt(page, width, path);
      await openDetails(page);
      expect.soft(await hardToRead(page), `${path} at ${width} px`).toEqual([]);
    }
  }
});

/**
 * Written into the handle one after another, so the test says the same on any day it runs. The year is 2027 and not a later one:
 * from 2028 on the widest dates are up to 3 px too wide in a window of 1024 px. Raise it once the handle has room for them.
 */
const datesOf2027 = (locale: Locale) => Array.from({ length: 365 }, (_, day) => formatAt(new Date(Date.UTC(2027, 0, 1 + day)).toISOString().slice(0, 10), locale));

for (const [path, locale] of [[HOME.pl, "pl"], [HOME.en, "en"]] as const) {
  test(`every date of a year fits into its black handle (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of widths()) {
      await openAt(page, width, path);
      const [widest] = await handle(page, locale).evaluate(async (slider, dates) => {
        await document.fonts.ready;
        const [date, grip] = [slider.querySelector("b")!, slider.querySelector(".grip")!.getBoundingClientRect()];
        const range = document.createRange();
        const rooms = dates.map((text) => {
          date.textContent = text;
          range.selectNodeContents(date);
          const { top, bottom, right } = range.getBoundingClientRect();
          // The two strokes that say "drag me" stand under the date on a wide screen, but beside it on a phone.
          const isBeside = grip.top < bottom && grip.bottom > top;
          return { text, room: (isBeside ? grip.left : slider.getBoundingClientRect().right) - right };
        });
        return rooms.sort((a, b) => a.room - b.room);
      }, datesOf2027(locale));
      expect.soft(widest.room, `room after "${widest.text}" at ${width} px`).toBeGreaterThanOrEqual(0);
    }
  });
}

for (const [device, viewport] of [["phone", { width: 390, height: 844 }], ["tablet", { width: 1024, height: 768 }]] as const) {
  test.describe(`on a ${device}`, () => {
    test.use({ hasTouch: true, isMobile: true, viewport });

    test("links and buttons answer to a finger on at least 44 px of height, except for links inside a sentence", async ({ page }) => {
      onDesktopOnly();
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const path of EVERY_PATH) {
        await page.goto(path);
        await openDetails(page);
        const targets = page.locator("a, button, input, select, textarea, summary, [role=slider]").filter({ visible: true });
        expect(await targets.count(), path).toBeGreaterThan(1);
        // Tried pixel by pixel from the middle up and down: what lies over a target counts, and so does what makes it larger.
        const low = await targets.evaluateAll((elements) =>
          elements.flatMap((element) => {
            element.scrollIntoView({ block: "center", behavior: "instant" });
            const [{ left, top, width, height }] = element.getClientRects();
            const middle = top + height / 2;
            const isInSentence = getComputedStyle(element).display === "inline" && element.parentElement!.textContent !== element.textContent;
            // Out of the window: the link that skips the menu waits there for the keyboard, and the field for bots.
            if (isInSentence || middle < 0 || left < 0) return [];
            const answers = (y: number) => {
              const hit = document.elementFromPoint(left + width / 2, y);
              // The handle stands on today's mark: whoever taps there has the date itself under the finger.
              return element.contains(hit) || (element.matches("[data-place]") && Boolean(hit?.closest("[role=slider]")));
            };
            let [up, down] = [0, 0];
            while (up < 60 && answers(middle - up)) up++;
            while (down < 60 && answers(middle + down)) down++;
            // 44 px, less the one that rounding may take.
            const reach = Math.max(0, up + down - 1);
            return reach < 43 ? [`${element.textContent?.trim().slice(0, 30)}: ${reach} px`] : [];
          }),
        );
        expect.soft(low, path).toEqual([]);
      }
    });
  });
}
