import type { Both } from "./locale";

/** Contact details and addresses, written down once for the page, the CV, the vCard and the form. The old portfolio has its own. */
export const CONTACT = {
  firstName: "Piotr",
  lastName: "Romańczuk",
  phone: "+48513602768",
  phoneDisplay: "+48 513 602 768",
  email: "p.romanczuk@gmail.com",
  city: { pl: "Warszawa", en: "Warsaw" },
} as const;

export const FULL_NAME = `${CONTACT.firstName} ${CONTACT.lastName}`;

export const STRUMMY_URL = "https://strummy.online";
/** Live since 2026-10-18. */
export const VECTOR_DIGITAL_URL = "https://vectordigital.pl";
export const ENGLISH_URL = "https://angielskizpiotrem.online";
export const GUITAR_URL = "https://gitarawarszawa.pl";
export const GITHUB_URL = "https://github.com/PiotrRomanczuk";

export const VCARD = "/kontakt.vcf";

/** The English file keeps the address that CVs already sent out link to. Both are printed from /cv and /en/cv (npm run cv). */
export const CV_PDF: Both = { pl: "/Romanczuk_Piotr_CV_PL.pdf", en: "/Romanczuk_Piotr_CV.pdf" };

/** Opens WhatsApp (the app on a phone, WhatsApp Web on a computer) with a message ready to send. */
export function waHref(text: string): string {
  return `https://wa.me/${CONTACT.phone.replace("+", "")}?text=${encodeURIComponent(text)}`;
}

export const mailHref = `mailto:${CONTACT.email}`;
export const telHref = `tel:${CONTACT.phone}`;

/** Ready messages, one per place on the page: an empty chat is the biggest barrier. */
export const WA_TEXT = {
  general: {
    pl: "Cześć Piotr! Piszę ze strony romanczuk.online. ",
    en: "Hi Piotr! I'm writing from romanczuk.online. ",
  },
  audit: {
    pl: "Cześć Piotr! Piszę w sprawie audytu procesów (Vector Digital).\nNasza firma robi: …\nNajwięcej czasu zabiera nam: …",
    en: "Hi Piotr! I'm writing about a process audit (Vector Digital).\nOur company does: …\nWhat eats most of our time: …",
  },
  english: {
    pl: "Cześć Piotr! Pytam o lekcje angielskiego. Dla kogo: … Poziom / cel: …",
    en: "Hi Piotr! I'm asking about English lessons. For whom: … Level / goal: …",
  },
  guitar: {
    pl: "Cześć Piotr! Pytam o lekcje gitary. Dla kogo: … Poziom / cel: …",
    en: "Hi Piotr! I'm asking about guitar lessons. For whom: … Level / goal: …",
  },
} satisfies Record<string, Both>;
