import { CvPage } from "@/components/site/cv/CvPage";
import { CV } from "@/data/cv";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("en", "cv", CV.en);

export default function CvEn() {
  return <CvPage locale="en" />;
}
