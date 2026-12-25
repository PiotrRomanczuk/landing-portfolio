import Image from "next/image";
import portrait from "@/assets/portrait-cut.webp";
import { CONTACT, CV_PDF, mailHref, telHref, VCARD, WA_TEXT, waHref } from "@/data/contact";
import { HERO } from "@/data/hero";
import type { Locale } from "@/data/locale";
import { UI } from "@/data/ui";
import "../styles/hero.css";

/** The first screen: who and where, what now, how to reach. With the date axis under it, it fills the window. */
export function Hero({ locale }: { locale: Locale }) {
  const { role, lead, more, portrait: alt } = HERO[locale];
  const ui = UI[locale];
  return (
    <section className="hero">
      <i className="rule" />
      <h1>
        <span>{CONTACT.firstName}</span> <span>{CONTACT.lastName}</span>
      </h1>
      <i className="rule r2" />
      <div className="role">
        <p>{role}</p>
        <p className="city">{CONTACT.city[locale]}</p>
      </div>
      <i className="rule r3" />
      <div className="lead">
        <p>{lead}</p>
        <p className="more">{more}</p>
      </div>
      <div className="actions">
        <a className="btn solid" href={CV_PDF[locale]} download>
          {ui.cv}
        </a>
        <a className="btn wa" href={waHref(WA_TEXT.general[locale])} target="_blank" rel="noopener noreferrer">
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
      </div>
      <div className="portrait">
        <Image src={portrait} alt={alt} sizes="(max-width: 860px) 87vw, 50vw" preload fetchPriority="high" />
      </div>
    </section>
  );
}
