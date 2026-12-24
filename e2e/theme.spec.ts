import { expect, test, type Page } from "@playwright/test";
import { background, breakHydration, countTransitions, DARK, hydrated, LIGHT, transitions } from "./portfolio";

const PALETTE = ["--bg", "--surface", "--card", "--card-hi", "--ink", "--ink-soft", "--muted", "--faint", "--rule", "--rule-hi", "--accent", "--tint-cell", "--tint-cell-big", "--tint-chip", "--tint-code"];
const palette = (page: Page) =>
  page.locator(".v5d-root").evaluate((el, names) => names.map((name) => getComputedStyle(el).getPropertyValue(name).trim()), PALETTE);
const storeChoice = (page: Page, theme: "light" | "dark") =>
  page.addInitScript((value) => localStorage.setItem("v5d-theme", value), theme);

for (const [scheme, colour] of [["light", LIGHT], ["dark", DARK]] as const) {
  test(`without JavaScript a ${scheme} system gets the ${scheme} theme`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, colorScheme: scheme });
    const page = await context.newPage();
    await page.goto("/portfolio");
    expect(await background(page)).toBe(colour);
    await context.close();
  });
}

test.describe("a stored theme choice", () => {
  // With every script file blocked React never hydrates: what is on screen is what the first paint shows.
  const withoutBundles = (page: Page) => page.route(/\/_next\/static\/chunks\/[^?#]+\.js(\?|$)/, (route) => route.abort());

  for (const [scheme, choice, colour] of [["light", "dark", DARK], ["dark", "light", LIGHT]] as const) {
    test(`"${choice}" wins over a ${scheme} system before the first paint`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await storeChoice(page, choice);
      await withoutBundles(page);
      await page.goto("/portfolio");
      await expect(page.locator("html")).toHaveAttribute("data-v5d-theme", choice);
      expect(await background(page)).toBe(colour);
    });
  }

  test("gives the same light palette as a light system", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/portfolio");
    // Read once React has settled: a failed hydration replaces the root element, and a detached one has no styles.
    await hydrated(page);
    const fromSystem = await palette(page);
    expect(fromSystem[0]).toBe("#f6f5f1");

    await page.emulateMedia({ colorScheme: "dark" });
    await page.evaluate(() => localStorage.setItem("v5d-theme", "light"));
    await page.reload();
    await hydrated(page);
    expect(await palette(page)).toEqual(fromSystem);
  });

  test("survives a failed hydration", async ({ page }) => {
    // React then renders the document again and strips <html> of every attribute it did not write,
    // the head script's included. The page puts the choice back before it paints.
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ colorScheme: "dark" });
    await storeChoice(page, "light");
    await countTransitions(page);
    await breakHydration(page);
    await page.goto("/portfolio");
    await hydrated(page);
    expect(errors.join(" "), "this test has to break hydration for real").toMatch(/#418|hydrat/i);
    await expect(page.locator("html")).toHaveAttribute("data-v5d-theme", "light");
    expect(await background(page)).toBe(LIGHT);
    await page.waitForTimeout(600);
    expect(await transitions(page)).toBeLessThan(150);
  });
});

test("the system going light while the page is open changes it at once", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/portfolio");
  await hydrated(page);
  await page.waitForTimeout(1500);
  const ink = () => page.locator(".fluency-name span").first().evaluate((el) => getComputedStyle(el).color);
  const darkInk = await ink();
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(() => background(page)).toBe(LIGHT);
  // Eased element by element this takes 0.4 s, and seconds in Safari; cancelled, a frame or two.
  await page.waitForTimeout(300);
  const soon = await ink();
  expect(soon).not.toBe(darkInk);
  await page.waitForTimeout(700);
  expect(await ink()).toBe(soon);
  await expect(page.locator("html")).not.toHaveClass(/theme-switching/);
});

test("the palette switches the theme and the choice survives a reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/portfolio");
  await hydrated(page);
  // From here on: only what the switch itself raises (hydration has its own test above).
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.keyboard.press("Control+k");
  await page.locator(".cmd-input").fill("theme");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-v5d-theme", "light");
  await expect.poll(() => background(page)).toBe(LIGHT);
  await expect(page.locator("html")).not.toHaveClass(/theme-switching/);
  expect(errors).toEqual([]);

  await page.reload();
  await hydrated(page);
  await expect(page.locator("html")).toHaveAttribute("data-v5d-theme", "light");
  expect(await background(page)).toBe(LIGHT);
});
