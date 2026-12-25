import type { Dial } from "./dial";

type Options = {
  track: HTMLElement;
  thumb: HTMLElement;
  dial: Dial;
  last: number;
  /** Brings the board into view: the axis alone says little. */
  lift: () => void;
  /** Ends whatever moves the date by itself. */
  halt: () => void;
  signal: AbortSignal;
};

/** Moving the date by hand: dragging anywhere on the axis, clicking a marked day, or with the arrow keys. */
export function listenToHands({ track, thumb, dial, last, lift, halt, signal }: Options) {
  let grab: { held: number; x: number; hasMoved: boolean } | null = null;
  let justDragged = false;

  track.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button) return;
      const target = event.target as Element;
      const onThumb = thumb.contains(target);
      // A mouse on a marked day is a click; a finger there may be the start of a drag.
      if (!onThumb && event.pointerType === "mouse" && target.closest(".stops button")) return;
      halt();
      const held = onThumb ? event.clientX - thumb.getBoundingClientRect().left : thumb.offsetWidth / 2;
      grab = { held, x: event.clientX, hasMoved: false };
      if (onThumb) track.setPointerCapture(event.pointerId);
    },
    { signal },
  );

  track.addEventListener(
    "pointermove",
    (event) => {
      if (!grab || (!grab.hasMoved && Math.abs(event.clientX - grab.x) < 4)) return;
      if (!grab.hasMoved) {
        grab.hasMoved = true;
        track.setPointerCapture(event.pointerId);
        lift();
      }
      dial.set(dial.placeAt(event.clientX, grab.held));
    },
    { signal },
  );

  // Letting go settles on the nearest marked day.
  const drop = () => {
    const wasDragged = grab?.hasMoved;
    grab = null;
    if (!wasDragged) return;
    justDragged = true;
    setTimeout(() => (justDragged = false));
    const nearest = Math.round(dial.place());
    dial.glide(nearest, 60 + 300 * Math.abs(nearest - dial.place()));
  };
  track.addEventListener("pointerup", drop, { signal });
  track.addEventListener("pointercancel", drop, { signal });

  track.addEventListener(
    "click",
    (event) => {
      const stop = (event.target as Element).closest<HTMLElement>(".stops button");
      if (!stop || justDragged) return;
      halt();
      lift();
      const to = Number(stop.dataset.place);
      dial.glide(to, 260 + 170 * Math.abs(to - dial.place()));
    },
    { signal },
  );

  thumb.addEventListener(
    "keydown",
    (event) => {
      const at = Math.round(dial.place());
      const keys: Record<string, number> = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: last };
      if (!(event.key in keys)) return;
      event.preventDefault();
      halt();
      lift();
      const to = Math.max(0, Math.min(last, keys[event.key]));
      dial.glide(to, 240 + 120 * Math.abs(to - dial.place()));
    },
    { signal },
  );
}
