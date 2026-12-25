import { expect, test, type Page } from "@playwright/test";
import { CARD as COPY } from "@/data/card";
import { SITE_HOST } from "@/lib/site";
import { expectAlive } from "./helpers/board";
import { turnButton } from "./helpers/card";
import { onDesktopOnly } from "./helpers/once";
import { CARD, PORTFOLIO } from "./helpers/pages";

/** The card unfolds into the portfolio: the name, the drawing and the strip go to their places on the next page. */
const PARTS = ["drawing", "family-name", "given-name", "picture", "strip"];
const toPortfolio = (page: Page) => page.getByRole("navigation", { name: COPY.pl.waysLabel }).getByRole("link", { name: COPY.pl.ways.portfolio.name });

/** Writes down which parts fly while one page changes into the next one, and which of them roll in over what was there. */
async function watchChanges(page: Page) {
  await page.addInitScript(() => {
    addEventListener("pagereveal", ({ viewTransition }) => {
      const tell = (flying: string[], rolling: string[]) => Object.assign(window, { change: { flying, rolling } });
      if (!viewTransition) return tell([], []);
      viewTransition.ready.then(() => {
        const moving = document.getAnimations().map(({ effect }) => (effect as KeyframeEffect).pseudoElement ?? "");
        const named = (kind: string) => [...new Set(moving.flatMap((name) => new RegExp(`^::view-transition-${kind}\\((?!root)(.+)\\)$`).exec(name)?.[1] ?? []))].sort();
        tell(named("group"), named("new"));
      });
    });
  });
  return async () => {
    await page.waitForFunction(() => "change" in window);
    return page.evaluate(() => (window as unknown as { change: { flying: string[]; rolling: string[] } }).change);
  };
}

test("from the card to the portfolio and back, and the date rests on today", async ({ page }) => {
  const change = await watchChanges(page);
  await page.goto(CARD.pl);
  await toPortfolio(page).click();
  await expect(page).toHaveURL(PORTFOLIO.pl);
  expect(await change()).toEqual({ flying: PARTS, rolling: ["picture", "strip"] });
  // Whoever comes from the card has seen an entrance already.
  await expectAlive(page);
  await expect(page.locator("html")).not.toHaveAttribute("data-entrance", /./);

  await page.getByRole("link", { name: SITE_HOST, exact: true }).click();
  await expect(page).toHaveURL(CARD.pl);
  expect(await change()).toEqual({ flying: PARTS, rolling: ["picture", "strip"] });
  await expect(page.locator("html")).not.toHaveClass(/unfolds/);
});

test("with its back up the card passes that side on: the name and the drawing roll in, for they were not to be seen", async ({ page }) => {
  const change = await watchChanges(page);
  await page.goto(CARD.pl);
  await turnButton(page).click();
  await expect(turnButton(page)).toHaveAttribute("aria-pressed", "true");
  await toPortfolio(page).click();
  await expect(page).toHaveURL(PORTFOLIO.pl);
  expect(await change()).toEqual({ flying: ["picture", "strip"], rolling: PARTS });
});

test("on the way to any other page nothing flies", async ({ page }) => {
  onDesktopOnly();
  const change = await watchChanges(page);
  await page.goto(CARD.pl);
  await expect(toPortfolio(page)).toBeVisible();
  await page.getByRole("banner").getByRole("link", { name: "CV", exact: true }).click();
  await expect(page).toHaveURL("/cv");
  expect((await change()).flying).toEqual([]);
});
