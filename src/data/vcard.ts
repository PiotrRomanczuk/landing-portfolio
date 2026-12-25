import { SITE_HOST, SITE_URL } from "@/lib/site";
import { CONTACT, FULL_NAME } from "./contact";

/** vCard 3.0: what "Save contact" gives the phone. */
export function buildVCard(): string {
  const { firstName, lastName, phone, email, city } = CONTACT;
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${lastName};${firstName};;;`,
    `FN:${FULL_NAME}`,
    "ORG:Iliard",
    "TITLE:Product Owner",
    `TEL;TYPE=CELL:${phone}`,
    `EMAIL;TYPE=INTERNET:${email}`,
    `URL:${SITE_URL}`,
    `ADR;TYPE=WORK:;;;${city.pl};;;Polska`,
    `NOTE:Strummy\\, Vector Digital\\, lekcje angielskiego i gitary: ${SITE_HOST}`,
    "END:VCARD",
    "",
  ].join("\r\n");
}
