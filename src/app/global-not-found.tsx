import type { Metadata } from "next";
import { SiteDocument } from "@/components/site/frame/SiteDocument";
import "@/components/site/styles/not-found.css";
import { PATHS } from "@/data/locale";
import { SITE_HOST } from "@/lib/site";

export const metadata: Metadata = { title: `404 | ${SITE_HOST}`, robots: { index: false } };

/** One page for every wrong address, so it speaks both languages. */
export default function NotFound() {
  return (
    <SiteDocument locale="pl">
      <main className="lost">
        <h1>404</h1>
        <p>
          Tej strony nie ma ani za mną, ani teraz, ani w planach. <a href={PATHS.home.pl}>Wróć na stronę główną</a>
        </p>
        <p lang="en">
          This page is not done, not now and not planned. <a href={PATHS.home.en}>Go to the home page</a>
        </p>
      </main>
    </SiteDocument>
  );
}
