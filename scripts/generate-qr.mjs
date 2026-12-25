// The QR codes on the back of the business card (src/data/card-qr.json): each opens the card on a phone, where the contact can
// be saved. Usage: npm run qr
import { writeFile } from "node:fs/promises";
import QRCode from "qrcode";

const ADDRESSES = { pl: "https://romanczuk.online", en: "https://romanczuk.online/en" };
const OUT = new URL("../src/data/card-qr.json", import.meta.url);

/** The dark squares as one path, 1 unit = 1 square, without the quiet edge: the card leaves that room itself. */
function draw(address) {
  const { modules } = QRCode.create(address, { errorCorrectionLevel: "M" });
  let path = "";
  for (let row = 0; row < modules.size; row++) {
    for (let column = 0; column < modules.size; ) {
      const start = column;
      while (column < modules.size && modules.get(row, column)) column++;
      if (column > start) path += `M${start} ${row}h${column - start}v1H${start}z`;
      else column++;
    }
  }
  return { address, size: modules.size, path };
}

const codes = Object.fromEntries(Object.entries(ADDRESSES).map(([locale, address]) => [locale, draw(address)]));
await writeFile(OUT, `${JSON.stringify(codes, null, 2)}\n`);
console.log(`QR codes for ${Object.values(ADDRESSES).join(" and ")} → ${OUT.pathname}`);
