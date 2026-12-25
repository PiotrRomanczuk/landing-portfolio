import { ANCHORS, type Locale } from "@/data/locale";
import { OTHERS } from "@/data/others";

/** Short ways out for visitors who look for something else. */
export function Others({ locale }: { locale: Locale }) {
  const { label, groups } = OTHERS[locale];
  return (
    <aside className="others" aria-label={label}>
      {groups.map(({ id, title, items }) => (
        <section key={id} id={ANCHORS[id][locale]}>
          <h2>{title}</h2>
          <ul>
            {items.map(({ text, links }) => (
              <li key={text}>
                <p>{text}</p>
                <p className="links">
                  {links.map((link) => (
                    <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
                      {link.label}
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
