import { deflateSync, inflateSync } from "node:zlib";

/**
 * Takes a PDF made by Chrome apart and puts it together again. Chrome writes its objects plainly, one after another, so they
 * can be read without a library. An object is its dictionary, as text, and sometimes a stream of bytes.
 */
export function readObjects(pdf) {
  const text = pdf.toString("latin1");
  const objects = new Map();
  const heads = /(\d+) 0 obj\n/g;
  for (let head = heads.exec(text); head; head = heads.exec(text)) {
    const start = heads.lastIndex;
    const end = text.indexOf("endobj", start);
    const streamAt = text.indexOf("stream\n", start);
    const hasStream = streamAt !== -1 && streamAt < end;
    const dictionary = text.slice(start, hasStream ? streamAt : end).trim().replace(/\s+/g, " ");
    const object = { dictionary };
    heads.lastIndex = end;
    if (hasStream) {
      const from = streamAt + "stream\n".length;
      const to = from + Number(/\/Length (\d+)/.exec(dictionary)[1]);
      object.stream = pdf.subarray(from, to);
      heads.lastIndex = to;
    }
    objects.set(Number(head[1]), object);
  }
  return objects;
}

export const unpack = ({ dictionary, stream }) => (dictionary.includes("/FlateDecode") ? inflateSync(stream) : stream);

/** A stream packed anew. The entries say what is in it, without its length and its packing. */
export function pack(data, entries = "") {
  const stream = deflateSync(data, { level: 9 });
  return { dictionary: `<<${entries} /Filter /FlateDecode /Length ${stream.length}>>`, stream };
}

export function writeObjects(objects, trailer) {
  const parts = [Buffer.from("%PDF-1.4\n%\xd3\xeb\xe9\xe1\n", "latin1")];
  const places = new Map();
  let length = parts[0].length;
  const add = (part) => {
    const bytes = typeof part === "string" ? Buffer.from(part, "latin1") : part;
    parts.push(bytes);
    length += bytes.length;
  };
  for (const [number, { dictionary, stream }] of objects) {
    places.set(number, length);
    add(`${number} 0 obj\n${dictionary}\n`);
    if (stream) [ "stream\n", stream, "\nendstream\n"].forEach(add);
    add("endobj\n");
  }
  const size = Math.max(...objects.keys()) + 1;
  const table = length;
  add(`xref\n0 ${size}\n0000000000 65535 f \n`);
  for (let number = 1; number < size; number++) {
    add(places.has(number) ? `${String(places.get(number)).padStart(10, "0")} 00000 n \n` : "0000000000 65535 f \n");
  }
  add(`trailer\n<</Size ${size} ${trailer}>>\nstartxref\n${table}\n%%EOF\n`);
  return Buffer.concat(parts);
}
