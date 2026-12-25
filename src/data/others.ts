import { tidy } from "@/lib/typography";
import { ENGLISH_URL, GUITAR_URL, VECTOR_DIGITAL_URL, WA_TEXT, waHref } from "./contact";
import type { Both, Locale } from "./locale";

export type OtherLink = { label: string; href: string };

/** Short ways out for visitors who came for something else than a Product Owner. */
export type OtherGroup = { id: "firms" | "students"; title: string; items: { text: string; links: OtherLink[] }[] };

const links = (locale: Locale, ask: { audit: string; english: string; guitar: string }) => ({
  vector: [
    { label: "vectordigital.pl", href: VECTOR_DIGITAL_URL },
    { label: ask.audit, href: waHref(WA_TEXT.audit[locale]) },
  ],
  english: [
    { label: "angielskizpiotrem.online", href: ENGLISH_URL },
    { label: ask.english, href: waHref(WA_TEXT.english[locale]) },
  ],
  guitar: [
    { label: "gitarawarszawa.pl", href: GUITAR_URL },
    { label: ask.guitar, href: waHref(WA_TEXT.guitar[locale]) },
  ],
});

const pl = links("pl", {
  audit: "Napisz na WhatsApp w sprawie audytu",
  english: "Napisz na WhatsApp w sprawie angielskiego",
  guitar: "Napisz na WhatsApp w sprawie gitary",
});
const en = links("en", {
  audit: "Ask on WhatsApp about an audit",
  english: "Ask on WhatsApp about English",
  guitar: "Ask on WhatsApp about guitar",
});

const TEXT: Both<{ label: string; firms: string; vector: string; students: string; english: string; guitar: string }> = tidy({
  pl: {
    label: "Dla innych gości",
    firms: "Dla firm",
    vector: "Vector Digital: automatyzacja procesów i AI dla małych firm. Audyty i wdrożenia na zamówienie.",
    students: "Dla uczniów",
    english: "Angielski: lekcje 1:1 online. Mam certyfikat TEFL.",
    guitar: "Gitara: lekcje indywidualne w Warszawie, na Pradze-Północ.",
  },
  en: {
    label: "For other visitors",
    firms: "For companies",
    vector: "Vector Digital: process automation and AI for small companies. Audits and implementations on request.",
    students: "For students",
    english: "English: 1:1 lessons online. I hold a TEFL certificate. The site is in Polish.",
    guitar: "Guitar: one-to-one lessons in Warsaw, Praga-Północ. The site is in Polish.",
  },
});

const groups = (locale: Locale, link: ReturnType<typeof links>): OtherGroup[] => {
  const text = TEXT[locale];
  return [
    { id: "firms", title: text.firms, items: [{ text: text.vector, links: link.vector }] },
    {
      id: "students",
      title: text.students,
      items: [
        { text: text.english, links: link.english },
        { text: text.guitar, links: link.guitar },
      ],
    },
  ];
};

export const OTHERS: Both<{ label: string; groups: OtherGroup[] }> = {
  pl: { label: TEXT.pl.label, groups: groups("pl", pl) },
  en: { label: TEXT.en.label, groups: groups("en", en) },
};
