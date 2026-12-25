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
    await page.emulateMedia({ colorScheme: "dark" });
    await storeChoice(page, "light");
    await countTransitions(page);
    const expectBroken = await breakHydration(page);
    await page.goto("/portfolio");
    await hydrated(page);
    expectBroken();
    await expect(page.locator("html")).toHaveAttribute("data-v5d-theme", "light");
    expect(await background(page)).toBe(LIGHT);
    await page.waitForTimeout(600);
    expect(await transitions(page)).toBeLessThan(150);
  });
});

test.describe("changing the theme while the page is open", () => {
  // Eased element by element a change is 1,400 to 1,900 transitions; as one change it is a handful.
  const HANDFUL = 150;
  const switched = async (page: Page, colour: string, run: () => Promise<void>) => {
    const before = await transitions(page);
    await run();
    await expect.poll(() => background(page)).toBe(colour);
    await expect(page.locator("html")).not.toHaveClass(/theme-switching/);
    await page.waitForTimeout(500);
    expect((await transitions(page)) - before).toBeLessThan(HANDFUL);
  };
  const usePalette = async (page: Page) => {
    await page.keyboard.press("Control+k");
    await page.locator(".cmd-input").fill("theme");
    await page.keyboard.press("Enter");
  };

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await countTransitions(page);
    await page.goto("/portfolio");
    await hydrated(page);
    // The intro has transitions of its own.
    await page.waitForTimeout(1500);
  });

  test("the system going light and dark again is followed at once", async ({ page }) => {
    await switched(page, LIGHT, () => page.emulateMedia({ colorScheme: "light" }));
    await switched(page, DARK, () => page.emulateMedia({ colorScheme: "dark" }));
  });

  test("the palette switches it, and the choice outlives a system change and a reload", async ({ page }) => {
    // Only what the switch itself raises: a failed hydration has its own test above.
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await switched(page, LIGHT, () => usePalette(page));
    await switched(page, LIGHT, async () => {
      await page.emulateMedia({ colorScheme: "light" });
      await page.emulateMedia({ colorScheme: "dark" });
    });
    expect(errors).toEqual([]);

    await page.reload();
    await hydrated(page);
    await expect(page.locator("html")).toHaveAttribute("data-v5d-theme", "light");
    expect(await background(page)).toBe(LIGHT);
  });

  test("two switches in quick succession end where they started, still without easing", async ({ page }) => {
    await switched(page, DARK, async () => {
      await usePalette(page);
      await usePalette(page);
    });
    expect(await page.evaluate(() => localStorage.getItem("v5d-theme"))).toBe("dark");
  });
});
