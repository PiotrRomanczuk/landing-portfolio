// Geometry of the "stack · years shipped" chart. Pure, so it can be tested without a browser.
// The year comes from the server (see portfolio/page.tsx), never from the visitor's clock.

export type FluencyRow = {
  name: string;
  startYear: number;
  /** Leave out while the tool is still in use: the bar then runs to the current year. */
  endYear?: number;
  use: "daily" | "weekly" | "occasional" | "past";
  group: "frontend" | "backend" | "infra" | "testing" | "ai";
};

/** Years on the axis, counted back from the current one. */
export const SPAN_YEARS = 7;
/** A bar never gets thinner than this, in percent of the track. */
const MIN_WIDTH = 1.5;

export type FluencyBar = {
  /** Offset and length in percent of the track; left + width never leaves 0-100. */
  left: number;
  width: number;
  /** Whole years of use, counted from the real start even when the axis starts later. */
  years: number;
  /** Still in use: the bar ends at the current year and gets the marker. */
  ongoing: boolean;
  /** False when the whole period ended before the axis begins. */
  visible: boolean;
  /** "2019–now" or "2023–2024". */
  period: string;
};

export function axisYears(year: number): number[] {
  return Array.from({ length: SPAN_YEARS + 1 }, (_, i) => year - SPAN_YEARS + i);
}

export function fluencyBar(row: FluencyRow, year: number): FluencyBar {
  const axisStart = year - SPAN_YEARS;
  const ongoing = row.endYear === undefined;
  const end = Math.min(row.endYear ?? year, year);
  const from = Math.min(Math.max(row.startYear, axisStart), year);
  const width = Math.max((Math.max(end - from, 0) / SPAN_YEARS) * 100, MIN_WIDTH);
  return {
    left: Math.min(((from - axisStart) / SPAN_YEARS) * 100, 100 - width),
    width,
    years: Math.max(end - row.startYear, 0),
    ongoing,
    visible: ongoing || end > axisStart,
    period: `${row.startYear}–${ongoing ? "now" : row.endYear}`,
  };
}
