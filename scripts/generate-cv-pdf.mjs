// Prints the CV pages of a running site to PDF, one A4 sheet per language: npm run build && npm run start, then npm run cv.
// scripts/cv.stamp.json remembers what was printed, so that a test can tell when the texts have changed since.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const site = process.env.CV_BASE_URL ?? "http://localhost:3000";
const FILES = { "/cv": "Romanczuk_Piotr_CV_PL.pdf", "/en/cv": "Romanczuk_Piotr_CV.pdf" };
const local = (path) => fileURLToPath(new URL(path, import.meta.url));
const hash = (data) => createHash("sha256").update(data).digest("hex").slice(0, 16);

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const stamp = {};
for (const [path, file] of Object.entries(FILES)) {
  const page = await browser.newPage();
  const answer = await page.goto(site + path);
  if (!answer?.ok()) throw new Error(`${site + path} answered ${answer?.status()}`);
  await page.evaluate(() => document.fonts.ready);
  const target = local(`../public/${file}`);
  await page.pdf({ path: target, preferCSSPageSize: true, printBackground: true, tagged: true });
  stamp[path] = { text: hash(await page.locator(".sheet").textContent()), file, pdf: hash(await readFile(target)) };
  console.log(`Saved ${target}`);
}
await browser.close();
await writeFile(local("./cv.stamp.json"), `${JSON.stringify(stamp, null, 2)}\n`);
