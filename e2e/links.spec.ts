import { expect, test } from "@playwright/test";
import { WA_TEXT } from "@/data/contact";
import { OTHERS } from "@/data/others";
import { onDesktopOnly } from "./helpers/once";
import { ALL_PAGES, LOST, PORTFOLIO } from "./helpers/pages";

/** No link leads nowhere, and links out of the site go to the owner's own addresses. */
test.beforeEach(onDesktopOnly);

const OUTSIDE = [
  "https://romanczuk.online",
  "https://romanczuk.online/en",
  "https://strummy.online",
  "https://github.com/PiotrRomanczuk",
  "https://github.com/PiotrRomanczuk/strummy",
  "https://vectordigital.pl",
  "https://angielskizpiotrem.online",
  "https://gitarawarszawa.pl",
  "https://wa.me/48513602768",
  "mailto:p.romanczuk@gmail.com",
  "tel:+48513602768",
];

test("every link on every page leads somewhere", async ({ page, request }) => {
  const targets = new Map<string, string>();
  for (const path of [...ALL_PAGES.map(({ path }) => path), LOST]) {
    await page.goto(path);
    const links = await page.locator("a").evaluateAll((all) => all.map((a) => ({ written: a.getAttribute("href") ?? "", full: (a as HTMLAnchorElement).href })));
    expect(links.length, path).toBeGreaterThan(1);
    for (const { written, full } of links) targets.set(/^(\w+:)/.test(written) ? written.split("?")[0].replace(/\/$/, "") : full, path);
  }
  const origin = new URL(page.url()).origin;
  for (const [target, from] of targets) {
    if (!target.startsWith(origin)) {
      expect.soft(OUTSIDE, `${from} links to ${target}`).toContain(target);
      continue;
    }
    const { pathname, hash } = new URL(target);
    const answer = await request.get(pathname);
    // The link home on the page of a wrong address starts from that address, so only the page itself may be missing.
    expect.soft(answer.status(), `${from} links to ${target}`).toBe(pathname === LOST ? 404 : 200);
    // With the space before it: the cards of the board carry a data-id="strummy".
    if (hash) expect.soft((await answer.text()).includes(` id="${hash.slice(1)}"`), `${from} links to ${target}`).toBe(true);
  }
  expect(targets.size).toBeGreaterThan(20);
});

for (const [path, locale] of [[PORTFOLIO.pl, "pl"], [PORTFOLIO.en, "en"]] as const) {
  test(`firms and students find their own sites and a message ready to send (${locale})`, async ({ page }) => {
    await page.goto(path);
    const others = page.getByRole("complementary", { name: OTHERS[locale].label });
    for (const site of ["vectordigital.pl", "angielskizpiotrem.online", "gitarawarszawa.pl"]) {
      await expect(others.getByRole("link", { name: site })).toHaveAttribute("href", `https://${site}`);
    }
    const messages = await others.locator('a[href^="https://wa.me/48513602768?"]').evaluateAll((links) => links.map((link) => new URL((link as HTMLAnchorElement).href).searchParams.get("text")));
    expect(messages).toEqual([WA_TEXT.audit, WA_TEXT.english, WA_TEXT.guitar].map((text) => text[locale]));
    // They leave this page open behind them.
    for (const link of await others.getByRole("link").all()) await expect(link).toHaveAttribute("target", "_blank");
  });
}
