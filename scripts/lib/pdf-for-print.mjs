import { randomBytes } from "node:crypto";
import { pack, readObjects, unpack, writeObjects } from "./pdf-objects.mjs";

const POINTS = 72 / 25.4;

// The mixes of the four inks, in parts of 1. The yellow lies under the black too, with the same touch of red, so every edge on
// the card is an edge of the black plate alone, and nothing can slip against anything else on the press.
const YELLOW = [0, 0.14, 1, 0];
const BLACK = [0, 0.14, 1, 1];
const PAINTS = { "1 .8353 0": YELLOW, ".0667 .0667 .0667": BLACK, "1 1 1": [0, 0, 0, 0], "0 0 0": [0, 0, 0, 1] };

/** What the colours are meant for: the European standard for coated paper, by its name in the register of the ICC. */
const INTENT =
  "<</Type /OutputIntent /S /GTS_PDFX /OutputConditionIdentifier (FOGRA39) /RegistryName (http://www.color.org) /Info (Coated FOGRA39 \\(ISO 12647-2:2004\\))>>";

const hex = (text) => `<FEFF${Buffer.from(text, "utf16le").swap16().toString("hex").toUpperCase()}>`;
const find = (objects, pattern) => [...objects].filter(([, { dictionary }]) => pattern.test(dictionary));

/** The same drawing instructions with inks in place of the colours of a screen. */
function inInks(content) {
  const painted = content.replace(/([\d.]+ [\d.]+ [\d.]+) RG \1 rg/g, (_, colour) => {
    if (!PAINTS[colour]) throw new Error(`No mix of inks for the colour ${colour}`);
    return `${PAINTS[colour].join(" ")} K ${PAINTS[colour].join(" ")} k`;
  });
  if (/ (rg|RG|sc|SC|scn|SCN|sh)\s/.test(painted)) throw new Error("A colour of a screen is left on the card");
  return painted;
}

const sizes = ({ width, height }) => `/Type /XObject /Subtype /Image /Width ${width} /Height ${height}`;

/** The drawing as an object of the file. Each byte is written as the difference from the pixel before it, which packs better. */
function inksObject(inks, outlineAt) {
  const { data, width } = inks;
  const steps = Buffer.from(data);
  for (let at = steps.length - 1; at >= 0; at--) if (at % (width * 4) > 3) steps[at] -= data[at - 4];
  const packing = `/DecodeParms <</Predictor 2 /Colors 4 /Columns ${width}>>`;
  return pack(steps, `${sizes(inks)} /ColorSpace /DeviceCMYK /BitsPerComponent 8 ${packing} /Mask ${outlineAt} 0 R`);
}

/** The outline cuts the drawing out like scissors, dot by dot. A soft edge would be a transparency. */
const outlineObject = (outline) => pack(outline.data, `${sizes(outline)} /ImageMask true /BitsPerComponent 1`);

/**
 * Turns Chrome's PDF into one for a printing house, by the rules of PDF/X-1a:2003: only the four inks, no transparency, fonts
 * inside, the edge of the cut (TrimBox) and of the paper around it (BleedBox) marked, all in the true size. Millimetres.
 */
export function forPrint(pdf, { width, height, bleed, drawing, title }) {
  const objects = readObjects(pdf);
  if (find(objects, /\/Subtype \/Type3/).length) throw new Error("A letter is only drawn, not set: a static cut is missing (print-faces.mjs)");
  const pages = find(objects, /\/Type \/Page\b/);
  if (pages.length !== 2) throw new Error(`The card has ${pages.length} pages instead of two`);
  const [wide, high] = [width * POINTS, height * POINTS];
  const box = (inset) => `[${[inset, inset, wide - inset, high - inset].map((side) => +side.toFixed(3)).join(" ")}]`;

  for (const [number, { dictionary }] of pages) {
    const [, right, top] = /\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/.exec(dictionary);
    const contentAt = Number(/\/Contents (\d+) 0 R/.exec(dictionary)[1]);
    const content = inInks(unpack(objects.get(contentAt)).toString("latin1"));
    objects.set(contentAt, pack(Buffer.from(`${(wide / right).toFixed(6)} 0 0 ${(high / top).toFixed(6)} 0 0 cm\n${content}`, "latin1")));
    const boxes = `/MediaBox ${box(0)} /BleedBox ${box(0)} /TrimBox ${box(bleed * POINTS)}`;
    const resources = /\/Resources (<<.*?>>) \/MediaBox/s.exec(dictionary)[1];
    const parent = /\/Parent \d+ 0 R/.exec(dictionary)[0];
    objects.set(number, { dictionary: `<</Type /Page ${parent} ${boxes} /Resources ${resources} /Contents ${contentAt} 0 R>>` });
  }

  const images = find(objects, /\/Subtype \/Image/);
  const [placed] = images.find(([, { dictionary }]) => dictionary.includes("/SMask")) ?? [];
  if (!placed || images.length !== 2) throw new Error("There should be one drawing on the card, with its outline");
  const [outlineAt] = images.find(([number]) => number !== placed);
  for (const [, { dictionary }] of images) {
    const profile = /\/ICCBased (\d+) 0 R/.exec(dictionary);
    if (profile) objects.delete(Number(profile[1]));
  }
  objects.set(placed, inksObject(drawing.inks, outlineAt));
  objects.set(outlineAt, outlineObject(drawing.outline));

  const [[info]] = find(objects, /\/Creator/);
  const now = `(D:${new Date().toISOString().slice(0, 19).replace(/\D/g, "")}Z)`;
  const facts = `/Creator (romanczuk.online) /Producer (npm run card) /CreationDate ${now} /ModDate ${now} /Trapped /False /GTS_PDFXVersion (PDF/X-1a:2003)`;
  objects.set(info, { dictionary: `<</Title ${hex(title)} ${facts}>>` });
  const [[catalog, { dictionary }]] = find(objects, /\/Type \/Catalog/);
  objects.set(catalog, { dictionary: `<</Type /Catalog ${/\/Pages \d+ 0 R/.exec(dictionary)[0]} /OutputIntents [${INTENT}]>>` });
  for (const [number] of find(objects, /\/XYZ /)) objects.delete(number);

  const id = `<${randomBytes(16).toString("hex")}>`;
  return writeObjects(objects, `/Root ${catalog} 0 R /Info ${info} 0 R /ID [${id} ${id}]`);
}
