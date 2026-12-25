import type { Metadata, Viewport } from "next";
import { PATHS, type Locale, type PageKey } from "@/data/locale";
import { SITE_HOST, SITE_URL } from "./site";

export const siteViewport: Viewport = { themeColor: "#ffd500", viewportFit: "cover" };

/** What search engines and messengers are told about a page. Every page exists in both languages. */
export function pageMetadata(locale: Locale, page: PageKey, { title, description }: { title: string; description: string }): Metadata {
  const { pl, en } = PATHS[page];
  const image = { url: `/og/${locale}`, width: 1200, height: 630, alt: title };
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    authors: [{ name: "Piotr Romańczuk" }],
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
