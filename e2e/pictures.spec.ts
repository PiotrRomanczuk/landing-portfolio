import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import PICTURES from "@/data/pictures.json";
import stamp from "../scripts/pictures.stamp.json";
import { onDesktopOnly } from "./helpers/once";
import { CARD, PORTFOLIO } from "./helpers/pages";

/** The pictures are made ahead, in every width a browser may ask for (npm run pictures). */
test.beforeEach(onDesktopOnly);

test("every picture was made from the file that is in the repository", async () => {
  for (const [path, hash] of Object.entries(stamp)) {
    const source = await readFile(join(__dirname, "../src/assets", path));
    expect(createHash("sha256").update(source).digest("hex").slice(0, 16), `${path} has changed: npm run pictures`).toBe(hash);
  }
});

test("every width is there, and the browser may keep it for good", async ({ request }) => {
  for (const file of Object.values(PICTURES).flatMap(({ files }) => Object.values(files))) {
    const answer = await request.head(`/pictures/${file}`);
    expect(answer.status(), file).toBe(200);
    expect(answer.headers(), file).toMatchObject({ "content-type": "image/webp", "cache-control": expect.stringContaining("immutable") });
  }
});

test("no visitor waits until a picture is made", async ({ page }) => {
  const made: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/_next/image")) made.push(request.url());
  });
  for (const path of [...Object.values(CARD), ...Object.values(PORTFOLIO)]) {
    await page.goto(path);
    for (const picture of await page.locator("main img").all()) await picture.scrollIntoViewIfNeeded();
    await expect(page.locator("main img").first()).toHaveJSProperty("complete", true);
  }
  expect(made).toEqual([]);
});
