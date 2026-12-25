import { expect, test, type Page } from "@playwright/test";
import { IMS } from "@/data/ims";
import { ANCHORS } from "@/data/locale";
import { UI } from "@/data/ui";
import { expectAlive } from "./helpers/board";
import { onDesktopOnly } from "./helpers/once";
import { ALL_PAGES, HOME, LOST, SITE } from "./helpers/pages";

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
  for (const path of [LOST, "/en/nope", "/ims/nope"]) expect((await request.get(path)).status(), path).toBe(404);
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
  ["/en", ["/portfolio"]],
  ["/en/cv", ["/cv/frontend", "/cv/fullstack"]],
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
  expect(await ask("www.romanczuk.online", "/ims")).toBe(`308 ${SITE}/ims`);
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
    await expect(page).toHaveURL(new RegExp(`#${ANCHORS[section][locale]}$`));
    // Only now: the board above the section grows when its scripts come.
    await expectAlive(page, locale);
    await expectSection(page, ANCHORS[section][locale]);
  }
});

test("the menu leads to the sections of the home page", async ({ page }) => {
  onDesktopOnly();
  await page.goto(HOME.pl);
  await expectAlive(page);
  const { nav, mainNav } = UI.pl;
  for (const [name, section] of [[nav.board, "board"], ["Strummy", "strummy"], [nav.decisions, "decisions"], [nav.contact, "contact"]] as const) {
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.getByRole("navigation", { name: mainNav }).getByRole("link", { name, exact: true }).click();
    await expectSection(page, ANCHORS[section].pl);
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
  await page.goto(HOME.pl);
  await inMenu("IMS").click();
  await page.waitForURL("/ims");
  await page.waitForFunction(() => (window as unknown as { isSliding: boolean }).isSliding);
  const { x, y, width, height } = (await inMenu("CV").boundingBox())!;
  await page.mouse.click(x + width / 2, y + height / 2);
  await expect(page).toHaveURL("/cv");
});

test("with the keyboard the first link skips the menu", async ({ page }) => {
  onDesktopOnly();
  await page.goto(HOME.pl);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: UI.pl.skip })).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest("main")))).toBe(true);
});
