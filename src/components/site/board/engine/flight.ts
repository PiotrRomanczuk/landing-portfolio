import type { MovingCard } from "./cards";
import { createGround } from "./ground";
import { advance, fontSize, rest, setOff } from "./trip";
import { uncover } from "./uncover";

/** Each next title takes off this many seconds later. A stack closes up at once, or its rows would run into each other. */
const STAGGER = 0.03;
/** A card that was not on the board waits this long, in milliseconds, until the others have made room for it. */
const ROOM = 250;

/** Where a card was seen before the change. */
type Seen = Pick<MovingCard, "column" | "index" | "lead" | "mode"> & { left: number; top: number; size: number };

/** A title that changes size and overtakes others in its own stack flies over them. */
function isOvertaking(card: MovingCard, seen: Map<MovingCard, Seen>): boolean {
  const from = seen.get(card);
  if (!from || from.lead === card.lead) return false;
  return [...seen].some(
    ([other, was]) =>
      other !== card && was.column === card.column && other.column === card.column && was.index < from.index !== other.index < card.index,
  );
}

/**
 * Cards change place in the document at once; on the screen a spring carries them there from where they were seen last.
 * A card caught in mid-air keeps its speed and turns towards its new place.
 */
export function createFlight(board: HTMLElement, cards: MovingCard[]) {
  const ground = createGround(board);
  let frame = 0;
  let last = 0;
  let isInHand = false;

  function tick(now: number) {
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    let isMoving = ground.step(seconds);
    for (const card of cards) {
      if (card.mode === "rest") continue;
      isMoving = true;
      advance(card, seconds, isInHand);
    }
    frame = isMoving ? requestAnimationFrame(tick) : 0;
  }

  /** Makes the change and carries the cards there. In hand: the visitor is pulling the date, and does not wait for it. */
  function move(change: () => void, inHand: boolean) {
    isInHand = inHand;
    const seen = new Map<MovingCard, Seen>();
    for (const card of cards) {
      if (!card.column) continue;
      const { left, top } = card.title.getBoundingClientRect();
      const { column, index, lead, mode } = card;
      seen.set(card, { left, top, size: fontSize(card) * card.scale, column, index, lead, mode });
    }
    const seenGround = ground.lift();
    for (const card of cards) card.el.style.transform = card.title.style.transform = "";
    change();
    ground.follow(seenGround);
    let queue = 0;
    for (const card of cards) {
      const from = seen.get(card);
      if (!card.column || !from) {
        rest(card);
        if (card.column) uncover(card.el, ROOM);
      } else {
        const to = card.title.getBoundingClientRect();
        card.x = from.left - to.left;
        card.y = from.top - to.top;
        card.scale = from.size / fontSize(card);
        if (Math.abs(card.x) + Math.abs(card.y) < 1 && Math.abs(card.scale - 1) < 0.01) rest(card);
        else {
          const isFlying = from.column !== card.column || from.mode === "fly" || isOvertaking(card, seen);
          const isGrowing = from.lead !== card.lead || from.mode === "grow";
          const wait = isFlying && card.mode === "rest" ? queue++ * STAGGER : 0;
          setOff(card, isFlying ? "fly" : isGrowing ? "grow" : "shift", wait);
        }
      }
    }
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  return {
    move,
    settle() {
      ground.settle();
      for (const card of cards) {
        rest(card);
        for (const uncovering of card.el.getAnimations({ subtree: true })) uncovering.cancel();
        // A plate measured in a wide window would keep the page too wide in a narrow one.
        card.title.style.removeProperty("--span");
      }
    },
    stop: () => cancelAnimationFrame(frame),
  };
}
