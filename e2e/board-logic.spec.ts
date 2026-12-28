import { expect, test } from "@playwright/test";
import { BOARD_CARDS } from "@/data/board";
import { BOARD } from "@/data/board-copy";
import { LOCALES } from "@/data/locale";
import { isLead, layoutAt, ownState, stateAt } from "@/lib/board/layout";
import { dateAt, formatAt, formatTight, labelAt, timelineFor, todayInWarsaw, yearOf } from "@/lib/board/time";
import { cardsOf, DAYS, TODAY } from "./helpers/board";
import { onDesktopOnly } from "./helpers/once";

/** The rules of the board, without a browser: which card stands where on which day, and what the handle says. */
test.beforeEach(onDesktopOnly);

const line = timelineFor("2026-12-25");
const layoutOn = (place: number) => layoutAt(dateAt(line, place), place === line.last);

test("every marked day shows what was true on it", () => {
  expect(line.stops.map((_, place) => cardsOf(layoutOn(place)))).toEqual(DAYS);
});

test("in every month since 2015 nothing is there before it began or after it ended, and no plan is shown", () => {
  const dated = BOARD_CARDS.filter(({ from }) => from).length;
  const wrong: string[] = [];
  for (let month = 0; month < 12 * 12; month++) {
    const now = `${2015 + Math.floor(month / 12)}-${String((month % 12) + 1).padStart(2, "0")}`;
    const layout = layoutAt(yearOf(now), false);
    const columns = [layout.past, layout.now, [...layout.next, ...layout.later]];
    const belongs = BOARD_CARDS.filter(({ from }) => from).map(({ id, from, to }) => [id, from! > now ? 2 : to && to <= now ? 0 : 1] as const);
    for (const [id, column] of belongs) if (!columns[column].some((card) => card.id === id)) wrong.push(`${now}: ${id}`);
    if (columns.flat().length !== dated) wrong.push(`${now}: ${columns.flat().length} cards instead of ${dated}`);
  }
  expect(wrong).toEqual([]);
});

test("today Strummy is the large card, on a past day the newest one", () => {
  const leads = line.stops.map((_, place) => layoutOn(place).now.filter((card, index) => isLead(card, index, place === line.last)));
  expect(leads.map((cards) => cards.map(({ id }) => id))).toEqual([
    ["chef"], ["computers"], ["code"], ["strummy"], ["adminexpol"], ["iliard"], ["strummy"],
  ]);
});

const YEARS = ["2015", "2016", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025"];
const LAST_MONTHS = {
  pl: ["10.2025", "11.2025", "12.2025", ...Array.from({ length: 12 }, (_, i) => `${String(i + 1).padStart(2, "0")}.2026`)],
  en: ["Oct 2025", "Nov 2025", "Dec 2025", ..."Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ").map((month) => `${month} 2026`)],
};

for (const [today, ends] of [
  ["2027-01-01", { pl: ["01.01.2027"], en: ["1 Jan 2027"] }],
  ["2027-03-01", { pl: ["01.2027", "02.2027", "01.03.2027"], en: ["Jan 2027", "Feb 2027", "1 Mar 2027"] }],
] as const) {
  test(`the year turns without a gap: from 2015 to ${today} the handle names every year, then every month`, () => {
    const turned = timelineFor(today);
    for (const locale of LOCALES) {
      const said = Array.from({ length: turned.last * 200 + 1 }, (_, step) => labelAt(turned, step / 200, locale));
      const labels = said.filter((label, index) => label !== said[index - 1]);
      expect(labels).toEqual([...YEARS, ...LAST_MONTHS[locale], ...ends[locale]]);
    }
    expect(cardsOf(layoutAt(dateAt(turned, turned.last), true))).toBe(DAYS[TODAY]);
  });
}

test("each language writes dates its own way", () => {
  const written = (["2015", "2026-11", "2026-12-25", "2027-01-01"] as const).map((at) => LOCALES.map((locale) => formatAt(at, locale)));
  expect(written).toEqual([["2015", "2015"], ["11.2026", "Nov 2026"], ["25.12.2026", "25 Dec 2026"], ["01.01.2027", "1 Jan 2027"]]);
  expect(["2015", "2025-10"].map((at) => LOCALES.map((locale) => formatTight(at, locale)))).toEqual([["2015", "2015"], ["10.25", "10/25"]]);
});

test("today is the day in Warsaw, in winter and in summer time", () => {
  const days = ["2026-12-31T22:59:59Z", "2026-12-31T23:00:00Z", "2027-06-30T21:59:59Z", "2027-06-30T22:00:00Z"];
  expect(days.map((moment) => todayInWarsaw(new Date(moment)))).toEqual(["2026-12-31", "2027-01-01", "2027-06-30", "2027-07-01"]);
});

test("on a past day a card says since when it is true, or when it starts", () => {
  const says = (id: string, place: number, locale: "pl" | "en") => {
    const layout = layoutOn(place);
    const column = (["past", "now", "next", "later"] as const).find((name) => layout[name].some((card) => card.id === id))!;
    return stateAt(BOARD_CARDS.find((card) => card.id === id)!, column, place === TODAY, "its own words", BOARD[locale], locale);
  };
  expect([says("vector", 5, "pl"), says("vector", 5, "en")]).toEqual(["od 10.2026", "since Oct 2026"]);
  expect([says("iliard", 0, "pl"), says("iliard", 0, "en")]).toEqual(["początek: 11.2026", "start: Nov 2026"]);
  expect([says("chef", 1, "pl"), says("iliard", TODAY, "pl"), says("billing", TODAY, "en")]).toEqual(Array(3).fill("its own words"));
});

test("today a card names its own dates: since when, or from when to when", () => {
  const says = LOCALES.map((locale) => {
    const { cards, since } = BOARD[locale];
    return Object.fromEntries(BOARD_CARDS.map((card) => [card.id, ownState(card, cards[card.id].state, since, locale)]));
  });
  expect(says.map(({ guitar, chef }) => [guitar, chef])).toEqual([["od 2022", "2015–2020"], ["since 2022", "2015–2020"]]);
  expect(says.map(({ iliard }) => iliard)).toEqual([expect.stringContaining("od 11.2026"), expect.stringContaining("since Nov 2026")]);
  expect(JSON.stringify(says)).not.toMatch(/\{dates|undefined/);
});
