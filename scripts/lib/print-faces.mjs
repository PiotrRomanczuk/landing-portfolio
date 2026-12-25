import { readFile } from "node:fs/promises";

// The site's text face is one variable file, cut in two alphabets. Chrome can only draw such letters into a PDF, and
// recruiting software then reads split or glued words. So a page is printed with whole, static cuts of the same faces.
const FACES = {
  "--font-gothic": { 450: "SpecialGothic-450.ttf", 500: "SpecialGothic-500.ttf", 600: "SpecialGothic-600.ttf", 700: "SpecialGothic-700.ttf" },
  "--font-gothic-expanded": { 400: "SpecialGothicExpandedOne-Regular.ttf" },
  "--font-gothic-condensed": { 400: "SpecialGothicCondensedOne-Regular.ttf" },
};

/** Puts the static cuts into an open page, ready to be printed. */
export async function loadPrintFaces(page) {
  const rules = [];
  for (const [variable, cuts] of Object.entries(FACES)) {
    const family = `print${variable}`;
    for (const [weight, file] of Object.entries(cuts)) {
      const data = await readFile(new URL(`../../src/fonts/share/${file}`, import.meta.url), "base64");
      rules.push(`@font-face { font-family: "${family}"; font-weight: ${weight}; src: url(data:font/ttf;base64,${data}); }`);
    }
    rules.push(`html { ${variable}: "${family}" !important; }`);
  }
  await page.addStyleTag({ content: rules.join("\n") });
  await page.evaluate(() => Promise.all([...document.fonts].filter((face) => face.family.includes("print--")).map((face) => face.load())));
}
