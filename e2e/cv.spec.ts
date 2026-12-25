import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { UI } from "@/data/ui";
import stamp from "../scripts/cv.stamp.json";
import { onDesktopOnly } from "./helpers/once";

/** One sheet of paper: the page, its print and the PDF behind the button have to say the same. */
test.beforeEach(onDesktopOnly);

const hash = (data: string | Buffer) => createHash("sha256").update(data).digest("hex").slice(0, 16);
const pagesIn = (pdf: Buffer) => pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length;

for (const [path, locale, file] of [["/cv", "pl", "Romanczuk_Piotr_CV_PL.pdf"], ["/en/cv", "en", "Romanczuk_Piotr_CV.pdf"]] as const) {
  test(`${path} prints on one A4 page, without menu and buttons`, async ({ page }) => {
    await page.goto(path);
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    expect(pagesIn(pdf)).toBe(1);
    const [, width, height] = pdf.toString("latin1").match(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/)!;
    // A4 in points: 210 x 297 mm.
    expect([Math.round(Number(width)), Math.round(Number(height))]).toEqual([595, 842]);

    await page.emulateMedia({ media: "print" });
    await expect(page.getByRole("heading", { level: 1, name: "Piotr Romańczuk" })).toBeVisible();
    await expect(page.getByRole("navigation")).toBeHidden();
    await expect(page.getByRole("contentinfo")).toBeHidden();
    await expect(page.getByRole("link", { name: UI[locale].cv })).toBeHidden();
  });

  test(`the PDF behind the button on ${path} says what the page says`, async ({ page }) => {
    await page.goto(path);
    // scripts/cv.stamp.json remembers the texts the PDF was printed from.
    const text = hash((await page.locator(".sheet").textContent())!);
    expect(text, "the texts of the CV have changed since the PDF was printed: run npm run cv").toBe(stamp[path].text);

    const arrives = page.waitForEvent("download");
    await page.getByRole("link", { name: UI[locale].cv }).click();
    const download = await arrives;
    expect(download.suggestedFilename()).toBe(file);
    const pdf = await readFile(await download.path());
    expect(hash(pdf), "the PDF is not the one that was printed last: run npm run cv").toBe(stamp[path].pdf);
    expect(pagesIn(pdf)).toBe(1);
  });
}
