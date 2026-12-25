// Prints the CV pages of a running site to PDF, one A4 sheet per language: npm run build && npm run start, then npm run cv.
// scripts/cv.stamp.json remembers what was printed, so that a test can tell when the texts have changed since.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const site = process.env.CV_BASE_URL ?? "http://localhost:3000";
const FILES = { "/cv": "Romanczuk_Piotr_CV_PL.pdf", "/en/cv": "Romanczuk_Piotr_CV.pdf" };

// The site's text face is one variable file, cut in two alphabets. Chrome can only draw such letters into a PDF, and
// recruiting software then reads split or glued words. So the sheet is printed with whole, static cuts of the same faces.
const FACES = {
  "--font-gothic": { 450: "SpecialGothic-450.ttf", 500: "SpecialGothic-500.ttf", 600: "SpecialGothic-600.ttf", 700: "SpecialGothic-700.ttf" },
  "--font-gothic-expanded": { 400: "SpecialGothicExpandedOne-Regular.ttf" },
  "--font-gothic-condensed": { 400: "SpecialGothicCondensedOne-Regular.ttf" },
};

const local = (path) => fileURLToPath(new URL(path, import.meta.url));
const hash = (data) => createHash("sha256").update(data).digest("hex").slice(0, 16);
const count = (pdf, pattern) => pdf.toString("latin1").match(pattern)?.length ?? 0;

async function printFaces() {
  const rules = [];
  for (const [variable, cuts] of Object.entries(FACES)) {
    const family = `print${variable}`;
    for (const [weight, file] of Object.entries(cuts)) {
      const data = await readFile(local(`../src/fonts/share/${file}`), "base64");
      rules.push(`@font-face { font-family: "${family}"; font-weight: ${weight}; src: url(data:font/ttf;base64,${data}); }`);
    }
    rules.push(`html { ${variable}: "${family}" !important; }`);
  }
  return rules.join("\n");
}

/** The PDF of one page, or an error. The old file stays when something is wrong with the new one. */
async function print(browser, path) {
  const page = await browser.newPage();
  const answer = await page.goto(site + path);
  if (!answer?.ok()) throw new Error(`${site + path} answered ${answer?.status()}`);
  await page.addStyleTag({ content: await printFaces() });
  await page.evaluate(() => Promise.all([...document.fonts].filter((face) => face.family.includes("print--")).map((face) => face.load())));
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
  const pages = count(pdf, /\/Type\s*\/Page\b/g);
  // Without its styles, or with a line too many, the sheet runs to a second page.
  if (pages !== 1) throw new Error(`${site + path} takes ${pages} pages instead of one`);
  if (count(pdf, /\/Type3\b/g)) throw new Error(`${site + path} uses a font weight that has no static cut in FACES`);
  return { pdf, text: await page.locator(".sheet").textContent() };
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const stamp = {};
for (const [path, file] of Object.entries(FILES)) {
  const { pdf, text } = await print(browser, path);
  await writeFile(local(`../public/${file}`), pdf);
  stamp[path] = { text: hash(text), file, pdf: hash(pdf) };
  console.log(`Saved public/${file}`);
}
await browser.close();
await writeFile(local("./cv.stamp.json"), `${JSON.stringify(stamp, null, 2)}\n`);
