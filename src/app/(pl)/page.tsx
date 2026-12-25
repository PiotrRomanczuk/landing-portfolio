import { HomePage } from "@/components/site/home/HomePage";
import { HERO } from "@/data/hero";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("pl", "home", HERO.pl);

/** The board opens on today's date, so the page is made again every hour. */
export const revalidate = 3600;

export default function HomePl() {
  return <HomePage locale="pl" />;
}
