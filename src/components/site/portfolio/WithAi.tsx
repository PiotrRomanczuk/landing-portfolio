import { AI } from "@/data/ai";
import { ANCHORS, type Locale } from "@/data/locale";
import "../styles/ai.css";

/** How he builds: since when, with which models, and what came of it. */
export function WithAi({ locale }: { locale: Locale }) {
  const { title, lead, steps, models, home, proof, link } = AI[locale];
  return (
    <section id={ANCHORS.ai[locale]} className="with-ai" aria-labelledby="ai-title">
      <h2 id="ai-title">{title}</h2>
      <p className="big">{lead}</p>
      <ol className="steps">
        {steps.map(({ when, text }) => (
          <li key={when}>
            <h3>{when}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <dl className="models">
        {models.map(({ label, names }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{names}</dd>
          </div>
        ))}
      </dl>
      <article className="home-server">
        <div>
          <h3>{home.title}</h3>
          <p>{home.text}</p>
        </div>
        <dl>
          {home.facts.map(({ label, text }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </article>
      <p className="proof">
        {proof} <a href={`#${ANCHORS.strummy[locale]}`}>{link}</a>
      </p>
    </section>
  );
}
