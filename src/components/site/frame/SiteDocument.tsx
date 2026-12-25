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

/**
 * "js" lets styles tell a page with scripts from one without, before anything is painted. "ready" comes once the page
 * stands: from then on links to its sections glide, while a link from another page lands on its section at once.
 * Asking for a style makes Chromium read the rules now: whether the new page slides in is decided at its first frame, and a
 * rule not read by then (motion.css) does not count. While the page slides in, a click lands on the picture of the change
 * instead of the page: it ends the change and is passed on to what lies under it.
 */
const HAS_SCRIPTS = `(function (root) {
  root.classList.add("js");
  getComputedStyle(root).color;
  addEventListener("load", function () { setTimeout(function () { root.classList.add("ready"); }); });
  addEventListener("pagereveal", function (event) {
    var change = event.viewTransition;
    if (!change) return;
    function pass(click) {
      if (click.target !== root) return;
      change.skipTransition();
      requestAnimationFrame(function () {
        var under = document.elementFromPoint(click.clientX, click.clientY);
        if (under) under.click();
      });
    }
    addEventListener("click", pass);
    change.finished.then(function () { removeEventListener("click", pass); });
  });
})(document.documentElement)`;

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
