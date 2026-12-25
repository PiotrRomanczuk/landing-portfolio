import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import assignments from "@/assets/strummy/assignments.webp";
import calendar from "@/assets/strummy/calendar.webp";
import dashboard from "@/assets/strummy/dashboard.webp";
import fretboard from "@/assets/strummy/fretboard.webp";
import songs from "@/assets/strummy/songs.webp";
import student from "@/assets/strummy/student.webp";
import { STRUMMY_PARTS, type ScreenId, type Spot, type StrummyPart } from "@/data/strummy";

const SCREENS: Record<ScreenId, StaticImageData> = { dashboard, student, calendar, songs, assignments, fretboard };
export const SCREEN_IDS = Object.keys(SCREENS) as ScreenId[];

/** As wide as a screen gets when the view moves closer: see --zoom and --cover in strummy.css. */
const SIZES = "(max-width: 860px) 312vw, 90vw";

type Props = { id: ScreenId; alt: string; layer: "top" | "under" | "off"; part: StrummyPart | null };

/**
 * One real screen: the whole of it, or close up on what the pen marks. Only the screen of the first part is fetched ahead,
 * because that part opens by itself; the others wait, not displayed, until somebody reaches for the list (see useTour).
 */
export function ProductScreen({ id, alt, layer, part }: Props) {
  const marks = part?.marks ?? [];
  const isAbsent = part !== null && !part.screen;
  const distance = marks.length ? (part?.isFar ? "close far" : "close") : isAbsent ? "absent" : "";
  const { zoom, lookAt } = part?.wide ?? {};
  const view = { ...pointAt("--at", part?.lookAt ?? middleOf(marks)), ...(lookAt && { "--wide-zoom": zoom, ...pointAt("--wide", lookAt) }) };

  return (
    <div className="shot" data-layer={layer} data-screen={id}>
      <div className={`plane ${distance}${lookAt ? " wide" : ""}`} style={view as CSSProperties}>
        <Image src={SCREENS[id]} alt={layer === "top" ? alt : ""} sizes={SIZES} loading={id === STRUMMY_PARTS[0].screen ? "eager" : "lazy"} />
        {marks.map(([left, top, width, height]) => (
          <i key={`${part?.id}-${top}`} className="pen" style={{ "--x": left, "--y": top, "--w": width, "--h": height } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}

const pointAt = (name: string, [x, y]: [number, number]) => ({ [`${name}-x`]: x / 1440, [`${name}-y`]: y / 900 });

function middleOf(marks: Spot[]): [number, number] {
  if (!marks.length) return [720, 450];
  const left = Math.min(...marks.map(([x]) => x));
  const right = Math.max(...marks.map(([x, , width]) => x + width));
  const top = Math.min(...marks.map(([, y]) => y));
  const bottom = Math.max(...marks.map(([, y, , height]) => y + height));
  return [(left + right) / 2, (top + bottom) / 2];
}
