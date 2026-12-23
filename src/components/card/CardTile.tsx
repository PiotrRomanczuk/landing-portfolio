import Link from "next/link";
import type { CardCopy, CardLink, CardTile as Tile } from "@/data/card";
import { CardVisual } from "./CardVisual";

type Variant = "lead" | "portfolio" | "strummy" | "more";

/** The first number in the proof line counts up when it scrolls into view (cardScroll); the text itself stays whole. */
function Proof({ text }: { text: string }) {
  const match = /\d[\d,]*/.exec(text);
  if (!match) return <p className="card-proof">{text}</p>;
  const end = match.index + match[0].length;
  return (
    <p className="card-proof">
      {text.slice(0, match.index)}
      <span className="card-count" data-to={match[0].replace(/,/g, "")}>
        {match[0]}
      </span>
      {text.slice(end)}
    </p>
  );
}

function TileLink({ link, className: base }: { link: CardLink; className: string }) {
  const className = link.quiet ? `${base} quiet` : base;
  if (link.href.endsWith(".pdf")) {
    return (
      <a className={className} href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label} ↗
      </a>
    );
  }
  if (link.href.startsWith("/")) {
    return (
      <Link className={className} href={link.href}>
        {link.label} →
      </Link>
    );
  }
  const isExternal = link.href.startsWith("http");
  return (
    <a className={className} href={link.href} {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {link.label} {isExternal ? "↗" : "→"}
    </a>
  );
}

/**
 * One destination on the card: a full-width row between two guitar strings, text on the left and a small
 * picture on the right. "lead" is the dark Vector Digital row, "more" the two tutoring rows.
 */
export function CardTile({
  tile,
  variant,
  visuals,
  footer,
}: {
  tile: Tile;
  variant: Variant;
  visuals: CardCopy["visuals"];
  footer?: React.ReactNode;
}) {
  const linkClass = variant === "lead" ? "card-btn" : "card-link";

  return (
    <article className={`card-tile ${variant}`} aria-labelledby={`tile-${tile.id}`}>
      {variant === "lead" ? <div className="card-sheet" aria-hidden="true" /> : null}
      <div className="card-row">
        <div className="card-text">
          <div className="card-tile-head">
            <span className="card-eyebrow">{tile.eyebrow}</span>
            {variant === "portfolio" ? <span className="card-chip">EN</span> : null}
          </div>
          <h2 id={`tile-${tile.id}`}>
            <span>{tile.title}</span>
          </h2>
          <p className="card-body">{tile.body}</p>
          {tile.proof ? <Proof text={tile.proof} /> : null}
          {tile.status ? (
            <p className="card-live">
              <span className="card-live-dot" aria-hidden="true" />
              {tile.status}
            </p>
          ) : null}
          <div className="card-tile-links">
            {tile.links.map((link) => (
              <TileLink key={link.href} link={link} className={linkClass} />
            ))}
          </div>
          {footer}
        </div>
        <CardVisual id={tile.id} visuals={visuals} />
      </div>
    </article>
  );
}
