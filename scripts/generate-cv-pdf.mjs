// Prints scripts/cv.html to public/Romanczuk_Piotr_CV.pdf (one A4 page).
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const source = new URL("./cv.html", import.meta.url).href;
const target = fileURLToPath(new URL("../public/Romanczuk_Piotr_CV.pdf", import.meta.url));

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage();
await page.goto(source);
await page.pdf({ path: target, preferCSSPageSize: true, printBackground: true });
await browser.close();
console.log(`Saved ${target}`);
