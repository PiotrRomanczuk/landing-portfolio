import type { Both } from "./locale";

export type Column = "past" | "now" | "next" | "later";
export const COLUMNS: Column[] = ["past", "now", "next", "later"];

/** Every id needs a text in both languages (board-copy.ts). */
export type CardId = "ims" | "strummy" | "vector" | "adminexpol" | "guitar" | "code" | "computers" | "chef" | "billing" | "certificates" | "cards";

/**
 * One card of the board. A card with `from` moves by itself: before that date it stands in "next" or "later", then in
 * "now", and after `to` in "past". A card without dates is a plan: it stands where `today` puts it, only on today's board.
 */
export type BoardCard = {
  id: CardId;
  /** "2015" when only the year is known, "2026-11" when the month is. */
  from?: string;
  to?: string;
  today?: Column;
  /** Where the card leads: the page of IMS, or a section of the portfolio. */
  link?: "ims" | "strummy" | "firms" | "students";
};

/** The day the owner last went through the cards. Shown under the board: "today" on the axis is the visitor's date. */
export const BOARD_REVIEWED = "2026-12-25";

/** The cards shown large in "now" today, in this order. On a past day it is the newest thing. */
export const TODAY_LEADS: CardId[] = ["ims", "strummy"];

/**
 * Sources of the dates: the CV; for Strummy the first commit in its repository (2025-10-26); for Vector Digital the day its
 * site went live (2026-10-18). Where billing and online payments stand: docs/app-blueprint/12-billing-payments.md there.
 */
export const BOARD_CARDS: BoardCard[] = [
  { id: "ims", from: "2026-11", link: "ims" },
  { id: "strummy", from: "2025-10", link: "strummy" },
  { id: "vector", from: "2026-10", link: "firms" },
  { id: "adminexpol", from: "2026-01" },
  { id: "guitar", from: "2022", link: "students" },
  { id: "code", from: "2021" },
  { id: "computers", from: "2020", to: "2022" },
  { id: "chef", from: "2015", to: "2020" },
  { id: "billing", today: "next" },
  { id: "certificates", today: "next" },
  { id: "cards", today: "later" },
];

/** Days marked on the axis, in order. After the last one the axis ends with today. */
export const BOARD_STOPS: { at: string; name: Both }[] = [
  { at: "2015", name: { pl: "Kuchnia", en: "Kitchen" } },
  { at: "2020", name: { pl: "Sprzedaż", en: "Sales" } },
  { at: "2021", name: { pl: "Programowanie", en: "Programming" } },
  { at: "2025-10", name: { pl: "Strummy", en: "Strummy" } },
  { at: "2026-01", name: { pl: "Adminexpol", en: "Adminexpol" } },
  { at: "2026-11", name: { pl: "Iliard, IMS", en: "Iliard, IMS" } },
];
