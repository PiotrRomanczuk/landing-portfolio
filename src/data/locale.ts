export type Locale = "pl" | "en";
export const LOCALES: Locale[] = ["pl", "en"];

/** The same text in both languages, side by side, so a change in one is hard to forget in the other. */
export type Both<T = string> = Record<Locale, T>;

/** Addresses of the pages. Every page exists in both languages. */
export const PATHS = {
  card: { pl: "/", en: "/en" },
  portfolio: { pl: "/portfolio", en: "/en/portfolio" },
  ims: { pl: "/ims", en: "/en/ims" },
  cv: { pl: "/cv", en: "/en/cv" },
} satisfies Record<string, Both>;

export type PageKey = keyof typeof PATHS;

/** Names of the sections that links point at. */
export const ANCHORS = {
  board: { pl: "tablica", en: "board" },
  strummy: { pl: "strummy", en: "strummy" },
  decisions: { pl: "decyzje", en: "decisions" },
  firms: { pl: "dla-firm", en: "for-companies" },
  students: { pl: "dla-uczniow", en: "for-students" },
  contact: { pl: "kontakt", en: "contact" },
} satisfies Record<string, Both>;
