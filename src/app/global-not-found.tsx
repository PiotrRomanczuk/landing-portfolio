import type { Metadata } from "next";
import { SiteDocument } from "@/components/site/frame/SiteDocument";
import "@/components/site/styles/not-found.css";
import { COLUMNS } from "@/data/board";
import { BOARD } from "@/data/board-copy";
import { PATHS } from "@/data/locale";
import { UI } from "@/data/ui";
import { SITE_HOST } from "@/lib/site";

export const metadata: Metadata = { title: `404 | ${SITE_HOST}`, robots: { index: false } };

/** One page for every wrong address, so it speaks both languages: the board, and nothing on it. */
export default function NotFound() {
  return (
    <SiteDocument locale="pl">
      <main className="lost">
        <ul className="lanes" aria-hidden="true">
          {COLUMNS.map((column) => (
            <li key={column} className={column}>
              {BOARD.pl.columns[column]} <span lang="en">{BOARD.en.columns[column]}</span>
            </li>
          ))}
        </ul>
        <h1>404</h1>
        <p>
          {UI.pl.lost} <a href={PATHS.home.pl}>{UI.pl.back}</a>
        </p>
        <p lang="en">
          {UI.en.lost} <a href={PATHS.home.en}>{UI.en.back}</a>
        </p>
      </main>
    </SiteDocument>
  );
}
