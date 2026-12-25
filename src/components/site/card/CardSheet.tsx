import type { Locale } from "@/data/locale";
import { SHEET } from "@/data/sheet";
import { NEW_TAB, outside } from "@/lib/links";
import "../styles/sheet.css";

/** The other cards, side by side between their crop marks as they come from the press: one for each kind of visitor. */
export function CardSheet({ locale }: { locale: Locale }) {
  const { title, intro, cards } = SHEET[locale];
  return (
    <section className="card-sheet" aria-labelledby="sheet-title">
      <h2 id="sheet-title">{title}</h2>
      <p className="big">{intro}</p>
      <ul>
        {cards.map(({ id, who, name, text, href, address, ask }) => (
          <li key={id} className="cut">
            <p className="who">{who}</p>
            <h3>
              <a href={href} {...outside(href)}>
                {name}
              </a>
            </h3>
            <p>{text}</p>
            <p className="ends">
              <span>{address}</span>
              {ask ? (
                <a href={ask.href} aria-label={ask.label} {...NEW_TAB}>
                  WhatsApp
                </a>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
