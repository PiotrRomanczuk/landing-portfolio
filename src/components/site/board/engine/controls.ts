import type { Dial } from "./dial";

type Options = {
  track: HTMLElement;
  thumb: HTMLElement;
  dial: Dial;
  last: number;
  /** Brings the board into view: the axis alone says little. */
  lift: () => void;
  /** Ends whatever moves the date by itself: the entrance and the tour. */
  takeOver: () => void;
  signal: AbortSignal;
};

/** Moving the date by hand: dragging anywhere on the axis, clicking a marked day, or with the arrow keys. */
export function listenToHands({ track, thumb, dial, last, lift, takeOver, signal }: Options) {
  let grab: { held: number; x: number; y: number; hasMoved: boolean } | null = null;
  let justDragged = false;

  track.addEventListener(
    "pointerdown",
    (event) => {
      // Only the first finger holds the date.
      if (event.button || !event.isPrimary) return;
      const target = event.target as Element;
      const onThumb = thumb.contains(target);
      // A mouse on a marked day is a click; a finger there may be the start of a drag.
      if (!onThumb && event.pointerType === "mouse" && target.closest(".stops button")) return;
      const held = onThumb ? event.clientX - thumb.getBoundingClientRect().left : thumb.offsetWidth / 2;
      grab = { held, x: event.clientX, y: event.clientY, hasMoved: false };
      if (!onThumb) return;
      track.setPointerCapture(event.pointerId);
      // A mouse catches a date that is on its way. A finger may only be scrolling the page: it has to move first.
      if (event.pointerType !== "mouse") return;
      takeOver();
      dial.stop();
    },
    { signal },
  );

  track.addEventListener(
    "pointermove",
    (event) => {
      // The button was let go outside the axis, where nobody saw it.
      if (!event.buttons) grab = null;
      if (!grab || !event.isPrimary) return;
      if (!grab.hasMoved) {
        const across = Math.abs(event.clientX - grab.x);
        // A finger that goes more up or down than sideways is scrolling the page, however slanted its way.
        const isScrolling = event.pointerType !== "mouse" && Math.abs(event.clientY - grab.y) >= across;
        if (across < 4 || isScrolling) return;
        grab.hasMoved = true;
        track.setPointerCapture(event.pointerId);
        takeOver();
        dial.stop();
        lift();
      }
      dial.set(dial.placeAt(event.clientX, grab.held));
    },
    { signal },
  );

  // Letting go settles on the nearest marked day.
  const drop = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    if (grab?.hasMoved) {
      justDragged = true;
      setTimeout(() => (justDragged = false));
    }
    grab = null;
    dial.settle();
  };
  track.addEventListener("pointerup", drop, { signal });
  track.addEventListener("pointercancel", drop, { signal });

  track.addEventListener(
    "click",
    (event) => {
      const stop = (event.target as Element).closest<HTMLElement>(".stops button");
      if (!stop || justDragged) return;
      takeOver();
      lift();
      const to = Number(stop.dataset.place);
      dial.glide(to, 260 + 170 * Math.abs(to - dial.place()));
    },
    { signal },
  );

  thumb.addEventListener(
    "keydown",
    (event) => {
      const at = dial.heading();
      const keys: Record<string, number> = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: last };
      if (!(event.key in keys)) return;
      event.preventDefault();
      const to = Math.max(0, Math.min(last, keys[event.key]));
      // A key held down at the end of the axis repeats itself: the date is already going there.
      if (to === at && dial.isMoving()) return;
      takeOver();
      lift();
      dial.glide(to, 240 + 120 * Math.abs(to - dial.place()));
    },
    { signal },
  );
}
