import { expect, test } from "@playwright/test";
import { STRUMMY, STRUMMY_PARTS } from "@/data/strummy";
import { onDesktopOnly } from "./helpers/once";
import { PORTFOLIO } from "./helpers/pages";
import { button, expectPart, openStrummy, part, press, section } from "./helpers/strummy";

/** The owner's product, part by part: a list, and the real screen of the chosen part. */
for (const locale of ["pl", "en"] as const) {
  test(`every part shows its own screen and caption, or says why there is none yet (${locale})`, async ({ page }) => {
    if (locale === "en") onDesktopOnly();
    // Without the movement there is nothing to wait for: the eight parts take a second instead of half a minute.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openStrummy(page, locale);
    for (const one of STRUMMY_PARTS) {
      await press(page, one, locale);
      await expectPart(page, one, locale);
      await expect(button(page, one, locale)).toContainText(STRUMMY[locale].statuses[one.status]);
    }
  });
}

test("only what is built has a screen", () => {
  expect(STRUMMY_PARTS.filter(({ screen }) => !screen).map(({ id, status }) => [id, status])).toEqual([["lesson", "building"], ["billing", "waiting"]]);
});

test("the first part opens by itself when the visitor gets there", async ({ page }) => {
  await openStrummy(page);
  await expectPart(page, STRUMMY_PARTS[0]);
});

test("it works with the keyboard", async ({ page }) => {
  onDesktopOnly();
  await openStrummy(page);
  await button(page, part("songs")).focus();
  await page.keyboard.press("Tab");
  await expect(button(page, part("assignments"))).toBeFocused();
  await page.keyboard.press("Enter");
  await expectPart(page, part("assignments"));
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expectPart(page, part("theory"));
});

test("the links lead to the app and to its code", async ({ page }) => {
  await page.goto(PORTFOLIO.pl);
  await expect(section(page).getByRole("link", { name: "strummy.online" })).toHaveAttribute("href", "https://strummy.online");
  await expect(section(page).getByRole("link", { name: STRUMMY.pl.repo })).toHaveAttribute("href", "https://github.com/PiotrRomanczuk/strummy");
});
