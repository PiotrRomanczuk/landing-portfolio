import { CardPage } from "@/components/site/card/CardPage";
import { CARD } from "@/data/card";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("en", "card", CARD.en);

export default function CardEn() {
  return <CardPage locale="en" />;
}
