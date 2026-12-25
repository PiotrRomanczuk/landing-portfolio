import Image from "next/image";
import portrait from "@/assets/portrait-cut.webp";
import { CARD } from "@/data/card";
import CODES from "@/data/card-qr.json";
import { CONTACT } from "@/data/contact";
import { HERO } from "@/data/hero";
import type { Locale } from "@/data/locale";
import { SITE_HOST } from "@/lib/site";

/** Both sides of the card. The same markup is the picture on the screen and the file for the printer (npm run card). */
export function BusinessCard({ locale }: { locale: Locale }) {
  const { role, place, back, code } = CARD[locale];
  const { size, path } = CODES[locale];
  return (
    <div className="turner">
      <div className="side recto">
        <h1>
          <span>{CONTACT.firstName}</span> <span>{CONTACT.lastName}</span>
        </h1>
        <p className="role">{role}</p>
        <p className="where">
          <span className="on-screen">{place}</span>
          <span className="on-paper">{SITE_HOST}</span>
        </p>
        <div className="drawing">
          <Image src={portrait} alt={HERO[locale].portrait} sizes="(max-aspect-ratio: 1/1) 100vw, 60vw" preload fetchPriority="high" />
        </div>
      </div>
      <div className="side verso">
        <dl>
          <div>
            <dt>{back.phone}</dt>
            <dd>{CONTACT.phoneDisplay}</dd>
          </div>
          <div>
            <dt>{back.email}</dt>
            <dd>{CONTACT.email}</dd>
          </div>
          <div>
            <dt>{back.site}</dt>
            <dd>{SITE_HOST}</dd>
          </div>
        </dl>
        <p className="scan">
          <span>{back.scan}</span> <b>{back.save}</b>
        </p>
        <svg className="code" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={code} shapeRendering="crispEdges">
          <path d={path} />
        </svg>
      </div>
    </div>
  );
}
