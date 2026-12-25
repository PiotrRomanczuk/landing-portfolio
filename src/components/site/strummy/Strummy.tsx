import { STRUMMY_URL } from "@/data/contact";
import { ANCHORS, type Locale } from "@/data/locale";
import { STRUMMY, STRUMMY_REPO_URL } from "@/data/strummy";
import "../styles/strummy.css";
import { StrummyTour } from "./StrummyTour";

/** The owner's own product: what it is for, what it consists of, and the real screens of its parts. */
export function Strummy({ locale }: { locale: Locale }) {
  const copy = STRUMMY[locale];
  return (
    <section id={ANCHORS.strummy[locale]} className="strummy" aria-labelledby="strummy-title">
      <div className="about">
        <h2 id="strummy-title">{copy.title}</h2>
        {copy.about.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <p className="links">
          <a href={STRUMMY_URL} target="_blank" rel="noopener noreferrer">
            strummy.online
          </a>
          <a href={STRUMMY_REPO_URL} target="_blank" rel="noopener noreferrer">
            {copy.repo}
          </a>
        </p>
      </div>
      <StrummyTour copy={copy} />
    </section>
  );
}
