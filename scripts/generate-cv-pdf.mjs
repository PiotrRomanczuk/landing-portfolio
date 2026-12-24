// Prints scripts/cv.html to public/Romanczuk_Piotr_CV.pdf (one A4 page) and stamps the pair in
// scripts/cv.stamp.json, so a test can tell when the HTML changed without the PDF, or the PDF
// without the HTML (e2e/cv-facts.spec.ts).
// Needs a Chromium: `npx playwright install chromium`, or CHROMIUM_PATH=/path/to/chromium.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const sourceUrl = new URL("./cv.html", import.meta.url);
const target = fileURLToPath(new URL("../public/Romanczuk_Piotr_CV.pdf", import.meta.url));
const stamp = fileURLToPath(new URL("./cv.stamp.json", import.meta.url));
const sha256 = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage();
await page.goto(sourceUrl.href);
await page.pdf({ path: target, preferCSSPageSize: true, printBackground: true });
await browser.close();

const record = { "scripts/cv.html": sha256(sourceUrl), "public/Romanczuk_Piotr_CV.pdf": sha256(target) };
writeFileSync(stamp, `${JSON.stringify(record, null, 2)}\n`);
console.log(`Saved ${target} and ${stamp}`);
