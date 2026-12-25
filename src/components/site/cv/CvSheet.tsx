import { CONTACT, FULL_NAME, GITHUB_URL, mailHref, telHref } from "@/data/contact";
import { CV, type CvEntry } from "@/data/cv";
import { PATHS, type Locale } from "@/data/locale";
import { SITE_HOST, SITE_URL } from "@/lib/site";

/** One A4 sheet. Printed as it is by scripts/generate-cv-pdf.mjs. */
export function CvSheet({ locale }: { locale: Locale }) {
  const { role, summary, now, path, skills, learning } = CV[locale];
  const home = locale === "pl" ? "" : PATHS.card[locale];
  return (
    <article className="sheet">
      <header>
        <h1>{FULL_NAME}</h1>
        <p className="role">{role}</p>
        <p className="reach">
          <span>{CONTACT.city[locale]}</span>
          <a href={telHref}>{CONTACT.phoneDisplay}</a>
          <a href={mailHref}>{CONTACT.email}</a>
          <a href={SITE_URL + home}>{SITE_HOST + home}</a>
          <a href={GITHUB_URL}>{GITHUB_URL.replace("https://", "")}</a>
        </p>
        <p className="summary">{summary}</p>
      </header>
      <section>
        <h2>{now.title}</h2>
        <div>
          {now.entries.map((entry) => (
            <Job key={entry.title} entry={entry} isFirst />
          ))}
        </div>
      </section>
      <section>
        <h2>{path.title}</h2>
        <div>
          {path.entries.map((entry) => (
            <Job key={entry.title} entry={entry} />
          ))}
        </div>
      </section>
      <section className="brief">
        <h2>{skills.title}</h2>
        <p>{skills.text}</p>
      </section>
      <section className="brief">
        <h2>{learning.title}</h2>
        <div>
          {learning.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>
    </article>
  );
}

function Job({ entry, isFirst = false }: { entry: CvEntry; isFirst?: boolean }) {
  const { when, title, text, link } = entry;
  return (
    <div className={isFirst ? "job first" : "job"}>
      <h3>{title}</h3>
      {/* Shown before the title, but it follows it here: whoever goes from heading to heading gets the date of the right job. */}
      <p className="when">{when}</p>
      {text ? (
        <p>
          {/* The space belongs to the text: a space of its own gets lost in the PDF. */}
          {link ? `${text} ` : text}
          {link ? <a href={link.href}>{link.label}</a> : null}
        </p>
      ) : null}
    </div>
  );
}
