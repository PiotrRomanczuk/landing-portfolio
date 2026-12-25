import { BOARD_CARDS, COLUMNS, type BoardCard, type Column } from "@/data/board";
import type { Locale } from "@/data/locale";
import { isLead, stateAt, type Layout } from "@/lib/board/layout";

export type Words = { since: string; starts: string; play: string; stop: string; today: string; now: string };

/** How a card moves: its title flies to another column, grows in place, or the whole card makes room. */
export type Mode = "rest" | "fly" | "grow" | "shift";

/** A card in the document and where it is on its way: offset from its place, scale of the title, speeds. */
export type MovingCard = {
  data: BoardCard;
  el: HTMLElement;
  title: HTMLElement;
  state: HTMLElement;
  said: string;
  column: Column | null;
  index: number;
  lead: boolean;
  mode: Mode;
  wait: number;
  x: number;
  y: number;
  scale: number;
  vx: number;
  vy: number;
  vscale: number;
};

export function collectCards(board: HTMLElement): MovingCard[] {
  return BOARD_CARDS.flatMap((data) => {
    const el = board.querySelector<HTMLElement>(`[data-id="${data.id}"]`);
    const title = el?.querySelector("h4");
    const state = el?.querySelector<HTMLElement>(".state span");
    if (!el || !title || !state) return [];
    const still = { mode: "rest" as Mode, wait: 0, x: 0, y: 0, scale: 1, vx: 0, vy: 0, vscale: 0 };
    return [{ data, el, title, state, said: state.textContent ?? "", column: null, index: 0, lead: false, ...still }];
  });
}

/** Puts every card where the layout says. Cards that are not on this day's board wait on a hidden bench. */
export function placeCards(board: HTMLElement, cards: MovingCard[], layout: Layout, today: boolean, words: Words, locale: Locale) {
  const byId = new Map(cards.map((card) => [card.data.id, card]));
  for (const column of COLUMNS) {
    const list = board.querySelector(`.col.${column} ul`);
    layout[column].forEach((data, index) => {
      const card = byId.get(data.id);
      if (!card || !list) return;
      byId.delete(data.id);
      if (list.children[index] !== card.el) list.insertBefore(card.el, list.children[index] ?? null);
      card.column = column;
      card.index = index;
      card.lead = column === "now" && isLead(data, index, today);
      card.el.classList.toggle("lead", card.lead);
      card.state.textContent = stateAt(data, column, today, card.said, words, locale);
    });
  }
  const bench = board.querySelector(".bench");
  for (const card of byId.values()) {
    card.column = null;
    if (card.el.parentElement !== bench) bench?.append(card.el);
  }
}
