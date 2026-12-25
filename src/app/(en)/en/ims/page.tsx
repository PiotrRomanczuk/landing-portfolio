import { ImsPage } from "@/components/site/ims/ImsPage";
import { IMS } from "@/data/ims";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("en", "ims", IMS.en);

export default function ImsEn() {
  return <ImsPage locale="en" />;
}
