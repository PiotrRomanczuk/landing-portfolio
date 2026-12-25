"use client";

import { useEffect, useRef } from "react";
import { attachStrings, STRING_WIDTHS, STRINGS_FROM, STRINGS_SPAN } from "./strings-engine";

/** Six rules like the ones between the sections, except that these can be plucked. */
export function Strings() {
  const drawing = useRef<SVGSVGElement>(null);
  useEffect(() => (drawing.current ? attachStrings(drawing.current) : undefined), []);

  return (
    <svg ref={drawing} className="strings" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {STRING_WIDTHS.map((width, index) => {
        const y = 100 * (STRINGS_FROM + (STRINGS_SPAN * index) / (STRING_WIDTHS.length - 1));
        return <path key={width} strokeWidth={width} d={`M0 ${y} H100`} />;
      })}
    </svg>
  );
}
