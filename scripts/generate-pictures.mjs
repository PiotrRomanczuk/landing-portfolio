// Makes the pictures of the site in the widths browsers ask for, so that none is made while a visitor waits: npm run pictures.
// scripts/pictures.stamp.json remembers what they were made from, so that a test can tell when a picture has changed since.
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import sharp from "sharp";

const ASSETS = new URL("../src/assets/", import.meta.url);
const OUT = new URL("../public/pictures/", import.meta.url);
const LIST = new URL("../src/data/pictures.json", import.meta.url);
const STAMP = new URL("pictures.stamp.json", import.meta.url);

/** From the small drawing beside the contact to a phone with three pixels per point. */
const DRAWING = [384, 640, 750, 828, 1080, 1200, 1456];
/** A screen of Strummy is also looked at from close up. */
const SCREEN = [1200, 1920, 2880];
const SOURCES = {
  portrait: ["portrait-cut.webp", DRAWING],
  dashboard: ["strummy/dashboard.webp", SCREEN],
  student: ["strummy/student.webp", SCREEN],
  calendar: ["strummy/calendar.webp", SCREEN],
  songs: ["strummy/songs.webp", SCREEN],
  assignments: ["strummy/assignments.webp", SCREEN],
  fretboard: ["strummy/fretboard.webp", SCREEN],
};

const hash = (data, length) => createHash("sha256").update(data).digest("hex").slice(0, length);

/** The name carries a hash of the file, so browsers may keep it for good: a changed picture is another file. */
async function make(name, source, width) {
  const picture = await sharp(source).resize(width).webp({ quality: 75, effort: 6 }).toBuffer();
  const file = `${name}-${width}.${hash(picture, 8)}.webp`;
  await writeFile(new URL(file, OUT), picture);
  return [width, file];
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const list = {};
const stamp = {};
for (const [name, [path, widths]] of Object.entries(SOURCES)) {
  const source = await readFile(new URL(path, ASSETS));
  const { width, height } = await sharp(source).metadata();
  const files = Object.fromEntries(await Promise.all(widths.map((each) => make(name, source, each))));
  list[name] = { width, height, files };
  stamp[path] = hash(source, 16);
}
await writeFile(LIST, `${JSON.stringify(list, null, 2)}\n`);
await writeFile(STAMP, `${JSON.stringify(stamp, null, 2)}\n`);
console.log(`${Object.keys(list).length} pictures → ${OUT.pathname}`);
