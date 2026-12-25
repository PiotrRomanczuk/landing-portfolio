import { CardPage } from "@/components/site/card/CardPage";
import { CARD } from "@/data/card";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("pl", "card", CARD.pl);

export default function CardPl() {
  return <CardPage locale="pl" />;
}
