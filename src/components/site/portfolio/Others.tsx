import { ANCHORS, type Locale } from "@/data/locale";
import { OTHERS } from "@/data/others";
import { NEW_TAB } from "@/lib/links";

/** Short ways out for visitors who look for something else. */
export function Others({ locale }: { locale: Locale }) {
  const { label, groups } = OTHERS[locale];
  return (
    <aside className="others" aria-label={label}>
      {groups.map(({ id, title, offers }) => (
        <section key={id} id={ANCHORS[id][locale]}>
          <h2>{title}</h2>
          <ul>
            {offers.map(({ id: offer, name, text, site, ask }) => (
              <li key={offer}>
                <p>
                  <b>{name}.</b> {text}
                </p>
                <p className="links">
                  {[site, ask].map(({ label: words, href }) => (
                    <a key={href} href={href} {...NEW_TAB}>
                      {words}
                    </a>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </aside>
  );
}
