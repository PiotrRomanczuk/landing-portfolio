import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics } from "@/components/consent/Analytics";
import { CloudflareBeacon } from "@/components/consent/CloudflareBeacon";
import type { Locale } from "@/data/locale";
import { gothicVariables } from "@/fonts/gothic";
import "../styles/base.css";
import "../styles/frame.css";
import "../styles/motion.css";

/** Lets styles tell a page with scripts from one without, before anything is painted. */
const HAS_SCRIPTS = `document.documentElement.classList.add("js")`;

/** The document around every page of the site. One per language, so that <html lang> is always true. */
export function SiteDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale} className={gothicVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: HAS_SCRIPTS }} />
        {children}
        <Analytics />
        <SpeedInsights />
        <GoogleAnalytics />
        <CloudflareBeacon />
      </body>
    </html>
  );
}
