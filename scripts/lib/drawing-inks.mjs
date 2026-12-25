import { fileURLToPath } from "node:url";
import sharp from "sharp"; // Comes with Next, which makes the pictures of the site with it.

const local = (path) => fileURLToPath(new URL(path, import.meta.url));
const read = (picture) => picture.raw().toBuffer({ resolveWithObject: true });

/**
 * The drawing for the printing house: the one of the site with more of the shirt below, for the paper that is cut off. Its four
 * inks are in one file. Its outline is in another, twice as fine, black where the drawing is: a printer knows no half-transparent
 * edge.
 */
export async function readDrawing() {
  const inks = await read(sharp(local("../../print/portrait-cmyk.tif")).pipelineColourspace("cmyk").toColourspace("cmyk"));
  const outline = await read(sharp(local("../../print/portrait-outline.png")).toColourspace("b-w"));
  if (inks.info.channels !== 4 || outline.info.channels !== 1) throw new Error("print/ should hold the drawing in four inks and its outline in one");
  return { inks: shape(inks), outline: { ...shape(outline), data: inBits(outline) } };
}

const shape = ({ data, info: { width, height } }) => ({ data, width, height });

/** Eight pixels in a byte, each row from a new byte. 1 leaves the paper as it is. */
function inBits({ data, info: { width, height } }) {
  const row = Math.ceil(width / 8);
  const bits = Buffer.alloc(row * height);
  data.forEach((pixel, at) => {
    const column = at % width;
    if (pixel > 127) bits[Math.floor(at / width) * row + (column >> 3)] |= 128 >> (column & 7);
  });
  return bits;
}
