import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics } from "@/components/consent/Analytics";
import { CloudflareBeacon } from "@/components/consent/CloudflareBeacon";
import { PATHS, type Locale } from "@/data/locale";
import { gothicVariables } from "@/fonts/gothic";
import "../styles/base.css";
import "../styles/frame.css";
import "../styles/motion.css";

/** The card and the first screen of the portfolio show the same picture. */
const TWINS = JSON.stringify([...Object.values(PATHS.card), ...Object.values(PATHS.portfolio)]);

/**
 * "js" lets styles tell a page with scripts from one without, before anything is painted. "ready" comes once the page
 * stands: from then on links to its sections glide, while a link from another page lands on its section at once.
 * It stands in the head and asks for a style, which makes Chromium read the rules now: whether the new page slides in is decided
 * at its first frame, and a rule not read by then (motion.css) does not count. While the page slides in, a click lands on the
 * picture of the change instead of the page: it ends the change and is passed on to what lies under it.
 * The second half of a double click never opens a link: by then the next page may stand there, with another link in that place.
 * "unfolds" is set on both pages while the card turns into the first screen of the portfolio, or the other way round.
 */
const HAS_SCRIPTS = `(function (root) {
  root.classList.add("js");
  getComputedStyle(root).color;
  addEventListener("load", function () { setTimeout(function () { root.classList.add("ready"); }); });
  addEventListener("click", function (click) { if (click.detail > 1 && click.target.closest && click.target.closest("a")) click.preventDefault(); }, true);
  function isTwin(address) { return ${TWINS}.indexOf(new URL(address).pathname) !== -1; }
  function unfold(other) { root.classList.toggle("unfolds", Boolean(other && other.url && isTwin(other.url) && isTwin(location.href))); }
  addEventListener("pageswap", function (event) { unfold(event.activation && event.activation.entry); });
  addEventListener("pagereveal", function (event) {
    var change = event.viewTransition;
    unfold(change && window.navigation && navigation.activation && navigation.activation.from);
    if (!change) return;
    function pass(click) {
      if (click.target !== root || click.detail > 1) return;
      change.skipTransition();
      requestAnimationFrame(function () {
        var under = document.elementFromPoint(click.clientX, click.clientY);
        if (under) under.click();
      });
    }
    function done() { unfold(); removeEventListener("click", pass); }
    addEventListener("click", pass);
    change.finished.then(done, done);
  });
})(document.documentElement)`;

/** The document around every page of the site. One per language, so that <html lang> is always true. */
export function SiteDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale} className={gothicVariables} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element -- the rule is about the old Pages Router; this is a root layout */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: HAS_SCRIPTS }} />
      </head>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
        <GoogleAnalytics />
        <CloudflareBeacon />
      </body>
    </html>
  );
}
