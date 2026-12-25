import { tidy } from "@/lib/typography";
import { ENGLISH_URL, GUITAR_URL, VECTOR_DIGITAL_URL, WA_TEXT, waHref } from "./contact";
import type { Both, Locale } from "./locale";

export type OtherLink = { label: string; href: string };
/** What he offers besides his work as a Product Owner: the page of it, and a ready question on WhatsApp. */
export type Offer = { id: "vector" | "english" | "guitar"; name: string; text: string; site: OtherLink; ask: OtherLink };
export type OtherGroup = { id: "firms" | "students"; title: string; offers: Offer[] };

const SITES = {
  vector: { label: "vectordigital.pl", href: VECTOR_DIGITAL_URL },
  english: { label: "angielskizpiotrem.online", href: ENGLISH_URL },
  guitar: { label: "gitarawarszawa.pl", href: GUITAR_URL },
};

type OfferText = { name: string; text: string; ask: string };

const TEXT: Both<{ label: string; firms: string; students: string } & Record<Offer["id"], OfferText>> = tidy({
  pl: {
    label: "Dla innych gości",
    firms: "Dla firm",
    students: "Dla uczniów",
    vector: {
      name: "Vector Digital",
      text: "Automatyzacja procesów i AI dla małych firm. Audyty i wdrożenia na zamówienie.",
      ask: "Napisz na WhatsApp w sprawie audytu",
    },
    english: { name: "Angielski", text: "Lekcje 1:1 online. Mam certyfikat TEFL.", ask: "Napisz na WhatsApp w sprawie angielskiego" },
    guitar: { name: "Gitara", text: "Lekcje indywidualne w Warszawie, na Pradze-Północ.", ask: "Napisz na WhatsApp w sprawie gitary" },
  },
  en: {
    label: "For other visitors",
    firms: "For companies",
    students: "For students",
    vector: {
      name: "Vector Digital",
      text: "Process automation and AI for small companies. Audits and implementations on request.",
      ask: "Ask on WhatsApp about an audit",
    },
    english: {
      name: "English",
      text: "1:1 lessons online. I hold a TEFL certificate. The site is in Polish.",
      ask: "Ask on WhatsApp about English",
    },
    guitar: { name: "Guitar", text: "One-to-one lessons in Warsaw, Praga-Północ. The site is in Polish.", ask: "Ask on WhatsApp about guitar" },
  },
});

function offer(locale: Locale, id: Offer["id"]): Offer {
  const { name, text, ask } = TEXT[locale][id];
  const topic = id === "vector" ? "audit" : id;
  return { id, name, text, site: SITES[id], ask: { label: ask, href: waHref(WA_TEXT[topic][locale]) } };
}

const others = (locale: Locale): { label: string; groups: OtherGroup[] } => {
  const { label, firms, students } = TEXT[locale];
  return {
    label,
    groups: [
      { id: "firms", title: firms, offers: [offer(locale, "vector")] },
      { id: "students", title: students, offers: [offer(locale, "english"), offer(locale, "guitar")] },
    ],
  };
};

/** Short ways out for visitors who came for something else than a Product Owner. */
export const OTHERS: Both<ReturnType<typeof others>> = { pl: others("pl"), en: others("en") };
