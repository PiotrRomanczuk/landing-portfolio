import type { Page } from "@playwright/test";
import { CARD as CARD_COPY } from "@/data/card";
import { CV } from "@/data/cv";
import { HERO } from "@/data/hero";
import { IMS } from "@/data/ims";
import type { Locale } from "@/data/locale";

/** Where the site lives. Links in shared previews, in the sitemap and in the saved contact are written with it. */
export const SITE = "https://romanczuk.online";

/** What opens the site: the business card, the sheet of further cards, and the form. */
export const CARD = { pl: "/", en: "/en" } as const;
/** The page with the board, Strummy, the decisions, and the same form. */
export const PORTFOLIO = { pl: "/portfolio", en: "/en/portfolio" } as const;

/** Every page, in Polish and in English. Written out on purpose: an address that changes breaks the links people already have. */
export const PAGES = [
  { ...CARD, copy: CARD_COPY },
  { ...PORTFOLIO, copy: HERO },
  { pl: "/ims", en: "/en/ims", copy: IMS },
  { pl: "/cv", en: "/en/cv", copy: CV },
];
export const ALL_PAGES = PAGES.flatMap(({ copy, ...paths }) =>
  (["pl", "en"] as const).map((locale: Locale) => ({ path: paths[locale], locale, title: copy[locale].title })),
);
/** An address that does not exist. */
export const LOST = "/there-is-no-such-page";

/** The form at the end of the card and of the portfolio is folded; some tests have to see it as well. */
export const openDetails = (page: Page) => page.evaluate(() => document.querySelectorAll("details").forEach((details) => (details.open = true)));
