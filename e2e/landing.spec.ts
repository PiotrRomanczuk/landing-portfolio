import { expect, test, type Page } from "@playwright/test";
import { IMS } from "@/data/ims";
import { ANCHORS } from "@/data/locale";
import { UI } from "@/data/ui";
import { expectAlive } from "./helpers/board";
import { onDesktopOnly } from "./helpers/once";
import { CARD, PORTFOLIO } from "./helpers/pages";

/** Links to a part of a page: the visitor comes exactly there, and stays where they have gone since. */

/** The section stands at the top of the window, or as near to it as the end of the page allows. */
const expectSection = (page: Page, id: string) =>
  expect
    .poll(() =>
      page.evaluate((id) => {
        const left = document.documentElement.scrollHeight - innerHeight - scrollY;
        return Math.abs(Math.round(Math.min(document.getElementById(id)!.getBoundingClientRect().top, left)));
      }, id),
    )
    .toBe(0);

test("a link from another page lands on the section", async ({ page }) => {
  for (const [from, name, locale, section] of [
    ["/ims", IMS.pl.log, "pl", "decisions"],
    ["/en/ims", IMS.en.talk, "en", "contact"],
  ] as const) {
    await page.goto(from);
    await page.getByRole("link", { name }).click();
    await expect(page).toHaveURL(`${PORTFOLIO[locale]}#${ANCHORS[section][locale]}`);
    // Only now: the board above the section grows when its scripts come.
    await expectAlive(page, locale);
    await expectSection(page, ANCHORS[section][locale]);
  }
});

test("the contact of the other pages is the one of the card", async ({ page }) => {
  onDesktopOnly();
  for (const [from, locale] of [["/cv", "pl"], ["/en/ims", "en"]] as const) {
    const { mainNav, nav } = UI[locale];
    await page.goto(from);
    await page.getByRole("navigation", { name: mainNav }).getByRole("link", { name: nav.contact, exact: true }).click();
    await expect(page).toHaveURL(`${CARD[locale]}#${ANCHORS.contact[locale]}`);
    await expectSection(page, ANCHORS.contact[locale]);
  }
});

test("the menu leads to the sections of the portfolio", async ({ page }) => {
  onDesktopOnly();
  await page.goto(PORTFOLIO.pl);
  await expectAlive(page);
  const { nav, mainNav } = UI.pl;
  for (const [name, section] of [[nav.board, "board"], ["Strummy", "strummy"], [nav.decisions, "decisions"], [nav.contact, "contact"]] as const) {
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.getByRole("navigation", { name: mainNav }).getByRole("link", { name, exact: true }).click();
    await expectSection(page, ANCHORS[section].pl);
  }
});

test("whoever scrolls on before the page has come to life is not thrown back", async ({ page }) => {
  onDesktopOnly();
  // The scripts come late, as on a slow connection.
  await page.route("**/*.js", async (route) => {
    await new Promise((later) => setTimeout(later, 1500));
    await route.continue();
  });
  await page.goto(`${PORTFOLIO.pl}#${ANCHORS.decisions.pl}`, { waitUntil: "commit" });
  const top = () => page.evaluate((id) => Math.round(document.getElementById(id)?.getBoundingClientRect().top ?? 9999), ANCHORS.decisions.pl);
  await expect.poll(top).toBe(0);
  await page.evaluate(() => scrollBy({ top: 240, behavior: "instant" }));
  await expectAlive(page);
  await page.waitForTimeout(300);
  expect(Math.abs((await top()) + 240)).toBeLessThan(3);
});

test("a stray percent sign in the address leaves the page whole", async ({ page }) => {
  onDesktopOnly();
  const errors: string[] = [];
  page.on("pageerror", ({ message }) => errors.push(message));
  for (const address of [`${CARD.pl}#100%`, `${PORTFOLIO.pl}#%E0%A4%A`, `${PORTFOLIO.en}#board%`]) {
    await page.goto(address);
    await page.waitForLoadState("load");
    await expect(page.getByRole("heading", { level: 1, name: "Piotr Romańczuk" })).toBeVisible();
  }
  expect(errors).toEqual([]);
});
