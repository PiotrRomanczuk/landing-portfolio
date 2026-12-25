import type { ReactNode } from "react";
import type { Locale, PageKey } from "@/data/locale";
import { UI } from "@/data/ui";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function SitePage({ locale, page, children }: { locale: Locale; page: PageKey; children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">
        {UI[locale].skip}
      </a>
      <SiteHeader locale={locale} page={page} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
