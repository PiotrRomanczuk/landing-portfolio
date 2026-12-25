import type { CSSProperties } from "react";
import { BOARD_STOPS } from "@/data/board";
import type { BoardCopy } from "@/data/board-copy";
import type { Locale } from "@/data/locale";
import { formatAt, formatTight } from "@/lib/board/time";

/** The line of dates with the black handle. The handle is a slider: the arrow keys move it too. */
export function Axis({ locale, today, copy }: { locale: Locale; today: string; copy: BoardCopy }) {
  const last = BOARD_STOPS.length;
  const date = formatAt(today, locale);
  const [first] = BOARD_STOPS;
  const place = (index: number) => ({ "--i": index }) as CSSProperties;

  return (
    <div className="axis">
      <div className="track" style={{ "--n": last + 1 } as CSSProperties}>
        <ol className="stops">
          {BOARD_STOPS.map((stop, index) => (
            <li key={stop.at} style={place(index)}>
              <button type="button" tabIndex={-1} data-place={index}>
                <b>
                  <span className="full">{formatAt(stop.at, locale)}</span>
                  <span className="tight">{formatTight(stop.at, locale)}</span>
                </b>
                <span className="name">{stop.name[locale]}</span>
              </button>
            </li>
          ))}
          <li style={place(last)}>
            <button type="button" tabIndex={-1} data-place={last}>
              <b>{copy.today}</b>
              <span className="name">{date}</span>
            </button>
          </li>
        </ol>
        <div
          className="thumb"
          role="slider"
          tabIndex={0}
          aria-label={copy.slider}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={last}
          aria-valuetext={`${copy.today}, ${date}`}
        >
          <b className="when" data-first={formatAt(first.at, locale)}>
            {date}
          </b>
          <span className="what" data-first={first.name[locale]}>
            {copy.today}
          </span>
          <i className="grip" />
        </div>
      </div>
    </div>
  );
}
