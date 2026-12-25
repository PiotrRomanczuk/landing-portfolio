import type { Locale } from "@/data/locale";
import { todayInWarsaw } from "@/lib/board/time";
import { entranceScript } from "@/lib/motion/entrance";
import { Board } from "../board/Board";
import { ConsentStrip } from "../consent/ConsentStrip";
import { PersonData } from "../frame/PersonData";
import { SitePage } from "../frame/SitePage";
import { Strummy } from "../strummy/Strummy";
import { Talk } from "../talk/Talk";
import { DecisionLog } from "./DecisionLog";
import { Hero } from "./Hero";
import { Others } from "./Others";
import "../styles/unfold.css";

export function PortfolioPage({ locale }: { locale: Locale }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: entranceScript({ hasDate: true }) }} />
      <PersonData />
      <SitePage locale={locale} page="portfolio">
        <Hero locale={locale} />
        <Board locale={locale} today={todayInWarsaw()} />
        {/* The consent strip sticks to the window only within this part. */}
        <div>
          <Strummy locale={locale} />
          <DecisionLog locale={locale} />
          <Others locale={locale} />
          <ConsentStrip locale={locale} />
        </div>
        <Talk locale={locale} />
      </SitePage>
    </>
  );
}
