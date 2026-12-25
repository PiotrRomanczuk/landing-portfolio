import type { Metadata, Viewport } from "next";
import { PATHS, type Locale, type PageKey } from "@/data/locale";
import { SITE_HOST, SITE_URL } from "./site";

export const siteViewport: Viewport = { themeColor: "#ffd500", viewportFit: "cover" };

const NAME = "Piotr Romańczuk";

/** What search engines and messengers are told about a page. Every page exists in both languages. */
export function pageMetadata(locale: Locale, page: PageKey, copy: { title: string; description: string }): Metadata {
  const { pl, en } = PATHS[page];
  const { description } = copy;
  // A tab or a search result has to say whose page it is.
  const title = copy.title.includes(NAME) ? copy.title : `${copy.title}, ${NAME}`;
  const image = { url: `/og/${locale}`, width: 1200, height: 630, alt: title };
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    authors: [{ name: NAME }],
    alternates: { canonical: PATHS[page][locale], languages: { pl, en, "x-default": pl } },
    openGraph: {
      title,
      description,
      url: PATHS[page][locale],
      siteName: SITE_HOST,
      locale: locale === "pl" ? "pl_PL" : "en_US",
      type: "profile",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    formatDetection: { telephone: false },
    appleWebApp: { title: "Romańczuk" },
  };
}
