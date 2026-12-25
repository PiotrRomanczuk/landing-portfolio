import { CARD } from "@/data/card";
import { mailHref, telHref, VCARD, WA_TEXT, waHref } from "@/data/contact";
import { PATHS, type Locale } from "@/data/locale";
import { outside } from "@/lib/links";

/** The strip under the card: every way to reach him, the button that turns the card, and the way on. */
export function Ways({ locale }: { locale: Locale }) {
  const { waysLabel, ways } = CARD[locale];
  const links = { whatsapp: waHref(WA_TEXT.general[locale]), call: telHref, email: mailHref, save: VCARD, portfolio: PATHS.portfolio[locale] };
  const link = (id: keyof typeof links) => (
    <a className={id} href={links[id]} {...outside(links[id])}>
      <Way {...ways[id]} />
    </a>
  );
  return (
    <nav className="ways" aria-label={waysLabel}>
      {link("whatsapp")}
      {link("call")}
      {link("email")}
      {link("save")}
      <button className="turn" type="button" aria-pressed="false">
        <Way {...ways.turn} />
      </button>
      {link("portfolio")}
    </nav>
  );
}

function Way({ name, note }: { name: string; note: string }) {
  return (
    <>
      <b>{name}</b> <span>{note}</span>
    </>
  );
}
