import { ANCHORS, PATHS, type Locale, type PageKey } from "@/data/locale";
import { UI } from "@/data/ui";
import { SITE_HOST } from "@/lib/site";

/** Plain links on purpose: the browser itself opens the page, and its view transition slides the new sheet in. */
export function SiteHeader({ locale, page }: { locale: Locale; page: PageKey }) {
  const { mainNav, nav, switchTo } = UI[locale];
  const other: Locale = locale === "pl" ? "en" : "pl";
  const home = PATHS.home[locale];
  const section = (name: keyof typeof ANCHORS) => `${page === "home" ? "" : home}#${ANCHORS[name][locale]}`;
  const here = (key: PageKey) => (key === page ? "page" : undefined);

  return (
    <header className="top">
      <a className="brand" href={home} aria-current={here("home")}>
        {SITE_HOST}
      </a>
      <nav aria-label={mainNav}>
        <a className="wide-only" href={section("board")}>
          {nav.board}
        </a>
        <a className="wide-only" href={section("strummy")}>
          Strummy
        </a>
        <a className="wide-only" href={section("decisions")}>
          {nav.decisions}
        </a>
        <a href={PATHS.ims[locale]} aria-current={here("ims")}>
          IMS
        </a>
        <a href={PATHS.cv[locale]} aria-current={here("cv")}>
          CV
        </a>
        <a href={section("contact")}>{nav.contact}</a>
      </nav>
      <a className="lang" href={PATHS[page][other]} hrefLang={other} lang={other} title={switchTo.title}>
        {switchTo.label}
      </a>
    </header>
  );
}
