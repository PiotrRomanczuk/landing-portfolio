import { BOARD_STOPS } from "@/data/board";
import type { Locale } from "@/data/locale";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2015", "2026-11" or "2026-12-25" as a place on a line of years: 2015, 2026.833, 2026.981. */
export function yearOf(at: string): number {
  const [year, month = 1, day = 1] = at.split("-").map(Number);
  return year + (month - 1 + (day - 1) / 31) / 12;
}

/** "2026-11" is "11.2026" or "Nov 2026", "2026-12-25" is "25.12.2026" or "25 Dec 2026", a year stays a year. */
export function formatAt(at: string, locale: Locale): string {
  const [year, month, day] = at.split("-");
  if (!month) return year;
  if (locale === "pl") return [day, month, year].filter(Boolean).join(".");
  return [day && Number(day), MONTHS[Number(month) - 1], year].filter(Boolean).join(" ");
}

/** For the narrow axis of a phone: "10.25", in English "10/25". */
export function formatTight(at: string, locale: Locale): string {
  const [year, month] = at.split("-");
  return month ? `${month}${locale === "pl" ? "." : "/"}${year.slice(2)}` : year;
}

/** Today where the owner lives, as "2026-12-25". The server and every visitor's browser agree on it. */
export function todayInWarsaw(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** The axis: the marked days, then today. A place on it is a number: 1.5 is halfway from the second mark to the third. */
export type Timeline = { today: string; stops: number[]; last: number };

export function timelineFor(today: string): Timeline {
  const stops = [...BOARD_STOPS.map((stop) => yearOf(stop.at)), yearOf(today)];
  return { today, stops, last: stops.length - 1 };
}

/** A hair past the mark, so that a day belongs to what starts on it. */
const HAIR = 1e-4;

export function dateAt({ stops, last }: Timeline, place: number): number {
  const mark = Math.min(Math.floor(place), last - 1);
  return stops[mark] + (stops[mark + 1] - stops[mark]) * (place - mark) + HAIR;
}

export function isToday({ last }: Timeline, place: number): boolean {
  return place > last - 0.04;
}

/** The mark passed last: its name stands under the date on the handle. */
export function markAt(line: Timeline, place: number): number {
  return isToday(line, place) ? line.last : Math.floor(place + HAIR);
}

/** From this mark on the months are known; before it the handle shows only years. */
const FIRST_MONTH = yearOf(BOARD_STOPS.find((stop) => stop.at.includes("-"))?.at ?? "9999");

export function labelAt(line: Timeline, place: number, locale: Locale): string {
  if (isToday(line, place)) return formatAt(line.today, locale);
  const date = dateAt(line, place);
  const year = Math.floor(date);
  if (date < FIRST_MONTH) return String(year);
  const month = Math.min(12, Math.floor((date - year) * 12) + 1);
  return formatAt(`${year}-${String(month).padStart(2, "0")}`, locale);
}
