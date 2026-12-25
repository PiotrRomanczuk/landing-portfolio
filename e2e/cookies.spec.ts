import { expect, test, type Page } from "@playwright/test";
import { COOKIES } from "@/data/cookies";
import { UI } from "@/data/ui";
import { expectAlive } from "./helpers/board";
import { onDesktopOnly } from "./helpers/once";
import { PORTFOLIO } from "./helpers/pages";

/**
 * Visits are counted only after a yes. The question exists only on a build with NEXT_PUBLIC_GA_ID, so in CI (without it) the
 * first test runs and the others are skipped. Which build it is, is read from the scripts, not from what the page shows.
 */
const { label, accept, decline } = COOKIES.pl;
const question = (page: Page) => page.getByRole("region", { name: label });
/** The same question, opened once more in the footer. */
const again = (page: Page) => page.getByRole("contentinfo").getByRole("group", { name: label });
const settings = (page: Page) => page.getByRole("contentinfo").getByRole("button", { name: UI.pl.footer.cookies });

/** Opens the page with Google played by the test; returns every address of Google the page has asked for since. */
async function openWatched(page: Page) {
  const asked: string[] = [];
  await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => {
    asked.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  await page.goto(PORTFOLIO.pl);
  await expectAlive(page);
  return asked;
}

async function countingId(page: Page) {
  const sources = await page.locator("script[src*='/_next/']").evaluateAll((scripts) => scripts.map((script) => (script as HTMLScriptElement).src));
  const scripts = await Promise.all(sources.map(async (source) => (await page.request.get(source)).text()));
  expect(scripts.length).toBeGreaterThan(3);
  return scripts.join("\n").match(/["'`]G-[A-Z0-9]{4,}["'`]/)?.[0].slice(1, -1);
}

test.beforeEach(onDesktopOnly);

test("without counting there is no question, no request to Google and no cookie", async ({ page, context }) => {
  const asked = await openWatched(page);
  test.skip(Boolean(await countingId(page)), "this build counts visits");
  await expect(question(page)).toHaveCount(0);
  await expect(settings(page)).toHaveCount(0);
  expect(asked).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test("nothing is counted before a yes, nor after a no, and the answer is remembered", async ({ page, context }) => {
  const asked = await openWatched(page);
  test.skip(!(await countingId(page)), "this build does not count visits");
  await question(page).getByRole("button", { name: decline }).click();
  await expect(question(page)).toHaveCount(0);
  await page.reload();
  await expectAlive(page);
  await expect(settings(page)).toBeVisible();
  await expect(question(page)).toHaveCount(0);
  expect(asked).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test("visits are counted after a yes, until it is taken back in the footer", async ({ page, context }) => {
  const asked = await openWatched(page);
  const id = await countingId(page);
  test.skip(!id, "this build does not count visits");
  await question(page).getByRole("button", { name: accept }).click();
  await expect(question(page)).toHaveCount(0);
  await expect.poll(() => asked).toEqual([`https://www.googletagmanager.com/gtag/js?id=${id}`]);
  // Google itself is not here to leave its cookie.
  await context.addCookies([{ name: "_ga", value: "GA1.1.1.1", url: page.url() }]);

  await settings(page).click();
  await again(page).getByRole("button", { name: decline }).click();
  await expect(again(page)).toHaveCount(0);
  await expect(settings(page)).toBeFocused();
  expect(await context.cookies(), "its cookie goes with the yes").toEqual([]);
  await page.reload();
  await expectAlive(page);
  await expect(settings(page)).toBeVisible();
  expect(asked, "nothing more after the no").toHaveLength(1);
});
