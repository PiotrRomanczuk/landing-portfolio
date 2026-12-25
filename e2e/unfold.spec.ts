import { expect, test, type Page } from "@playwright/test";
import { CARD as COPY } from "@/data/card";
import { SITE_HOST } from "@/lib/site";
import { expectAlive } from "./helpers/board";
import { onDesktopOnly } from "./helpers/once";
import { CARD, PORTFOLIO } from "./helpers/pages";

/** The card unfolds into the portfolio: the name, the drawing and the strip go to their places on the next page. */
const PARTS = ["drawing", "family-name", "given-name", "picture", "strip"];

/** Writes down which parts fly while one page changes into the next one. */
async function watchChanges(page: Page) {
  await page.addInitScript(() => {
    addEventListener("pagereveal", ({ viewTransition }) => {
      const tell = (parts: string[] | null) => Object.assign(window, { parts });
      if (!viewTransition) return tell(null);
      viewTransition.ready.then(() => {
        const moving = document.getAnimations().map(({ effect }) => (effect as KeyframeEffect).pseudoElement ?? "");
        tell([...new Set(moving.flatMap((name) => /^::view-transition-group\((?!root)(.+)\)$/.exec(name)?.[1] ?? []))].sort());
      });
    });
  });
  return async () => {
    await page.waitForFunction(() => "parts" in window);
    return page.evaluate(() => (window as unknown as { parts: string[] | null }).parts);
  };
}

test("from the card to the portfolio and back, and the date rests on today", async ({ page }) => {
  const parts = await watchChanges(page);
  await page.goto(CARD.pl);
  await page.getByRole("navigation", { name: COPY.pl.waysLabel }).getByRole("link", { name: COPY.pl.ways.portfolio.name }).click();
  await expect(page).toHaveURL(PORTFOLIO.pl);
  expect(await parts()).toEqual(PARTS);
  // Whoever comes from the card has seen an entrance already.
  await expectAlive(page);
  await expect(page.locator("html")).not.toHaveAttribute("data-entrance", /./);

  await page.getByRole("link", { name: SITE_HOST, exact: true }).click();
  await expect(page).toHaveURL(CARD.pl);
  expect(await parts()).toEqual(PARTS);
  await expect(page.locator("html")).not.toHaveClass(/unfolds/);
});

test("on the way to any other page nothing flies", async ({ page }) => {
  onDesktopOnly();
  const parts = await watchChanges(page);
  await page.goto(CARD.pl);
  await page.getByRole("navigation", { name: COPY.pl.waysLabel }).isVisible();
  await page.getByRole("banner").getByRole("link", { name: "CV", exact: true }).click();
  await expect(page).toHaveURL("/cv");
  expect(await parts()).toEqual([]);
});
