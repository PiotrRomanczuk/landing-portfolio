import { CV_PDF, mailHref, telHref, WA_TEXT, waHref } from "@/data/contact";
import { CV } from "@/data/cv";
import { PATHS, type Locale } from "@/data/locale";
import { UI } from "@/data/ui";
import "../styles/cv.css";
import { SitePage } from "../frame/SitePage";
import { CvSheet } from "./CvSheet";

/** The CV to read, to download and to answer. */
export function CvPage({ locale }: { locale: Locale }) {
  const { note, other } = CV[locale];
  const ui = UI[locale];
  const otherLocale: Locale = locale === "pl" ? "en" : "pl";
  return (
    <SitePage locale={locale} page="cv">
      <div className="cv">
        <div className="cv-bar">
          <a className="back" href={PATHS.card[locale]}>
            {ui.back}
          </a>
          <div className="actions">
            <a className="btn solid" href={CV_PDF[locale]} download>
              {ui.cv}
            </a>
            <a className="btn" href={mailHref}>
              {ui.email}
            </a>
            <a className="btn" href={waHref(WA_TEXT.general[locale])} target="_blank" rel="noopener noreferrer">
              {ui.whatsapp}
            </a>
            <a className="btn touch-only" href={telHref}>
              {ui.call}
            </a>
          </div>
          <p className="note">
            {note}{" "}
            <a href={CV_PDF[otherLocale]} hrefLang={otherLocale} lang={otherLocale} download>
              {other}
            </a>
          </p>
        </div>
        <CvSheet locale={locale} />
      </div>
    </SitePage>
  );
}
