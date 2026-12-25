import { BOARD_CARDS, TODAY_LEADS, type BoardCard, type Column } from "@/data/board";
import type { Locale } from "@/data/locale";
import { formatAt, yearOf } from "./time";

export type Layout = Record<Column, BoardCard[]>;

const start = (card: BoardCard) => yearOf(card.from ?? "9999");
const newestFirst = (a: BoardCard, b: BoardCard) => start(b) - start(a);

/** Which card stands where on a given day. Plans (cards without dates) are only on today's board. */
export function layoutAt(date: number, today: boolean): Layout {
  const board: Layout = { past: [], now: [], next: [], later: [] };
  const ahead: BoardCard[] = [];
  for (const card of BOARD_CARDS) {
    if (!card.from) {
      if (today && card.today) board[card.today].push(card);
    } else if (card.to && date >= yearOf(card.to)) board.past.push(card);
    else if (date >= yearOf(card.from)) board.now.push(card);
    else ahead.push(card);
  }
  ahead.sort((a, b) => start(a) - start(b));
  board.next.unshift(...ahead.splice(0, 1));
  board.later.unshift(...ahead);
  board.past.sort(newestFirst);
  board.now.sort(newestFirst);
  if (today) board.now.sort((a, b) => leadRank(a) - leadRank(b));
  return board;
}

const leadRank = (card: BoardCard) => (TODAY_LEADS.includes(card.id) ? TODAY_LEADS.indexOf(card.id) : TODAY_LEADS.length);

/** Large cards of "now": today the chosen ones, on a past day the newest. */
export function isLead(card: BoardCard, index: number, today: boolean): boolean {
  return today ? TODAY_LEADS.includes(card.id) : index === 0;
}

/** The card's own words for today and for what is over. "{dates}" in them, or alone, is "od 10.2026" or "2015–2020". */
export function ownState({ from, to }: BoardCard, said = "{dates}", since: string, locale: Locale): string {
  if (!from) return said;
  const dates = to ? `${formatAt(from, locale)}–${formatAt(to, locale)}` : `${since} ${formatAt(from, locale)}`;
  return said.replace("{dates}", dates);
}

/** What stands next to the status mark on any day. `said` is what ownState gave. */
export function stateAt(card: BoardCard, column: Column, today: boolean, said: string, words: { since: string; starts: string }, locale: Locale): string {
  if (today || column === "past" || !card.from) return said;
  return `${column === "now" ? words.since : words.starts} ${formatAt(card.from, locale)}`;
}
