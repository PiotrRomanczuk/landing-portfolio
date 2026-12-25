import { expect, test, type Page } from "@playwright/test";
import { BOARD } from "@/data/board-copy";
import { CARD } from "@/data/card";
import { CV } from "@/data/cv";
import { LOG } from "@/data/decisions";
import { HERO } from "@/data/hero";
import { IMS } from "@/data/ims";
import type { Locale } from "@/data/locale";
import { OTHERS } from "@/data/others";
import { SHEET } from "@/data/sheet";
import { STRUMMY } from "@/data/strummy";
import { TALK } from "@/data/talk";
import { board, dateInWarsaw, DAYS, expectAlive, handle, mark, readBoard } from "./helpers/board";
import { stopClock } from "./helpers/clock";
import { ALL_PAGES, PORTFOLIO } from "./helpers/pages";

/** Nothing depends on scripts or on movement: every sentence can be read, and nothing moves for those who asked for calm. */

/** All sentences of a text object. What is not written on the page itself (addresses, ids, search results) is left out. */
const NOT_ON_PAGE = ["id", "href", "date", "description"];
const sentences = (copy: unknown): string[] =>
  typeof copy === "string" ? [copy] : Object.entries(copy ?? {}).flatMap(([key, value]) => (NOT_ON_PAGE.includes(key) ? [] : sentences(value)));

function whatIsWritten(path: string, locale: Locale): string[] {
  if (path.endsWith("cv")) return sentences({ ...CV[locale], title: undefined });
  if (path.endsWith("ims")) return sentences({ ...IMS[locale], scope: { ...IMS[locale].scope, label: undefined } });
  const talk = [TALK[locale].title, TALK[locale].who];
  if (!path.endsWith("portfolio")) {
    const { role, place, back, ways } = CARD[locale];
    const { title, intro, cards } = SHEET[locale];
    const links = [ways.whatsapp, ways.call, ways.email, ways.save, ways.portfolio].map(({ name }) => name);
    return sentences([role, place, back, links, title, intro, cards.map(({ who, name, text, address }) => [who, name, text, address]), talk]);
  }
  const { title, cards } = BOARD[locale];
  const { parts, about, repo, source, statuses } = STRUMMY[locale];
  return sentences([
    { role: HERO[locale].role, lead: HERO[locale].lead },
    [title, Object.values(cards).map((card) => card.title), cards.ims.body, cards.strummy.body],
    [about, repo, source, statuses, Object.values(parts).map((part) => part.name)],
    [LOG[locale], OTHERS[locale].groups, talk],
  ]);
}

const plain = (text: string) => text.replace(/\s+/g, " ").toLowerCase();

/** Every sentence stands on the page, in letters that are not transparent. */
async function expectEverySentence(page: Page, path: string, locale: Locale) {
  const readable = await page.evaluate(() => {
    const transparent = [...document.body.querySelectorAll<HTMLElement>("*")].filter((element) => Number(getComputedStyle(element).opacity) < 0.1);
    transparent.forEach((element) => (element.style.display = "none"));
    return document.body.innerText;
  });
  const missing = whatIsWritten(path, locale).filter((sentence) => !plain(readable).includes(plain(sentence)));
  expect(missing, `not to be read on ${path}`).toEqual([]);
}

/** Names of the animations that run at this moment. What only follows the scrolling (the sheet of cards) rests as soon as the page does. */
const running = (page: Page) =>
  page.evaluate(() =>
    document.getAnimations().flatMap((animation) => (animation.timeline instanceof DocumentTimeline ? [(animation as CSSAnimation).animationName ?? "transition"] : [])),
  );

test.describe("without scripts", () => {
  test.use({ javaScriptEnabled: false });

  for (const { path, locale } of ALL_PAGES) {
    test(`${path} can be read, and everything on it comes to rest`, async ({ page }) => {
      await page.goto(path);
      await expect.poll(() => running(page)).toEqual([]);
      await expectEverySentence(page, path, locale);
    });
  }

  test("the board shows today and the links work", async ({ page }) => {
    // Without scripts Playwright cannot try a click again, so the pages must not slide in: that is what this switches off.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(PORTFOLIO.pl);
    await expect(handle(page)).toContainText(dateInWarsaw("pl"));
    await expect(page.getByRole("button", { name: BOARD.pl.play })).toBeHidden();
    await board(page).getByRole("link", { name: BOARD.pl.cards.ims.link }).click();
    await expect(page).toHaveURL("/ims");
    await page.getByRole("link", { name: IMS.pl.log }).click();
    await expect(page.getByRole("heading", { name: LOG.pl.title, exact: true })).toBeInViewport({ ratio: 1 });
  });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  // Everything that starts to move is written down, from the first moment of the page.
  test.beforeEach(({ page }) =>
    page.addInitScript(() => {
      const moved: string[] = [];
      Object.assign(window, { moved });
      for (const type of ["animationstart", "transitionrun"]) {
        addEventListener(type, (event) => moved.push(`${type} on ${(event.target as Element).className || (event.target as Element).tagName}`), true);
      }
    }),
  );
  const moved = async (page: Page) => [...(await page.evaluate(() => (window as unknown as { moved: string[] }).moved)), ...(await running(page))];

  for (const { path, locale } of ALL_PAGES) {
    test(`${path} can be read from top to bottom and nothing moves`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(async () => {
        for (let top = 0; top < document.body.scrollHeight; top += 500) {
          scrollTo({ top, behavior: "instant" });
          // Two frames: whatever waits for being seen has been told by then.
          await new Promise((next) => requestAnimationFrame(() => requestAnimationFrame(next)));
        }
      });
      expect(await moved(page)).toEqual([]);
      await expectEverySentence(page, path, locale);
    });
  }

  test("the board and the parts of Strummy change at once, without a movement", async ({ page }) => {
    await page.goto(PORTFOLIO.pl);
    await expectAlive(page);
    await mark(page, 0).click();
    // Looked at once, right after the click, and already done.
    expect(await readBoard(page)).toMatchObject({ at: 0, cards: DAYS[0], restless: [] });
    await page.getByRole("button", { name: STRUMMY.pl.parts.songs.name }).click();
    await expect(page.locator("[data-layer=top]")).toHaveAttribute("data-screen", "songs");
    expect(await moved(page)).toEqual([]);
  });
});

test("a page whose scripts never arrive still shows every sentence and today's date", async ({ page }) => {
  await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort());
  await stopClock(page);
  await page.goto(PORTFOLIO.pl);
  // The date waits on 2015 for the entrance. When nobody comes to move it, it gives up waiting.
  const today = handle(page).getByText(dateInWarsaw("pl"));
  await expect(today).toBeHidden();
  await page.clock.runFor(4000);
  await expect(today).toBeVisible();
  await expectEverySentence(page, PORTFOLIO.pl, "pl");
});
