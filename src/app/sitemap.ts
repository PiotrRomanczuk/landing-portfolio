import type { MetadataRoute } from "next";
import { LOCALES, PATHS } from "@/data/locale";
import { SITE_URL } from "@/lib/site";

/** Every page in both languages, each pointing at its twin. */
export default function sitemap(): MetadataRoute.Sitemap {
  const address = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);
  return Object.values(PATHS).flatMap((path) =>
    LOCALES.map((locale) => ({
      url: address(path[locale]),
      alternates: { languages: { pl: address(path.pl), en: address(path.en) } },
    })),
  );
}
