import { LOG, type Decision } from "@/data/decisions";
import { ANCHORS, PATHS, type Locale } from "@/data/locale";
import "../styles/log.css";
import { Strike } from "./Strike";

/** What was chosen, what was crossed out and what came of it. */
export function DecisionLog({ locale }: { locale: Locale }) {
  const { title, intro, entries, ims } = LOG[locale];
  return (
    <section id={ANCHORS.decisions[locale]} className="log" aria-labelledby="log-title">
      <h2 id="log-title">{title}</h2>
      <p className="big">{intro}</p>
      {entries.map((entry) => (
        <Entry key={entry.id} {...entry} />
      ))}
      <article className="entry band">
        <p className="date">{ims.product}</p>
        <h3>{ims.title}</h3>
        <p>
          {ims.text} <a href={PATHS.ims[locale]}>{ims.more}</a>
        </p>
      </article>
    </section>
  );
}

function Entry({ date, product, title, rows }: Decision) {
  return (
    <article className="entry">
      <p className="date">
        {date} <span className="product">{product}</span>
      </p>
      <h3>{title}</h3>
      <dl>
        {rows.map(({ label, text, struck }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{struck ? <Strike>{text}</Strike> : text}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
