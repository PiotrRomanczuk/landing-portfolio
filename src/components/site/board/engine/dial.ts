import { BOARD_STOPS } from "@/data/board";
import type { Locale } from "@/data/locale";
import { isToday, labelAt, markAt, type Timeline } from "@/lib/board/time";
import { wantsStill } from "@/lib/motion/still";

type Options = {
  track: HTMLElement;
  thumb: HTMLElement;
  line: Timeline;
  locale: Locale;
  todayWord: string;
  /** Called after every step, with the new place. */
  onMove: (place: number, animate: boolean) => void;
  /** Called when the date has come to rest on a marked day. */
  onRest: () => void;
};

/** From rest to rest; and from a date that is already moving, so that it does not stop in between. */
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** The handle: where on the axis it stands, what it says, and how it glides to another day. */
export function createDial({ track, thumb, line, locale, todayWord, onMove, onRest }: Options) {
  const when = thumb.querySelector<HTMLElement>(".when");
  const what = thumb.querySelector<HTMLElement>(".what");
  let place = line.last;
  let goal = place;
  let frame = 0;
  let room = 0;

  function set(next: number, animate = true) {
    place = Math.max(0, Math.min(line.last, next));
    const x = (place / line.last) * room;
    // At rest on whole pixels: the date stays sharp.
    thumb.style.transform = `translateX(${Number.isInteger(place) ? Math.round(x) : x.toFixed(2)}px)`;
    const mark = markAt(line, place);
    const label = labelAt(line, place, locale);
    const name = mark === line.last ? todayWord : BOARD_STOPS[mark].name[locale];
    if (when && when.textContent !== label) when.textContent = label;
    if (what && what.textContent !== name) what.textContent = name;
    // Screen readers hear where the date has come to, not every day on the way.
    if (!frame) {
      thumb.setAttribute("aria-valuenow", String(mark));
      thumb.setAttribute("aria-valuetext", isToday(line, place) ? `${name}, ${label}` : `${label}, ${name}`);
    }
    onMove(place, animate);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function glide(to: number, milliseconds: number, done?: () => void) {
    const ease = frame ? easeOut : easeInOut;
    stop();
    goal = to;
    const arrive = () => {
      frame = 0;
      set(to);
      done?.();
      onRest();
    };
    if (!milliseconds || wantsStill()) return arrive();
    const from = place;
    const start = performance.now();
    const step = (now: number) => {
      const part = Math.min(1, (now - start) / milliseconds);
      if (part === 1) return arrive();
      set(from + (to - from) * ease(part));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  return {
    set,
    glide,
    stop,
    place: () => place,
    isMoving: () => frame !== 0,
    /** The marked day the date is on its way to, or the nearest one. */
    heading: () => (frame ? goal : Math.round(place)),
    /** A date left between two marked days goes to the nearer one. */
    settle: () => {
      if (frame) return;
      const nearest = Math.round(place);
      if (nearest === place) onRest();
      else glide(nearest, 60 + 300 * Math.abs(nearest - place));
    },
    /** Reads the sizes again: after a resize, or when the fonts have come. */
    measure: () => {
      room = track.clientWidth - thumb.offsetWidth;
    },
    /** The place under a point of the window, given where on the handle it is held. */
    placeAt: (x: number, held: number) => ((x - track.getBoundingClientRect().left - held) / room) * line.last,
  };
}

export type Dial = ReturnType<typeof createDial>;
