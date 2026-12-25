import { PortfolioPage } from "@/components/site/portfolio/PortfolioPage";
import { HERO } from "@/data/hero";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("en", "portfolio", HERO.en);

/** The board opens on today's date, so the page is made again every hour. */
export const revalidate = 3600;

export default function PortfolioEn() {
  return <PortfolioPage locale="en" />;
}
