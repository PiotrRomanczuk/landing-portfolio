// Makes the business card for the printing house, one file per language: npm run build && npm run start, then npm run card.
// 90 x 50 mm with 3 mm around it to cut off, in the four inks. The card is the one from the site, in its styles for paper.
// scripts/card.stamp.json remembers what was printed, so that a test can tell when the texts have changed since.
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { readDrawing } from "./lib/drawing-inks.mjs";
import { forPrint } from "./lib/pdf-for-print.mjs";
import { loadPrintFaces } from "./lib/print-faces.mjs";

const site = process.env.CARD_BASE_URL ?? "http://localhost:3000";
const FILES = { "/": "Wizytowka_Romanczuk_PL.pdf", "/en": "Wizytowka_Romanczuk_EN.pdf" };
const SIZE = { width: 96, height: 56, bleed: 3 };
/** The browser rounds lines to whole pixels, so it prints the card ten times as large. */
const LARGER = 10;

const local = (path) => fileURLToPath(new URL(path, import.meta.url));
const hash = (data) => createHash("sha256").update(data).digest("hex").slice(0, 16);

/** The browser only has to place the drawing, so it gets a blank one of the same size. The inks come afterwards. */
async function placeBlank(page, { width, height }) {
  const background = { r: 0, g: 0, b: 0, alpha: 0.5 };
  const blank = await sharp({ create: { width, height, channels: 4, background } }).png().toBuffer();
  await page.locator(".drawing img").evaluate(async (picture, address) => {
    picture.removeAttribute("srcset");
    picture.src = address;
    await picture.decode();
  }, `data:image/png;base64,${blank.toString("base64")}`);
}

async function print(browser, path, drawing) {
  const page = await browser.newPage();
  const answer = await page.goto(site + path);
  if (!answer?.ok()) throw new Error(`${site + path} answered ${answer?.status()}`);
  await page.emulateMedia({ media: "print" });
  await page.addStyleTag({
    content: `@page { size: ${SIZE.width * LARGER}mm ${SIZE.height * LARGER}mm; } .leaf { --mm: ${LARGER}mm !important; }`,
  });
  await loadPrintFaces(page);
  await placeBlank(page, drawing.inks);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  return {
    pdf: forPrint(pdf, { ...SIZE, drawing, title: await page.title() }),
    // What is seen on paper: the texts that belong to the screen are hidden by now.
    text: (await page.locator(".turner").innerText()) + (await page.locator(".code path").getAttribute("d")),
  };
}

const drawing = await readDrawing();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const stamp = {};
for (const [path, file] of Object.entries(FILES)) {
  const { pdf, text } = await print(browser, path, drawing);
  await writeFile(local(`../print/${file}`), pdf);
  stamp[path] = { text: hash(text), file, pdf: hash(pdf) };
  console.log(`Saved print/${file}`);
}
await browser.close();
await writeFile(local("./card.stamp.json"), `${JSON.stringify(stamp, null, 2)}\n`);
