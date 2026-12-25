import { CvPage } from "@/components/site/cv/CvPage";
import { CV } from "@/data/cv";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("pl", "cv", CV.pl);

export default function CvPl() {
  return <CvPage locale="pl" />;
}
