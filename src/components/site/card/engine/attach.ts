import { wantsStill } from "@/lib/motion/still";
import { createTurner, isEntering } from "./turner";

/** The speed of a push is measured over the last moment of it, in milliseconds. */
const MOMENT = 90;
/** So many pixels to the side are still a tap. From there on the card goes with the hand. */
const SLACK = 4;
/** Degrees towards a mouse at the edge of the card. */
const LEAN_UP = 5;
const LEAN_SIDE = 8;

/** Lets the card be turned by hand, by a tap and with the button. The returned function leaves everything as it was found. */
export function attachCard(root: HTMLElement): () => void {
  const leaf = root.querySelector<HTMLElement>(".leaf");
  const turning = root.querySelector<HTMLElement>(".turner");
  const button = root.querySelector<HTMLElement>(".turn");
  if (!leaf || !turning || !button) return () => {};

  const listening = new AbortController();
  const { signal } = listening;
  const turner = createTurner(turning, tellSide);
  let grab: { x: number; y: number; angle: number; hasMoved: boolean } | null = null;
  let trail: { at: number; angle: number }[] = [];
  let justDragged = false;

  /** For screen readers on the button, for the styles on the card (unfold.css). */
  function tellSide(isBack: boolean) {
    button!.setAttribute("aria-pressed", String(isBack));
    leaf!.toggleAttribute("data-back", isBack);
  }

  function lean({ clientX, clientY }: PointerEvent) {
    if (wantsStill() || isEntering(turning!)) return;
    const { left, top, width, height } = leaf!.getBoundingClientRect();
    turner.leanTo((0.5 - (clientY - top) / height) * 2 * LEAN_UP, ((clientX - left) / width - 0.5) * 2 * LEAN_SIDE);
  }

  leaf.addEventListener("pointerdown", (event) => {
    if (event.button || !event.isPrimary) return;
    grab = { x: event.clientX, y: event.clientY, angle: 0, hasMoved: false };
  }, { signal });

  leaf.addEventListener("pointermove", (event) => {
    // The button was let go outside the window, where nobody saw it.
    if (!event.buttons) grab = null;
    if (!grab) return event.pointerType === "mouse" ? lean(event) : undefined;
    if (!event.isPrimary) return;
    if (!grab.hasMoved) {
      const across = event.clientX - grab.x;
      const isScrolling = event.pointerType !== "mouse" && Math.abs(event.clientY - grab.y) >= Math.abs(across);
      if (Math.abs(across) < SLACK || isScrolling) return;
      leaf.setPointerCapture(event.pointerId);
      turner.leanTo(0, 0);
      turner.hold();
      grab = { ...grab, x: grab.x + Math.sign(across) * SLACK, angle: turner.angle(), hasMoved: true };
      trail = [];
    }
    // The edge of the card stays under the finger: half a card across is half a turn.
    turner.set(grab.angle + ((event.clientX - grab.x) / leaf.clientWidth) * 180);
    trail = [...trail.filter(({ at }) => event.timeStamp - at < MOMENT), { at: event.timeStamp, angle: turner.angle() }];
  }, { signal });

  const drop = (event: PointerEvent) => {
    if (!event.isPrimary || !grab) return;
    if (grab.hasMoved) {
      justDragged = true;
      setTimeout(() => (justDragged = false));
      const first = trail.find(({ at }) => event.timeStamp - at < MOMENT);
      const seconds = first ? (event.timeStamp - first.at) / 1000 : 0;
      turner.release(first && seconds > 0.01 ? (turner.angle() - first.angle) / seconds : 0);
    }
    grab = null;
  };
  leaf.addEventListener("pointerup", drop, { signal });
  leaf.addEventListener("pointercancel", drop, { signal });
  leaf.addEventListener("pointerleave", () => turner.leanTo(0, 0), { signal });

  function flip(direction: 1 | -1) {
    turner.hold();
    turner.flip(direction);
  }
  // The half that is pressed goes away from the visitor.
  leaf.addEventListener("click", ({ clientX }) => {
    const { left, width } = leaf.getBoundingClientRect();
    if (!justDragged) flip(clientX < left + width / 2 ? -1 : 1);
  }, { signal });
  button.addEventListener("click", () => flip(1), { signal });

  return () => {
    listening.abort();
    turner.stop();
    tellSide(false);
  };
}
