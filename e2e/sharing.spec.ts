import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { onDesktopOnly } from "./helpers/once";
import { ALL_PAGES, CARD, LOST, PAGES, PORTFOLIO, SITE } from "./helpers/pages";

/** The site seen from outside: in a shared link, in a search engine, on the home screen of a phone. */
test.beforeEach(onDesktopOnly);

const onSite = (path: string) => SITE + (path === "/" ? "" : path);
const meta = (page: Page, name: string) => page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute("content");

/** The file has to be there, and be the picture it says it is. Returns its width and height. */
async function sizeOfPng(request: APIRequestContext, path: string) {
  const answer = await request.get(path);
  expect(answer.status(), path).toBe(200);
  expect(answer.headers()["content-type"], path).toContain("image/png");
  const file = await answer.body();
  expect(file.toString("latin1", 1, 4), path).toBe("PNG");
  return [file.readUInt32BE(16), file.readUInt32BE(20)];
}

test("a shared link shows a title, a sentence and a picture, all with full addresses", async ({ page, request }) => {
  for (const { path, locale, title } of ALL_PAGES) {
    await page.goto(path);
    expect(await meta(page, "og:url"), path).toBe(onSite(path));
    expect(await meta(page, "og:title"), path).toContain(title);
    expect((await meta(page, "og:description"))!.length, path).toBeGreaterThan(60);
    expect(await meta(page, "twitter:card"), path).toBe("summary_large_image");
    for (const name of ["og:image", "twitter:image"]) {
      const picture = (await meta(page, name))!;
      expect(picture, path).toBe(`${SITE}/og/${locale}`);
      expect(await sizeOfPng(request, new URL(picture).pathname)).toEqual([1200, 630]);
    }
  }
});

test("search engines find both languages of every page", async ({ page, request }) => {
  for (const { pl, en } of PAGES) {
    for (const path of [pl, en]) {
      await page.goto(path);
      await expect(page.locator("link[rel=canonical]"), path).toHaveAttribute("href", onSite(path));
      for (const [language, address] of [["pl", pl], ["en", en], ["x-default", pl]]) {
        await expect(page.locator(`link[rel=alternate][hreflang="${language}"]`), path).toHaveAttribute("href", onSite(address));
      }
      await expect(page.locator("meta[name=robots][content*=noindex]"), path).toHaveCount(0);
    }
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, address]) => address);
  expect(listed.sort()).toEqual(ALL_PAGES.map(({ path }) => onSite(path)).sort());
  for (const { pl, en } of PAGES) {
    expect(sitemap.split(`hreflang="en" href="${onSite(en)}"`)).toHaveLength(3);
    expect(sitemap.split(`hreflang="pl" href="${onSite(pl)}"`)).toHaveLength(3);
  }
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  expect(robots).not.toMatch(/^Disallow: \/\s*$/m);
});

test("a wrong address stays out of search engines", async ({ page }) => {
  await page.goto(LOST);
  // Next says so on every 404 page, and the page says it again: neither may contradict the other.
  await expect(page.locator("meta[name=robots][content*=noindex]").first()).toBeAttached();
  await expect(page.locator("meta[name=robots]:not([content*=noindex])")).toHaveCount(0);
});

for (const path of [...Object.values(CARD), ...Object.values(PORTFOLIO)]) {
  test(`search engines read who he is on ${path}`, async ({ page }) => {
    await page.goto(path);
    const person = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(person).toMatchObject({
      "@type": "Person",
      name: "Piotr Romańczuk",
      jobTitle: "Product Owner",
      worksFor: { "@type": "Organization", name: "Iliard" },
      url: SITE,
      email: "mailto:p.romanczuk@gmail.com",
      sameAs: ["https://github.com/PiotrRomanczuk"],
    });
  });
}

test("the browser tab and the home screen of a phone have their icons", async ({ page, request }) => {
  await page.goto("/");
  const icons = await page.locator("link[rel=icon], link[rel=apple-touch-icon]").evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
  const manifest = await (await request.get((await page.locator("link[rel=manifest]").getAttribute("href"))!)).json();
  expect(manifest).toMatchObject({ name: "Piotr Romańczuk", start_url: "/", lang: "pl" });
  const files = [...icons, ...manifest.icons.map(({ src }: { src: string }) => src)].map((address) => address.split("?")[0]);
  expect([...new Set(files)].sort()).toEqual(["/apple-icon.png", "/favicon.ico", "/icon.svg"]);
  expect(await sizeOfPng(request, "/apple-icon.png")).toEqual([180, 180]);
  for (const [icon, type] of [["/icon.svg", "image/svg+xml"], ["/favicon.ico", "image/x-icon"]]) {
    const answer = await request.get(icon);
    expect([answer.status(), answer.headers()["content-type"]], icon).toEqual([200, expect.stringContaining(type)]);
  }
});
