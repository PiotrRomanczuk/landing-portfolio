import { expect, test, type Page } from "@playwright/test";
import { UI } from "@/data/ui";
import { onDesktopOnly } from "./helpers/once";
import { PAGES, PORTFOLIO } from "./helpers/pages";

/** The first screen of the portfolio: who he is and how to reach him. Name, role, phone and e-mail are written out: they never change by accident. */
const WHATSAPP = /^https:\/\/wa\.me\/48513602768\?text=/;
const CV = { pl: "/Romanczuk_Piotr_CV_PL.pdf", en: "/Romanczuk_Piotr_CV.pdf" };

for (const [path, locale, role] of [[PORTFOLIO.pl, "pl", "Product Owner w Iliard"], [PORTFOLIO.en, "en", "Product Owner at Iliard"]] as const) {
  const ui = UI[locale];
  /** The buttons of the first screen; the same ones stand again at the end of the page. */
  const button = (page: Page, name: string) => page.getByRole("link", { name, exact: true }).first();
  const copyButtons = (page: Page) => page.getByRole("button").filter({ hasText: ui.copy });

  test(`${path} opens with his name and "${role}"`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page).toHaveTitle("Portfolio, Piotr Romańczuk");
    await expect(page.getByRole("heading", { level: 1, name: "Piotr Romańczuk", exact: true })).toBeInViewport({ ratio: 1 });
    await expect(page.getByText(role, { exact: true })).toBeInViewport({ ratio: 1 });
  });

  test(`${path} with a mouse: CV, WhatsApp and e-mail on the first screen, no phone buttons`, async ({ page }) => {
    await page.goto(path);
    await expect(button(page, ui.cv)).toBeInViewport({ ratio: 1 });
    await expect(button(page, ui.cv)).toHaveAttribute("href", CV[locale]);
    await expect(button(page, ui.whatsapp)).toBeInViewport({ ratio: 1 });
    await expect(button(page, ui.whatsapp)).toHaveAttribute("href", WHATSAPP);
    await expect(button(page, ui.email)).toBeInViewport({ ratio: 1 });
    await expect(button(page, ui.email)).toHaveAttribute("href", "mailto:p.romanczuk@gmail.com");
    await expect(page.getByRole("link", { name: ui.call })).toHaveCount(0);
    await expect(page.getByRole("link", { name: ui.save })).toHaveCount(0);
    await expect(copyButtons(page)).toHaveCount(2);
  });

  test.describe("a phone", () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

    test(`${path} on a phone: WhatsApp first, then a call and the contact to save`, async ({ page }) => {
      onDesktopOnly();
      await page.goto(path);
      const tops: number[] = [];
      for (const [name, href] of [[ui.whatsapp, WHATSAPP], [ui.call, "tel:+48513602768"], [ui.save, "/kontakt.vcf"], [ui.cv, CV[locale]]] as const) {
        await expect(button(page, name)).toBeInViewport({ ratio: 1 });
        await expect(button(page, name)).toHaveAttribute("href", href);
        tops.push((await button(page, name).boundingBox())!.y);
      }
      expect(tops[0], "WhatsApp stands above the call").toBeLessThan(tops[1]);
      expect([tops[1] <= tops[2], tops[2] < tops[3]], "a call and the contact stand above the CV").toEqual([true, true]);
      await expect(copyButtons(page)).toHaveCount(0);
    });
  });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 1940, height: 1255 }]) {
  test.describe(`in a window of ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    test("the first screen ends with the dates, exactly at the bottom of the window", async ({ page }) => {
      onDesktopOnly();
      for (const path of [PORTFOLIO.pl, PORTFOLIO.en]) {
        await page.goto(path);
        const bottom = await page.locator(".axis").evaluate((axis) => Math.round(axis.getBoundingClientRect().bottom));
        expect(bottom, path).toBe(viewport.height);
      }
    });
  });
}

for (const { pl, en } of PAGES) {
  test(`the language switch keeps you on the same page: ${pl} and ${en}`, async ({ page }) => {
    await page.goto(pl);
    for (const [from, to, address] of [["pl", "en", en], ["en", "pl", pl]] as const) {
      await page.getByRole("link", { name: UI[from].switchTo.label, exact: true }).click();
      await expect(page).toHaveURL(address);
      await expect(page.locator("html")).toHaveAttribute("lang", to);
    }
  });
}
