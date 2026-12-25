import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { SITE_HOST } from "@/lib/site";
import stamp from "../scripts/card.stamp.json";
import { onDesktopOnly } from "./helpers/once";
import { CARD } from "./helpers/pages";

/** The card on paper: what a printer gets has to be the card from the page. */
test.beforeEach(onDesktopOnly);

const hash = (data: string | Buffer) => createHash("sha256").update(data).digest("hex").slice(0, 16);

/** Width and height of every page, in millimetres. */
const sizesIn = (pdf: Buffer) =>
  [...pdf.toString("latin1").matchAll(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/g)].map(([, ...size]) => size.map((points) => Math.round((Number(points) / 72) * 25.4)));

for (const path of Object.values(CARD)) {
  test(`${path} prints as the two sides of the card and nothing else`, async ({ page }) => {
    await page.goto(path);
    expect(sizesIn(await page.pdf({ preferCSSPageSize: true, printBackground: true }))).toEqual([[96, 56], [96, 56]]);
    await page.emulateMedia({ media: "print" });
    for (const role of ["navigation", "contentinfo", "button"] as const) await expect(page.getByRole(role)).toHaveCount(0);
    // Paper stays for years, so it names no employer.
    await expect(page.locator(".recto")).toContainText(SITE_HOST);
    expect(await page.locator(".recto").innerText()).not.toContain("Iliard");
  });

  test(`on paper the lines of both halves of the back meet (${path})`, async ({ page }) => {
    await page.goto(path);
    await page.emulateMedia({ media: "print" });
    const [left, right] = await Promise.all([".verso dl > div:nth-child(2)", ".verso .code"].map(async (part) => (await page.locator(part).boundingBox())!));
    expect(Math.abs(left.y - right.y)).toBeLessThan(0.5);
  });

  test(`the file for the printing house says what the card on ${path} says`, async ({ page }) => {
    await page.goto(path);
    await page.emulateMedia({ media: "print" });
    // scripts/card.stamp.json remembers the texts and the QR code the file was printed from.
    const text = hash((await page.locator(".turner").innerText()) + (await page.locator(".code path").getAttribute("d")));
    expect(text, "the card has changed since it was printed: run npm run card").toBe(stamp[path].text);
    const pdf = await readFile(join(__dirname, "../print", stamp[path].file));
    expect(hash(pdf), "the file is not the one that was printed last: run npm run card").toBe(stamp[path].pdf);
    expect(sizesIn(pdf)).toEqual([[96, 56], [96, 56]]);
  });
}
