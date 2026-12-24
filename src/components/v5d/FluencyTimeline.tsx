"use client";

import { axisYears, fluencyBar, type FluencyRow } from "@/components/v5d/fluency";

export type { FluencyRow };

const USE_COLOR: Record<FluencyRow["use"], string> = {
  daily: "var(--accent)",
  weekly: "color-mix(in oklab, var(--accent) 70%, var(--muted))",
  occasional: "color-mix(in oklab, var(--accent) 35%, var(--muted))",
  past: "var(--faint)",
};

/** `year` is the server's current year, so the browser's clock cannot redraw the chart. */
export function FluencyTimeline({ rows, year }: { rows: FluencyRow[]; year: number }) {
  return (
    <div className="fluency">
      <div className="fluency-axis" aria-hidden>
        <span className="fluency-axis-label">stack · years shipped</span>
        <div className="fluency-ticks">
          {axisYears(year).map((y) => (
            <span key={y} className="tick">
              <span className="tick-bar" />
              <span className="tick-lbl">&apos;{String(y).slice(-2)}</span>
            </span>
          ))}
        </div>
      </div>

      {rows.map((r) => {
        const bar = fluencyBar(r, year);
        return (
          <div className="fluency-row" key={r.name} data-use={r.use} data-group={r.group}>
            <div className="fluency-name">
              <span>{r.name}</span>
              <span className="fluency-yrs">
                {bar.years > 0 ? `${bar.years} yr${bar.years === 1 ? "" : "s"}` : "< 1 yr"}
              </span>
            </div>
            <div className="fluency-track">
              {bar.visible ? (
                <span
                  className="fluency-bar"
                  style={{
                    left: `${bar.left}%`,
                    width: `${bar.width}%`,
                    background: USE_COLOR[r.use],
                  }}
                  title={`${r.name} · ${bar.period} · ${r.use}`}
                />
              ) : null}
              {r.use !== "past" && bar.ongoing ? (
                <span
                  className="fluency-tip"
                  style={{ left: `calc(${bar.left + bar.width}% - 4px)` }}
                />
              ) : null}
            </div>
            <div className="fluency-use">{r.use}</div>
          </div>
        );
      })}

      <div className="fluency-legend">
        <span><i style={{ background: USE_COLOR.daily }} /> daily</span>
        <span><i style={{ background: USE_COLOR.weekly }} /> weekly</span>
        <span><i style={{ background: USE_COLOR.occasional }} /> occasional</span>
        <span><i style={{ background: USE_COLOR.past }} /> past</span>
      </div>
    </div>
  );
}
