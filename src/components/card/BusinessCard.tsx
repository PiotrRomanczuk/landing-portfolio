import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { CARD, CONTACT, GITHUB_URL, IS_VECTOR_SOON, LINKEDIN_URL, mailHref, type CardTile as Tile, type Locale } from "@/data/card";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { CardActions } from "./CardActions";
import { CardMessageForm } from "./CardMessageForm";
import { CardMotion } from "./CardMotion";
import { CardString } from "./CardString";
import { CardTile } from "./CardTile";
import "./card.css";

const LOCALES: { code: Locale; href: string }[] = [
  { code: "pl", href: "/" },
  { code: "en", href: "/en" },
];

function LangSwitch({ locale, label }: { locale: Locale; label: string }) {
  return (
    <nav className="card-lang" aria-label={label}>
      {LOCALES.map(({ code, href }) => (
        <Link key={code} href={href} hrefLang={code} aria-current={code === locale ? "page" : undefined}>
          {code.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}

export function BusinessCard({ locale }: { locale: Locale }) {
  const copy = CARD[locale];
  const fullName = `${CONTACT.firstName} ${CONTACT.lastName}`;
  const soon = IS_VECTOR_SOON ? (
    <div className="card-soon">
      <span className="card-soon-dot" aria-hidden="true" />
      <strong>{copy.soon}</strong>
      <span>{copy.soonText}</span>
    </div>
  ) : null;

  const tiles: { tile: Tile; variant: "lead" | "portfolio" | "strummy" | "more" }[] = [
    { tile: copy.lead, variant: "lead" },
    { tile: copy.portfolio, variant: "portfolio" },
    { tile: copy.strummy, variant: "strummy" },
    ...copy.more.map((tile) => ({ tile, variant: "more" as const })),
  ];

  return (
    <div className="card-root" lang={locale}>
      <CardMotion />
      <noscript>
        <style>{".card-root * { visibility: visible !important; animation: none !important; }"}</style>
      </noscript>
      <div className="card-wrap">
        <header className="card-top">
          <Link className="card-home" href={locale === "pl" ? "/" : "/en"}>
            romanczuk.online
          </Link>
          <LangSwitch locale={locale} label={copy.langLabel} />
        </header>
      </div>

      <main>
        <div className="card-wrap">
          <section className="card-profile" aria-label={fullName}>
            <h1 className="card-name" aria-label={fullName}>
              <span className="card-word">{CONTACT.firstName}</span> <span className="card-word">{CONTACT.lastName}</span>
            </h1>
            <div className="card-photo">
              <Image src="/portrait.jpg" alt={fullName} width={728} height={1092} sizes="(min-width: 900px) 380px, 180px" priority />
            </div>
            <div className="card-about">
              <p className="card-role">{copy.role}</p>
              <p className="card-intro">{copy.intro}</p>
            </div>
            <CardActions copy={copy} />
          </section>
        </div>

        <section className="card-tiles" aria-label={copy.tilesLabel}>
          <CardString gauge={0} />
          {tiles.map(({ tile, variant }, i) => (
            <Fragment key={tile.id}>
              <CardTile tile={tile} variant={variant} visuals={copy.visuals} footer={variant === "lead" ? soon : null} />
              <CardString gauge={i + 1} />
            </Fragment>
          ))}
        </section>

        <div className="card-wrap">
          <CardMessageForm copy={copy.form} lang={locale} waText={copy.waDefault} />
        </div>
      </main>

      <div className="card-wrap">
        <footer className="card-foot">
          <a className="mono" href={mailHref()}>
            {CONTACT.email}
          </a>
          <span>{copy.city}</span>
          {LINKEDIN_URL ? (
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
          ) : null}
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
          <CookieSettingsButton label={copy.cookieSettings} className="card-cookie" />
        </footer>
      </div>
    </div>
  );
}
