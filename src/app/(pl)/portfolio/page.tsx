import { PortfolioPage } from "@/components/site/portfolio/PortfolioPage";
import { HERO } from "@/data/hero";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("pl", "portfolio", HERO.pl);

/** The board opens on today's date, so the page is made again every hour. */
export const revalidate = 3600;

export default function PortfolioPl() {
  return <PortfolioPage locale="pl" />;
}
