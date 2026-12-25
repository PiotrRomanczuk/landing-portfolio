import type { ReactNode } from "react";
import { SiteDocument } from "@/components/site/frame/SiteDocument";

export { siteViewport as viewport } from "@/lib/page-metadata";

export default function LayoutPl({ children }: { children: ReactNode }) {
  return <SiteDocument locale="pl">{children}</SiteDocument>;
}
