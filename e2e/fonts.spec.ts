import { expect, test, type Page } from "@playwright/test";
import { onDesktopOnly } from "./helpers/once";
import { ALL_PAGES, LOST, openDetails } from "./helpers/pages";

/**
 * Polish letters live in separate latin-ext files (src/fonts/gothic.ts). They are used only when the family name typed there
 * matches the name of the latin const; a mismatch falls back to a system font, without any error in the build.
 * So Chrome is asked which fonts it has really drawn the letters with.
 */
const FAMILIES = ["Special Gothic", "Special Gothic Condensed One", "Special Gothic Expanded One"];

/** Name of the font and some text drawn with it, for every element that holds text. */
async function drawnFonts(page: Page) {
  const chrome = await page.context().newCDPSession(page);
  await chrome.send("DOM.enable");
  await chrome.send("CSS.enable");
  const texts = await page.evaluate(() => {
    const holders = [...document.body.querySelectorAll("*")].filter((element) => [...element.childNodes].some((node) => node instanceof Text && node.data.trim()));
    holders.forEach((element) => element.setAttribute("data-letters", ""));
    return holders.map((element) => element.textContent!.trim().slice(0, 40));
  });
  const { root } = await chrome.send("DOM.getDocument");
  const { nodeIds } = await chrome.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "body [data-letters]" });
  const answers = await Promise.all(nodeIds.map((nodeId) => chrome.send("CSS.getPlatformFontsForNode", { nodeId })));
  await chrome.detach();
  return answers.flatMap(({ fonts }, index) => fonts.map(({ familyName, isCustomFont }) => ({ font: isCustomFont ? familyName : `${familyName} of the system`, text: texts[index] })));
}

test("every letter, Polish ones too, is drawn with the site's own typefaces", async ({ page }) => {
  onDesktopOnly();
  await page.emulateMedia({ reducedMotion: "reduce" });
  const used = new Set<string>();
  for (const path of [...ALL_PAGES.map(({ path }) => path), LOST]) {
    await page.goto(path);
    await openDetails(page);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    let drawn: Awaited<ReturnType<typeof drawnFonts>> = [];
    // Chrome loses sight of a card that the page moves in the same moment: then it is asked again.
    await expect(async () => void (drawn = await drawnFonts(page))).toPass();
    expect(drawn.filter(({ font }) => !FAMILIES.includes(font)), path).toEqual([]);
    drawn.forEach(({ font }) => used.add(font));
  }
  // The question itself has to work: Chrome has named all three widths of the family.
  expect([...used].sort()).toEqual(FAMILIES);
});
