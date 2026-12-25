import { ANCHORS, PATHS, type Locale } from "@/data/locale";
import { IMS } from "@/data/ims";
import { UI } from "@/data/ui";
import "../styles/ims.css";
import { SitePage } from "../frame/SitePage";

/** What is known about IMS, and nothing more: the rest waits for Iliard's consent. */
export function ImsPage({ locale }: { locale: Locale }) {
  const { title, lead, facts, scope, chapters, log, talk } = IMS[locale];
  const home = PATHS.home[locale];
  return (
    <SitePage locale={locale} page="ims">
      <section className="band-top">
        <a className="back" href={home}>
          {UI[locale].back}
        </a>
        <h1>{title}</h1>
        <p className="big">{lead}</p>
        <dl className="facts">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="scope" aria-label={scope.label}>
        <p className="owner">
          <b>{scope.owner}</b> <span>{scope.name}</span>
        </p>
        <ul>
          {scope.areas.map((area) => (
            <li key={area}>{area}</li>
          ))}
        </ul>
      </section>
      {chapters.map(({ title: name, text }, index) => (
        <section key={name} className="chapter">
          <h2>{name}</h2>
          <div className="text">
            {text.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {index === chapters.length - 1 ? (
              <div className="actions">
                <a className="btn solid" href={`${home}#${ANCHORS.decisions[locale]}`}>
                  {log}
                </a>
                <a className="btn" href={`${home}#${ANCHORS.contact[locale]}`}>
                  {talk}
                </a>
              </div>
            ) : null}
          </div>
        </section>
      ))}
    </SitePage>
  );
}
