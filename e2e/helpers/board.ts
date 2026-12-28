import { expect, type Page } from "@playwright/test";
import { BOARD_STOPS, COLUMNS } from "@/data/board";
import { BOARD } from "@/data/board-copy";
import { ANCHORS, type Locale } from "@/data/locale";
import type { Layout } from "@/lib/board/layout";
import { formatAt } from "@/lib/board/time";
import { PORTFOLIO } from "./pages";

/**
 * Where every card stands on every marked day: "done | now | next | later", each column from the top. Written down by hand on
 * purpose: whoever changes a date or a rule of the board has to say here what it should look like then.
 */
export const DAYS = [
  /* 2015    */ "- | chef | computers | code guitar strummy adminexpol vector iliard",
  /* 2020    */ "chef | computers | code | guitar strummy adminexpol vector iliard",
  /* 2021    */ "chef | code computers | guitar | strummy adminexpol vector iliard",
  /* 10.2025 */ "computers chef | strummy guitar code | adminexpol | vector iliard",
  /* 01.2026 */ "computers chef | adminexpol strummy guitar code | vector | iliard",
  /* 11.2026 */ "computers chef | iliard vector adminexpol strummy guitar code | - | -",
  /* today   */ "computers chef | strummy iliard vector adminexpol guitar code | billing certificates | cards",
];
export const TODAY = DAYS.length - 1;

const inOneLine = (columns: string[][]) => columns.map((ids) => ids.join(" ") || "-").join(" | ");
export const cardsOf = (layout: Layout) => inOneLine(COLUMNS.map((column) => layout[column].map(({ id }) => id)));

/** Today's date in Warsaw as each language writes it, worked out without the site's own code. */
export function dateInWarsaw(locale: Locale, now = new Date()): string {
  const write = (language: string, month: "short" | "2-digit", day: "numeric" | "2-digit") =>
    new Intl.DateTimeFormat(language, { timeZone: "Europe/Warsaw", year: "numeric", month, day }).format(now);
  if (locale === "pl") return write("pl-PL", "2-digit", "2-digit");
  const [month, day, year] = write("en-US", "short", "numeric").split(/[ ,]+/);
  return `${day} ${month} ${year}`;
}

/** A day marked on the axis, and the black handle with the date. */
export const mark = (page: Page, place: number) => page.locator(`[data-place="${place}"]`);
export const handle = (page: Page, locale: Locale = "pl") => page.getByRole("slider", { name: BOARD[locale].slider });
export const board = (page: Page, locale: Locale = "pl") => page.getByRole("region", { name: BOARD[locale].title, exact: true });

/** The board's code has taken over: from here on it answers to hands. */
export const expectAlive = (page: Page, locale: Locale = "pl") => expect(handle(page, locale)).toHaveAttribute("style", /translate/);

/** The entrance has begun: the date has left 2015. */
export const isOnItsWay = (page: Page) =>
  page.waitForFunction(() => {
    const [slider, first] = ["[role=slider]", "[data-place='0']"].map((name) => document.querySelector(name)!.getBoundingClientRect().left);
    return slider - first > 30;
  });

/** Opens the page at the board. Whoever comes straight to a section gets no entrance, so the date rests from the start. */
export async function openBoard(page: Page, locale: Locale = "pl") {
  await page.goto(`${PORTFOLIO[locale]}#${ANCHORS.board[locale]}`);
  await expectAlive(page, locale);
  await expect.poll(() => board(page, locale).evaluate((section) => Math.abs(section.getBoundingClientRect().top))).toBeLessThan(1);
}

/** What a visitor sees: the marked day under the handle (-1 between two), its words, the cards, and what is not at rest. */
export async function readBoard(page: Page, locale: Locale = "pl") {
  const { columns, ...rest } = await board(page, locale).evaluate((section) => {
    const slider = section.querySelector("[role=slider]")!;
    const left = (element: Element) => element.getBoundingClientRect().left;
    const at = [...section.querySelectorAll("[data-place]")].findIndex((mark) => Math.abs(left(mark) - left(slider)) < 1);
    const headings = [...section.querySelectorAll("h3")];
    const cards = headings.map((h3) => [...h3.parentElement!.querySelectorAll<HTMLElement>("[data-id]")]);
    const pieces = [...headings, ...cards.flat(), ...section.querySelectorAll<HTMLElement>("h3 ~ *, h3 ~ ul [data-id] > *")];
    const isRestless = (piece: HTMLElement) =>
      piece.style.transform || Number(getComputedStyle(piece).opacity) < 1 || piece.getAnimations().some(({ playState }) => playState === "running");
    const restless = pieces.filter(isRestless);
    return {
      at,
      says: slider.getAttribute("aria-valuetext"),
      columns: cards.map((column) => column.map((card) => card.dataset.id ?? "?")),
      restless: restless.map((piece) => `${piece.tagName} ${piece.textContent?.slice(0, 30)}`),
    };
  });
  return { ...rest, cards: inOneLine(columns) };
}

/** The date has come to rest on this marked day, every card stands in its one column, and nothing is left in the air. */
export async function expectDay(page: Page, place: number, locale: Locale = "pl") {
  const { at, name } = BOARD_STOPS[place] ?? {};
  const says = at ? `${formatAt(at, locale)}, ${name[locale]}` : `${BOARD[locale].today}, ${dateInWarsaw(locale)}`;
  await expect
    .poll(() => readBoard(page, locale), { message: `the board on marked day ${place}`, intervals: [100] })
    .toEqual({ at: place, says, cards: DAYS[place], restless: [] });
}
