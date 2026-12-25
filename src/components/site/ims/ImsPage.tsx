import { ANCHORS, PATHS, type Locale } from "@/data/locale";
import { IMS } from "@/data/ims";
import { UI } from "@/data/ui";
import "../styles/ims.css";
import { SitePage } from "../frame/SitePage";

/** What is known about IMS, and nothing more: the rest waits for Iliard's consent. */
export function ImsPage({ locale }: { locale: Locale }) {
  const { title, lead, scope, chapters, log, talk } = IMS[locale];
  const portfolio = PATHS.portfolio[locale];
  return (
    <SitePage locale={locale} page="ims">
      <section className="band-top">
        <a className="back" href={portfolio}>
          {UI[locale].toPortfolio}
        </a>
        <h1>{title}</h1>
        <p className="big">{lead}</p>
      </section>
      <section className="scope" aria-label={scope.label}>
        <div className="owner">
          <h2>{scope.owner}</h2>
          <p>{scope.who}</p>
          <p>{scope.whole}</p>
        </div>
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
                <a className="btn solid" href={`${portfolio}#${ANCHORS.decisions[locale]}`}>
                  {log}
                </a>
                <a className="btn" href={`${portfolio}#${ANCHORS.contact[locale]}`}>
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
