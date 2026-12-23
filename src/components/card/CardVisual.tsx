import Image from "next/image";
import type { CardCopy, CardTile } from "@/data/card";
import { CHORDS, dot, FRET_GAP, STRING_GAP } from "./chords";

function Papers({ labels }: { labels: string[] }) {
  return (
    <div className="cv-papers">
      {labels.map((label) => (
        <div key={label} className="cv-paper">
          <span>{label}</span>
          <i />
          <svg viewBox="0 0 24 24">
            <path className="cv-check" d="M5 12.5 10 17.5 19 7" pathLength={1} />
          </svg>
        </div>
      ))}
    </div>
  );
}

/** The portfolio's own headline, in the portfolio's own typeface. */
function PortfolioWindow() {
  return (
    <div className="cv-window">
      <div className="cv-bar">
        <i />
        <i />
        <i />
        <span>romanczuk.online/portfolio</span>
      </div>
      <p className="cv-headline">
        I make products that <mark>survive their first users</mark>, then keep shipping past them.
      </p>
    </div>
  );
}

function StrummyWindow() {
  return (
    <div className="cv-window">
      <div className="cv-bar">
        <i />
        <i />
        <i />
        <span>strummy.online</span>
      </div>
      <div className="cv-shot">
        <Image src="/projects/Strummy.jpg" alt="" width={1200} height={675} sizes="(min-width: 900px) 560px, 92vw" />
      </div>
    </div>
  );
}

function Words({ words }: { words: [string, string][] }) {
  return (
    <div className="cv-words">
      {words.map(([word, meaning]) => (
        <div key={word} className="cv-word">
          <b lang="en">{word}</b>
          <span lang="pl">{meaning}</span>
        </div>
      ))}
    </div>
  );
}

function ChordDiagram() {
  const [chord] = CHORDS;
  const width = STRING_GAP * 5;
  return (
    <div className="cv-chord">
      <span className="cv-chord-name">{chord.name}</span>
      <svg viewBox={`-16 -30 ${width + 32} ${FRET_GAP * 4 + 40}`}>
        {[0, 1, 2, 3, 4].map((n) => (
          <line key={n} x1={0} x2={width} y1={n * FRET_GAP} y2={n * FRET_GAP} strokeWidth={n === 0 ? 5 : 1} />
        ))}
        {chord.frets.map((_, i) => (
          <line key={i} x1={i * STRING_GAP} x2={i * STRING_GAP} y1={0} y2={FRET_GAP * 4} strokeWidth={2.6 - i * 0.35} />
        ))}
        {chord.frets.map((fret, i) => (
          <circle key={i} className="cv-dot" cx={i * STRING_GAP} {...dot(fret)} />
        ))}
      </svg>
    </div>
  );
}

/** Decorative picture for one row; everything it says is also in the row's text, so it is hidden from readers. */
export function CardVisual({ id, visuals }: { id: CardTile["id"]; visuals: CardCopy["visuals"] }) {
  return (
    <div className="card-visual" aria-hidden="true">
      {id === "vector" ? <Papers labels={visuals.papers} /> : null}
      {id === "portfolio" ? <PortfolioWindow /> : null}
      {id === "strummy" ? <StrummyWindow /> : null}
      {id === "english" ? <Words words={visuals.words} /> : null}
      {id === "guitar" ? <ChordDiagram /> : null}
    </div>
  );
}
