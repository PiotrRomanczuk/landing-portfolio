import { expect, test, type Page } from "@playwright/test";

const LIGHT = "rgb(246, 245, 241)";
const DARK = "rgb(10, 11, 14)";
const background = (page: Page) =>
  page.locator(".v5d-root").evaluate((el) => getComputedStyle(el).backgroundColor);
/** The live clock is filled in by an effect, so its text means React and the motion layer have started. */
const hydrated = (page: Page) => expect(page.getByText(/^\d{2}:\d{2} cet$/).first()).toBeAttached();

test.describe("portfolio theme before the first paint", () => {
  // With every script file blocked React never hydrates: what is on screen is what the first paint shows.
  const withoutScripts = (page: Page) => page.route(/\/_next\/static\/chunks\/[^?#]+\.js(\?|$)/, (route) => route.abort());

  test("a light system gets the light theme straight from the HTML", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await withoutScripts(page);
    await page.goto("/portfolio");
    await expect(page.locator("html")).toHaveAttribute("data-v5d-theme", "light");
    expect(await background(page)).toBe(LIGHT);
  });

  test("a dark system gets the dark theme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await withoutScripts(page);
    await page.goto("/portfolio");
    expect(await background(page)).toBe(DARK);
  });

  test("a stored choice wins over the system", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.addInitScript(() => localStorage.setItem("v5d-theme", "dark"));
    await withoutScripts(page);
    await page.goto("/portfolio");
    expect(await background(page)).toBe(DARK);
  });
});

test("the theme survives a failed hydration", async ({ page }) => {
  // When hydration fails React renders the document again and strips <html> of every attribute it
  // did not write, the head script's included. The page must put the theme back before it paints.
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ colorScheme: "light" });
  await page.route("**/portfolio", async (route) => {
    const response = await route.fetch();
    // One changed character in server-rendered text is enough for React to give up on hydrating.
    const html = (await response.text()).replace(/(class="fluency-axis-label">)([^<]+)/, "$1$2!");
    await route.fulfill({ response, body: html });
  });
  await page.goto("/portfolio");
  await hydrated(page);
  expect(errors.join(" "), "this test has to break hydration for real").toMatch(/#418|hydrat/i);
  await expect(page.locator("html")).toHaveAttribute("data-v5d-theme", "light");
  expect(await background(page)).toBe(LIGHT);
});

test("starting in the light theme does not ease every element into it", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    const state = window as unknown as { transitions: number };
    state.transitions = 0;
    document.addEventListener("transitionrun", () => state.transitions++, true);
  });
  await page.goto("/portfolio");
  await hydrated(page);
  await page.waitForTimeout(1500);
  // About 1,500 to 1,900 when the theme flipped after hydration; a dozen or two belong to the intro.
  expect(await page.evaluate(() => (window as unknown as { transitions: number }).transitions)).toBeLessThan(150);
  expect(await background(page)).toBe(LIGHT);
});

test("nothing without a box is animated at start-up", async ({ page }) => {
  // GSAP moves a display:none target under <html> to measure it; in Safari each move costs about 20 ms.
  await page.addInitScript(() => {
    const state = window as unknown as { moves: number };
    state.moves = 0;
    const append = Element.prototype.appendChild;
    Element.prototype.appendChild = function <T extends Node>(this: Element, node: T): T {
      if (this === document.documentElement) state.moves++;
      return append.call(this, node) as T;
    };
  });
  await page.goto("/portfolio");
  await hydrated(page);
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => (window as unknown as { moves: number }).moves)).toBe(0);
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
