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
};

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** The handle: where on the axis it stands, what it says, and how it glides to another day. */
export function createDial({ track, thumb, line, locale, todayWord, onMove }: Options) {
  const when = thumb.querySelector<HTMLElement>(".when");
  const what = thumb.querySelector<HTMLElement>(".what");
  let place = line.last;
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
    thumb.setAttribute("aria-valuenow", String(mark));
    thumb.setAttribute("aria-valuetext", isToday(line, place) ? `${name}, ${label}` : `${label}, ${name}`);
    onMove(place, animate);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function glide(to: number, milliseconds: number, done?: () => void) {
    stop();
    if (!milliseconds || wantsStill()) {
      set(to);
      done?.();
      return;
    }
    const from = place;
    const start = performance.now();
    const step = (now: number) => {
      const part = Math.min(1, (now - start) / milliseconds);
      set(part < 1 ? from + (to - from) * ease(part) : to);
      if (part < 1) frame = requestAnimationFrame(step);
      else {
        frame = 0;
        done?.();
      }
    };
    frame = requestAnimationFrame(step);
  }

  return {
    set,
    glide,
    stop,
    place: () => place,
    isMoving: () => frame !== 0,
    /** Reads the sizes again: after a resize, or when the fonts have come. */
    measure: () => {
      room = track.clientWidth - thumb.offsetWidth;
    },
    /** The place under a point of the window, given where on the handle it is held. */
    placeAt: (x: number, held: number) => ((x - track.getBoundingClientRect().left - held) / room) * line.last,
  };
}

export type Dial = ReturnType<typeof createDial>;
