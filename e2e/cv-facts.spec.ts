import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { variants } from "../src/data/cv-data";

// Claims about Strummy that were taken off the site on 2026-12-07 because nothing backs them
// (docs/manual-tests/2026-12-07-strummy-facts.html). They came back once through the PDF's source;
// these tests stop the withdrawn phrases from returning to any CV. They do not compare the CVs
// with the portfolio beyond that.
const WITHDRAWN = [
  /daily\s+(active\s+)?users/i,
  /\bdau\b/i,
  /\d+\+?\s+(ai|llm)\s+agents/i,
  /strummy\.vercel\.app/i,
  /strummy\.app\b/i,
  /paying\s+(users|customers)/i,
  /\bstripe\b/i,
];

const root = (file: string) => path.resolve(__dirname, "..", file);
const sha256 = (file: string) => createHash("sha256").update(readFileSync(root(file))).digest("hex");
/** What a reader sees: tags and entities out, runs of white space as one space. */
const visibleText = (source: string) =>
  source.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;|\u00a0/g, " ").replace(/\s+/g, " ");
const withdrawnIn = (text: string) => WITHDRAWN.filter((phrase) => phrase.test(text)).map(String);

test.describe("CV sources", () => {
  // Files only: one project is enough.
  test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name !== "desktop", "no browser involved"));

  for (const file of ["scripts/cv.html", "src/data/cv-data.ts", "src/components/cv/cv-projects.tsx"]) {
    test(`${file} carries no withdrawn Strummy claim`, () => {
      expect(withdrawnIn(visibleText(readFileSync(root(file), "utf8")))).toEqual([]);
    });
  }

  test("the PDF and scripts/cv.html are the pair the generator last printed", () => {
    const stamp = JSON.parse(readFileSync(root("scripts/cv.stamp.json"), "utf8")) as Record<string, string>;
    const hint = "run `node scripts/generate-cv-pdf.mjs` and commit the HTML, the PDF and scripts/cv.stamp.json together";
    for (const file of ["scripts/cv.html", "public/Romanczuk_Piotr_CV.pdf"]) {
      expect(stamp[file], `${file} changed: ${hint}`).toBe(sha256(file));
    }
  });
});

test.describe("CV as served", () => {
  for (const variant of Object.keys(variants)) {
    test(`/cv/${variant} shows no withdrawn Strummy claim`, async ({ page }) => {
      const response = await page.goto(`/cv/${variant}`);
      expect(response?.status()).toBe(200);
      const cv = page.locator('main[aria-label="Curriculum Vitae"]');
      await expect(cv).toBeVisible();
      expect(withdrawnIn(await cv.innerText())).toEqual([]);
    });
  }

  test("the downloadable CV is one page and links Strummy at its live address", async ({ request }) => {
    const pdf = await request.get("/Romanczuk_Piotr_CV.pdf");
    expect(pdf.ok()).toBe(true);
    // Page objects and link targets are stored as plain text in the file, unlike the page text.
    const raw = (await pdf.body()).toString("latin1");
    expect(raw.match(/\/Type \/Page\b/g), "the CV must fit one A4 page").toHaveLength(1);
    const links = [...raw.matchAll(/\/URI \(([^)]*)\)/g)].map((match) => match[1]);
    expect(links).toContain("https://strummy.online/");
    expect(links.filter((link) => /strummy\.(vercel\.)?app/.test(link))).toEqual([]);
  });
});
