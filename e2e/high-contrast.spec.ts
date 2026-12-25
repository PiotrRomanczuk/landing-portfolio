import { expect, test, type Page } from "@playwright/test";
import { onDesktopOnly } from "./helpers/once";
import { CARD, PORTFOLIO } from "./helpers/pages";

/** With a theme of high contrast the visitor's own colours replace those of the site. What is drawn must not vanish then. */
test.beforeEach(async ({ page }) => {
  onDesktopOnly();
  await page.emulateMedia({ forcedColors: "active", colorScheme: "dark" });
});

/** The style of the first such element, as the browser works it out. */
const styleOf = (page: Page, selector: string, property: string) =>
  page.locator(selector).first().evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

test("the strings and the lines through dropped decisions are there", async ({ page }) => {
  await page.goto(PORTFOLIO.pl);
  expect(await styleOf(page, ".strings path", "stroke")).toBe(await styleOf(page, ".talk .who", "color"));
  for (const dropped of await page.locator("del").all()) {
    expect(await dropped.evaluate((del) => getComputedStyle(del).textDecorationLine), (await dropped.textContent())!).toBe("line-through");
  }
});

test("the cards have edges, and the QR code stays dark on light", async ({ page }) => {
  await page.goto(CARD.pl);
  expect(await styleOf(page, ".recto", "outline-style")).toBe("solid");
  expect(await styleOf(page, ".card-sheet li", "border-top-style")).toBe("solid");
  const [ground, code] = [await styleOf(page, ".code", "background-color"), await styleOf(page, ".code path", "fill")].map((colour) => {
    const [red, green, blue] = colour.match(/[\d.]+/g)!.map(Number);
    return red * 0.3 + green * 0.6 + blue * 0.1;
  });
  expect(ground - code).toBeGreaterThan(150);
});
