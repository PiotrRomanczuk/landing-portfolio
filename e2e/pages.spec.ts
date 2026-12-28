import { expect, test } from "@playwright/test";
import { UI } from "@/data/ui";
import { onDesktopOnly } from "./helpers/once";
import { ALL_PAGES, LOST, PORTFOLIO, SITE } from "./helpers/pages";

/** Every address people may have: the pages, the way back from a wrong one, and where the old ones lead. */
test("every page answers in its own language, with its title, his name and one main heading", async ({ page }) => {
  onDesktopOnly();
  for (const { path, locale, title } of ALL_PAGES) {
    expect((await page.goto(path))!.status(), path).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    expect(await page.title()).toContain(title);
    expect(await page.title()).toContain("Piotr Romańczuk");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: UI[locale].mainNav })).toBeVisible();
  }
});

test("from a wrong address there is a way back in both languages", async ({ page, request }) => {
  for (const path of [LOST, "/en/nope", "/portfolio/nope"]) expect((await request.get(path)).status(), path).toBe(404);
  for (const home of ["/", "/en"]) {
    await page.goto(LOST);
    const back = page.locator(`a[href="${home}"]`);
    await expect(back).toBeInViewport({ ratio: 1 });
    await back.click();
    await expect(page).toHaveURL(home);
    await expect(page.getByRole("heading", { level: 1, name: "Piotr Romańczuk" })).toBeVisible();
  }
});

for (const [target, sources] of [
  ["/en/cv", ["/cv/frontend", "/cv/fullstack"]],
  ["/portfolio", ["/ims"]],
  ["/en/portfolio", ["/en/ims"]],
  ["/", ["/blog", "/blog/any-old-post", "/blog/tag/react", "/blog/rss.xml"]],
] as const) {
  test(`old addresses lead to ${target}: ${sources.join(", ")}`, async ({ request }) => {
    onDesktopOnly();
    for (const source of sources) {
      const answer = await request.get(source, { maxRedirects: 0 });
      expect([307, 308], source).toContain(answer.status());
      expect(answer.headers().location, source).toBe(target);
    }
  });
}

test("www and the old address on vercel.app lead to the site, the Studio stays where it was", async ({ request }) => {
  onDesktopOnly();
  const ask = async (host: string, path: string) => {
    const answer = await request.get(path, { headers: { Host: host }, maxRedirects: 0 });
    return `${answer.status()} ${answer.headers().location ?? ""}`.trim();
  };
  expect(await ask("www.romanczuk.online", "/cv")).toBe(`308 ${SITE}/cv`);
  expect(await ask("romanczuk.vercel.app", "/en/cv")).toBe(`308 ${SITE}/en/cv`);
  expect(await ask("romanczuk.vercel.app", "/studio")).toBe("200");
});

test("the Studio still answers, and search engines are asked to leave it out", async ({ request }) => {
  onDesktopOnly();
  for (const path of ["/studio", "/studio/structure"]) {
    const studio = await request.get(path);
    expect(studio.status(), path).toBe(200);
    expect(await studio.text()).toMatch(/<title>Romanczuk · Writing Desk<\/title>[^]*<meta name="robots" content="noindex/);
  }
});

test("a click while the next page is still sliding in is not lost", async ({ page }) => {
  onDesktopOnly();
  // Here one page changes into another for five seconds instead of a blink, so the click comes in the middle.
  await page.addInitScript(() => {
    const slow = new CSSStyleSheet();
    slow.replaceSync("::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: 5s !important; }");
    document.adoptedStyleSheets = [slow];
    addEventListener("pagereveal", ({ viewTransition }) => Object.assign(window, { isSliding: Boolean(viewTransition) }));
  });
  const inMenu = (name: string) => page.getByRole("navigation", { name: UI.pl.mainNav }).getByRole("link", { name, exact: true });
  await page.goto(PORTFOLIO.pl);
  await inMenu("CV").click();
  await page.waitForURL("/cv");
  await page.waitForFunction(() => (window as unknown as { isSliding: boolean }).isSliding);
  const { x, y, width, height } = (await inMenu("Portfolio").boundingBox())!;
  await page.mouse.click(x + width / 2, y + height / 2);
  await expect(page).toHaveURL(PORTFOLIO.pl);
});

test("a double click on the language switch does not switch back", async ({ page }) => {
  onDesktopOnly();
  for (const pause of [90, 180, 270]) {
    await page.goto("/cv");
    const { x, y, width, height } = (await page.getByRole("link", { name: UI.pl.switchTo.label, exact: true }).boundingBox())!;
    const [left, top] = [x + width / 2, y + height / 2];
    await page.mouse.click(left, top);
    // The second half comes while the English page slides in, right over the link that leads back.
    await page.waitForTimeout(pause);
    await page.mouse.down({ clickCount: 2 });
    await page.mouse.up({ clickCount: 2 });
    await page.waitForTimeout(700);
    await expect(page, `${pause} ms between the clicks`).toHaveURL("/en/cv");
  }
});

test("with the keyboard the first link skips the menu", async ({ page }) => {
  onDesktopOnly();
  await page.goto(PORTFOLIO.pl);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: UI.pl.skip })).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest("main")))).toBe(true);
});
