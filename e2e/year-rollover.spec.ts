import { expect, test } from "@playwright/test";
import { axisYears, fluencyBar, SPAN_YEARS, type FluencyRow } from "../src/components/v5d/fluency";
import { formatRelative } from "../src/lib/data/relative-time";

const ongoing: FluencyRow = { name: "TypeScript", startYear: 2019, use: "daily", group: "frontend" };
const recent: FluencyRow = { name: "Angular", startYear: 2025, use: "occasional", group: "frontend" };
const past: FluencyRow = { name: "XState", startYear: 2023, endYear: 2024, use: "past", group: "testing" };
const year = (n: number) => (n / SPAN_YEARS) * 100;

test.describe("stack chart geometry", () => {
  // Pure functions: one project is enough.
  test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name !== "desktop", "no browser involved"));

  test("the axis is the current year and the seven before it", () => {
    expect(axisYears(2027)).toEqual([2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027]);
  });

  for (const now of [2026, 2027, 2031]) {
    test(`in ${now} a tool still in use ends at the right edge of the axis`, () => {
      for (const row of [ongoing, recent]) {
        const bar = fluencyBar(row, now);
        expect(bar.ongoing).toBe(true);
        expect(bar.left).toBeGreaterThanOrEqual(0);
        expect(bar.left + bar.width).toBeCloseTo(100, 5);
        expect(bar.years).toBe(now - row.startYear);
        expect(bar.period).toBe(`${row.startYear}–now`);
      }
    });
  }

  test("a tool picked up this year is a sliver that stays on the track", () => {
    const bar = fluencyBar({ ...recent, startYear: 2027 }, 2027);
    expect(bar).toMatchObject({ ongoing: true, visible: true, years: 0, width: 1.5 });
    expect(bar.left + bar.width).toBeCloseTo(100, 5);
  });

  test("a tool dropped in 2024 keeps its real period and gets no marker", () => {
    const bar = fluencyBar(past, 2027);
    expect(bar).toMatchObject({ ongoing: false, visible: true, years: 1, period: "2023–2024" });
    expect(bar.left).toBeCloseTo(year(3), 5);
    expect(bar.width).toBeCloseTo(year(1), 5);
    // An end year equal to the current one is still an end: no marker.
    expect(fluencyBar({ ...past, endYear: 2027 }, 2027).ongoing).toBe(false);
  });

  test("a period that ended before the axis begins is not drawn", () => {
    expect(fluencyBar(past, 2032).visible).toBe(false);
  });

  test("relative labels count from the moment they are given", () => {
    const at = Date.UTC(2026, 11, 24, 12);
    const ago = (ms: number) => formatRelative(new Date(at - ms).toISOString(), at);
    const hour = 3_600_000;
    expect(formatRelative(null, at)).toBe("—");
    expect(ago(20 * 60_000)).toBe("20m ago");
    expect(ago(30 * hour)).toBe("30h ago");
    expect(ago(36 * hour)).toBe("2d ago");
    expect(ago(13 * 24 * hour)).toBe("13d ago");
    expect(ago(14 * 24 * hour)).toBe("2w ago");
    // A push stamped after the render (clock skew) is "now", not a negative age.
    expect(ago(-5 * 60_000)).toBe("0m ago");
  });
});

test("the visitor's clock cannot redraw the stack chart", async ({ page }) => {
  // The year is fixed when the server renders the page. A browser whose clock is over a year ahead
  // must leave the chart exactly as the HTML has it, and hydration must not complain.
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.clock.install({ time: new Date(Date.now() + 400 * 86_400_000) });
  const response = await page.goto("/portfolio");
  const served = [...(await response!.text()).matchAll(/class="tick-lbl">(?:&#x27;|')(?:<!-- -->)?(\d{2})</g)].map((m) => `'${m[1]}`);
  expect(served).toHaveLength(SPAN_YEARS + 1);
  // The live clock is filled in by an effect, so its text means React has taken over the page.
  await expect(page.getByText(/^\d{2}:\d{2} cet$/).first()).toBeAttached();

  await expect(page.locator(".fluency-ticks .tick-lbl")).toHaveText(served);
  const bars = await page.locator(".fluency-row").evaluateAll((rows) =>
    rows.map((row) => {
      const bar = row.querySelector<HTMLElement>(".fluency-bar");
      return {
        past: row.getAttribute("data-use") === "past",
        left: parseFloat(bar?.style.left ?? "NaN"),
        end: parseFloat(bar?.style.left ?? "NaN") + parseFloat(bar?.style.width ?? "NaN"),
        marker: !!row.querySelector(".fluency-tip"),
      };
    }),
  );
  const inUse = bars.filter((bar) => !bar.past);
  expect(inUse.length).toBeGreaterThan(10);
  for (const bar of inUse) {
    expect(bar.left).toBeGreaterThanOrEqual(0);
    expect(bar.end).toBeCloseTo(100, 3);
    expect(bar.marker).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("the year axis and the bars share one scale", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/portfolio");
  const chart = page.locator(".fluency");
  await chart.scrollIntoViewIfNeeded();
  const edges = await chart.evaluate((el) => {
    const box = (node: Element) => node.getBoundingClientRect();
    const ticks = [...el.querySelectorAll(".fluency-ticks .tick-bar")].map((tick) => box(tick).left + box(tick).width / 2);
    const track = box(el.querySelector(".fluency-track")!);
    const lastLabel = [...el.querySelectorAll(".fluency-ticks .tick-lbl")].at(-1)!;
    return { first: ticks[0], last: ticks.at(-1)!, left: track.left, right: track.right, lastLabel: getComputedStyle(lastLabel).visibility };
  });
  // The first tick stands on the track's left edge and the current year on its right edge, at every width.
  expect(Math.abs(edges.first - edges.left)).toBeLessThanOrEqual(1.5);
  expect(Math.abs(edges.last - edges.right)).toBeLessThanOrEqual(1.5);
  expect(edges.lastLabel).toBe("visible");
});
