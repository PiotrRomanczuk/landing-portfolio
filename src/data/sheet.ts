import { SITE_HOST } from "@/lib/site";
import { tidy } from "@/lib/typography";
import { BOARD } from "./board-copy";
import { STRUMMY_URL } from "./contact";
import { PATHS, type Both, type Locale } from "./locale";
import { OTHERS, type OtherLink } from "./others";

/** A small card on the sheet: who it is for, what it is and where it leads. */
export type SheetCard = {
  id: "portfolio" | "cv" | "vector" | "strummy" | "english" | "guitar";
  who: string;
  name: string;
  text: string;
  href: string;
  /** Where it leads, as printed on the card. */
  address: string;
  /** A ready question on WhatsApp. */
  ask?: OtherLink;
};

const TEXT = tidy({
  pl: {
    title: "Mam też inne wizytówki.",
    intro: "Każda dla kogoś innego. Weź swoją.",
    recruiters: "Dla rekruterów",
    portfolio: "Co robię teraz, co będzie dalej i co już za mną.",
    cv: "Jedna strona A4, po polsku i po angielsku.",
    teachers: "Dla nauczycieli gitary",
  },
  en: {
    title: "I carry other cards too.",
    intro: "Each one is for someone else. Take yours.",
    recruiters: "For recruiters",
    portfolio: "What I'm doing now, what comes next and what is behind me.",
    cv: "One A4 page, in English and in Polish.",
    teachers: "For guitar teachers",
  },
});

function sheet(locale: Locale): { title: string; intro: string; cards: SheetCard[] } {
  const { title, intro, recruiters, teachers, portfolio, cv } = TEXT[locale];
  const page = (key: "portfolio" | "cv") => ({ id: key, who: recruiters, href: PATHS[key][locale], address: SITE_HOST + PATHS[key][locale] });
  const [vector, english, guitar] = OTHERS[locale].groups.flatMap(({ title: who, offers }) =>
    offers.map(({ site, ...offer }) => ({ ...offer, who, href: site.href, address: site.label })),
  );
  const { title: name, body: text } = BOARD[locale].cards.strummy;
  const strummy = { id: "strummy" as const, who: teachers, name, text, href: STRUMMY_URL, address: new URL(STRUMMY_URL).host };
  return {
    title,
    intro,
    cards: [{ ...page("portfolio"), name: "Portfolio", text: portfolio }, { ...page("cv"), name: "CV", text: cv }, vector, strummy, english, guitar],
  };
}

/** The other cards, for visitors who came for one thing. */
export const SHEET: Both<ReturnType<typeof sheet>> = { pl: sheet("pl"), en: sheet("en") };
