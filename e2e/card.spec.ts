import QRCode from "qrcode";
import { expect, test, type Page } from "@playwright/test";
import { CARD as COPY } from "@/data/card";
import CODES from "@/data/card-qr.json";
import { WA_TEXT } from "@/data/contact";
import { LOCALES } from "@/data/locale";
import { SHEET } from "@/data/sheet";
import { turnButton } from "./helpers/card";
import { onDesktopOnly } from "./helpers/once";
import { CARD, PORTFOLIO, SITE } from "./helpers/pages";

/** What opens the site: his card, every way to reach him under it, and further cards for those who came for something else. */
const ask = (text: string) => `https://wa.me/48513602768?text=${encodeURIComponent(text)}`;
const strip = (page: Page) => page.locator(".ways");

for (const locale of LOCALES) {
  const path = CARD[locale];
  const { place, waysLabel, ways } = COPY[locale];

  test(`${path} opens with his card, and the strip below it leads to him and to the portfolio`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle("Piotr Romańczuk, Product Owner");
    await expect(page.getByRole("heading", { level: 1, name: "Piotr Romańczuk", exact: true })).toBeInViewport({ ratio: 1 });
    for (const text of ["Product Owner", place]) await expect(page.locator(".recto").getByText(text, { exact: true })).toBeInViewport({ ratio: 1 });
    const links = page.getByRole("navigation", { name: waysLabel });
    for (const [{ name }, href] of [
      [ways.whatsapp, ask(WA_TEXT.general[locale])],
      [ways.call, "tel:+48513602768"],
      [ways.email, "mailto:p.romanczuk@gmail.com"],
      [ways.save, "/kontakt.vcf"],
      [ways.portfolio, PORTFOLIO[locale]],
    ] as const) {
      await expect(links.getByRole("link", { name })).toBeInViewport({ ratio: 1 });
      await expect(links.getByRole("link", { name })).toHaveAttribute("href", href);
    }
  });

  test(`the sheet on ${path} has a card for every visitor`, async ({ page }) => {
    onDesktopOnly();
    await page.goto(path);
    const sheet = page.getByRole("region", { name: SHEET[locale].title });
    const links = await sheet.getByRole("heading", { level: 3 }).getByRole("link").evaluateAll((all) => all.map((link) => `${link.textContent}: ${link.getAttribute("href")}`));
    const [english, guitar] = locale === "pl" ? ["Angielski", "Gitara"] : ["English", "Guitar"];
    expect(links).toEqual([
      `Portfolio: ${PORTFOLIO[locale]}`,
      `CV: ${locale === "pl" ? "/cv" : "/en/cv"}`,
      "Vector Digital: https://vectordigital.pl",
      "Strummy: https://strummy.online",
      `${english}: https://angielskizpiotrem.online`,
      `${guitar}: https://gitarawarszawa.pl`,
    ]);
    const questions = await sheet.getByRole("link", { name: /WhatsApp/ }).evaluateAll((all) => all.map((link) => link.getAttribute("href")));
    expect(questions).toEqual([WA_TEXT.audit, WA_TEXT.english, WA_TEXT.guitar].map((text) => ask(text[locale])));
  });

  test(`the QR code on the back of the card opens ${path}`, () => {
    onDesktopOnly();
    const address = SITE + (path === "/" ? "" : path);
    const { modules } = QRCode.create(address, { errorCorrectionLevel: "M" });
    // Every dark run of the drawing ("M4 0h3v1H4z": three squares from column 4 of row 0) put back on its squares.
    const drawn = new Set<string>();
    for (const [, column, row, length] of CODES[locale].path.matchAll(/M(\d+) (\d+)h(\d+)v1H\1z/g)) {
      for (let square = 0; square < Number(length); square++) drawn.add(`${row}:${Number(column) + square}`);
    }
    const meant = [...modules.data].flatMap((isDark, at) => (isDark ? [`${Math.floor(at / modules.size)}:${at % modules.size}`] : []));
    expect([...drawn].sort()).toEqual(meant.sort());
    expect(CODES[locale]).toMatchObject({ address, size: modules.size });
  });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 1940, height: 1255 }, { width: 390, height: 664 }, { width: 768, height: 1024 }]) {
  test.describe(`in a window of ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    test("the card and its strip fill the first screen exactly", async ({ page }) => {
      onDesktopOnly();
      for (const path of Object.values(CARD)) {
        await page.goto(path);
        const bottom = await strip(page).evaluate((ways) => Math.round(ways.getBoundingClientRect().bottom));
        expect(bottom, path).toBe(viewport.height);
      }
    });
  });
}

test("the strip holds its words in a window of any width", async ({ page }) => {
  onDesktopOnly();
  for (const path of Object.values(CARD)) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const width of [320, 390, 620, 621, 768, 861, 931, 1024, 1120, 1121, 1280, 1440, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      const outside = await strip(page).evaluate((ways) =>
        [...ways.querySelectorAll<HTMLElement>("b, span")].flatMap((words) => {
          const text = document.createRange();
          text.selectNodeContents(words);
          return words.offsetParent && text.getBoundingClientRect().right > words.parentElement!.getBoundingClientRect().right ? [words.textContent] : [];
        }),
      );
      expect(outside, `${path}, ${width} px`).toEqual([]);
    }
  }
});

test("on the cards of the sheet no address runs into the question on WhatsApp", async ({ page }) => {
  onDesktopOnly();
  await page.goto(CARD.pl);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  for (const width of [320, 390, 620, 621, 667, 768, 1080, 1081, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const touching = await page.locator(".card-sheet .ends:has(a)").evaluateAll((rows) =>
      rows.flatMap((row) => {
        const [address, question] = [...row.children].map((part) => {
          const words = document.createRange();
          words.selectNodeContents(part);
          return words.getBoundingClientRect();
        });
        return address.right + 8 > question.left && address.bottom > question.top ? [row.textContent] : [];
      }),
    );
    expect(touching, `${width} px`).toEqual([]);
  }
});

test("the keyboard walks to the end of the strip without scrolling the card away", async ({ page }) => {
  await page.goto(CARD.pl);
  const links = strip(page).getByRole("link");
  await links.first().focus();
  for (let press = 0; press < 5; press++) await page.keyboard.press("Tab");
  await expect(links.last()).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(turnButton(page)).toBeInViewport({ ratio: 1 });
});
