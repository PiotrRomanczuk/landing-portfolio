import Image from "next/image";
import portrait from "@/assets/portrait-cut.webp";
import { CONTACT, CV_PDF, mailHref, telHref, VCARD, WA_TEXT, waHref } from "@/data/contact";
import { ANCHORS, type Locale } from "@/data/locale";
import { TALK } from "@/data/talk";
import { UI } from "@/data/ui";
import "../styles/talk.css";
import { CopyButton } from "./CopyButton";
import { MessageForm } from "./MessageForm";
import { Strings } from "./Strings";

/** The end of the page: every way to get in touch, the shortest first. */
export function Talk({ locale }: { locale: Locale }) {
  const { strings, title, who, form } = TALK[locale];
  const ui = UI[locale];
  const wa = waHref(WA_TEXT.general[locale]);

  return (
    <section id={ANCHORS.contact[locale]} className="talk" aria-labelledby="talk-title">
      <Strings />
      <p className="hint">{strings}</p>
      <h2 id="talk-title">{title}</h2>
      <p className="who">{who}</p>
      <div className="actions">
        <a className="btn solid" href={wa} target="_blank" rel="noopener noreferrer">
          {ui.whatsapp}
        </a>
        <a className="btn" href={mailHref}>
          {ui.email}
        </a>
        <a className="btn touch-only" href={telHref}>
          {ui.call}
        </a>
        <a className="btn touch-only" href={VCARD}>
          {ui.save}
        </a>
        <a className="btn" href={CV_PDF[locale]} download>
          {ui.cv}
        </a>
      </div>
      <dl className="copies mouse-only">
        <div>
          <dt>{ui.emailLabel}</dt>
          <dd>{CONTACT.email}</dd>
          <dd>
            <CopyButton value={CONTACT.email} what={ui.emailLabel} label={ui.copy} done={ui.copied} />
          </dd>
        </div>
        <div>
          <dt>{ui.phoneLabel}</dt>
          <dd>{CONTACT.phoneDisplay}</dd>
          <dd>
            <CopyButton value={CONTACT.phone} what={ui.phoneLabel} label={ui.copy} done={ui.copied} />
          </dd>
        </div>
      </dl>
      <MessageForm copy={form} locale={locale} whatsapp={wa} />
      <div className="listener">
        <Image src={portrait} alt="" sizes="(max-width: 1199px) 1px, 29vw" />
      </div>
    </section>
  );
}
