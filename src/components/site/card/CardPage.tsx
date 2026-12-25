import type { Locale } from "@/data/locale";
import { entranceScript } from "@/lib/motion/entrance";
import "../styles/leaf.css";
import "../styles/desk.css";
import "../styles/unfold.css";
import { ConsentStrip } from "../consent/ConsentStrip";
import { PersonData } from "../frame/PersonData";
import { SitePage } from "../frame/SitePage";
import { Talk } from "../talk/Talk";
import { BusinessCard } from "./BusinessCard";
import { CardSheet } from "./CardSheet";
import { CardStage } from "./CardStage";
import { Ways } from "./Ways";

/** What opens romanczuk.online: the card on a white desk with every way to reach him, and under it the way for each visitor. */
export function CardPage({ locale }: { locale: Locale }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: entranceScript() }} />
      <PersonData />
      <SitePage locale={locale} page="card">
        <CardStage>
          <div className="desk">
            <div className="leaf cut">
              <BusinessCard locale={locale} />
            </div>
          </div>
          <Ways locale={locale} />
        </CardStage>
        {/* The consent strip sticks to the window only within this part. */}
        <div>
          <CardSheet locale={locale} />
          <ConsentStrip locale={locale} />
        </div>
        <Talk locale={locale} />
      </SitePage>
    </>
  );
}
