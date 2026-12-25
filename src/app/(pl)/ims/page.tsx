import { ImsPage } from "@/components/site/ims/ImsPage";
import { IMS } from "@/data/ims";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("pl", "ims", IMS.pl);

export default function ImsPl() {
  return <ImsPage locale="pl" />;
}
