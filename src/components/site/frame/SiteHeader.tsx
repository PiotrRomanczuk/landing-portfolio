import { ANCHORS, PATHS, type Locale, type PageKey } from "@/data/locale";
import { UI } from "@/data/ui";
import { SITE_HOST } from "@/lib/site";

/** Plain links on purpose: the browser itself opens the page, and its view transition slides the new sheet in. */
export function SiteHeader({ locale, page }: { locale: Locale; page: PageKey }) {
  const { mainNav, nav, switchTo } = UI[locale];
  const other: Locale = locale === "pl" ? "en" : "pl";
  const isPortfolio = page === "portfolio";
  const here = (key: PageKey) => (key === page ? "page" : undefined);
  const section = (name: keyof typeof ANCHORS) => `#${ANCHORS[name][locale]}`;
  // The card and the portfolio both end with the contact. From the other pages it is the one of the card.
  const contact = isPortfolio || page === "card" ? section("contact") : PATHS.card[locale] + section("contact");

  return (
    <header className="top">
      <a className="brand" href={PATHS.card[locale]} aria-current={here("card")}>
        {SITE_HOST}
      </a>
      <nav aria-label={mainNav}>
        {isPortfolio ? (
          <>
            <a className="wide-only" href={section("board")}>
              {nav.board}
            </a>
            <a className="wide-only" href={section("strummy")}>
              Strummy
            </a>
            <a className="wide-only" href={section("decisions")}>
              {nav.decisions}
            </a>
          </>
        ) : (
          <a href={PATHS.portfolio[locale]}>Portfolio</a>
        )}
        {/* On a phone there is room for three: the portfolio leads on to IMS, and the other pages have contact buttons of their own. */}
        <a className={isPortfolio ? undefined : "wide-only"} href={PATHS.ims[locale]} aria-current={here("ims")}>
          IMS
        </a>
        <a href={PATHS.cv[locale]} aria-current={here("cv")}>
          CV
        </a>
        <a className={isPortfolio ? undefined : "wide-only"} href={contact}>
          {nav.contact}
        </a>
      </nav>
      <a className="lang" href={PATHS[page][other]} hrefLang={other} lang={other} title={switchTo.title}>
        {switchTo.label}
      </a>
    </header>
  );
}
