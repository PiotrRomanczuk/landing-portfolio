// Prints the CV pages of a running site to PDF, one A4 sheet per language: npm run build && npm run start, then npm run cv.
// scripts/cv.stamp.json remembers what was printed, so that a test can tell when the texts have changed since.
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const site = process.env.CV_BASE_URL ?? "http://localhost:3000";
const FILES = { "/cv": "Romanczuk_Piotr_CV_PL.pdf", "/en/cv": "Romanczuk_Piotr_CV.pdf" };
const local = (path) => fileURLToPath(new URL(path, import.meta.url));
const pagesIn = (pdf) => pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length ?? 0;
const hash = (data) => createHash("sha256").update(data).digest("hex").slice(0, 16);

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const stamp = {};
for (const [path, file] of Object.entries(FILES)) {
  const page = await browser.newPage();
  const answer = await page.goto(site + path);
  if (!answer?.ok()) throw new Error(`${site + path} answered ${answer?.status()}`);
  await page.evaluate(() => document.fonts.ready);
  const target = local(`../public/${file}`);
  // Without its styles, or with a line too many, the sheet runs to a second page. Then the old file stays.
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
  if (pagesIn(pdf) !== 1) throw new Error(`${site + path} takes ${pagesIn(pdf)} pages instead of one`);
  await writeFile(target, pdf);
  stamp[path] = { text: hash(await page.locator(".sheet").textContent()), file, pdf: hash(pdf) };
  console.log(`Saved ${target}`);
}
await browser.close();
await writeFile(local("./cv.stamp.json"), `${JSON.stringify(stamp, null, 2)}\n`);
