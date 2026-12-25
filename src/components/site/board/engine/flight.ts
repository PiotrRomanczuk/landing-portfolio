import type { Mode, MovingCard } from "./cards";
import { createGround } from "./ground";
import { hasArrived, pull } from "@/lib/motion/spring";

const SCALE_DRAG = 23;
/** Each next title takes off this many seconds later. A stack closes up at once, or its rows would run into each other. */
const STAGGER = 0.03;

/** Where a card was seen before the change. */
type Seen = Pick<MovingCard, "column" | "index" | "lead" | "mode"> & { left: number; top: number; size: number };

const fontSize = (card: MovingCard) => parseFloat(getComputedStyle(card.title).fontSize);

function paint(card: MovingCard) {
  card.el.style.transform = `translate(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px)`;
  if (card.mode !== "shift") card.title.style.transform = `scale(${card.scale.toFixed(4)})`;
}

function rest(card: MovingCard) {
  Object.assign(card, { mode: "rest", wait: 0, x: 0, y: 0, scale: 1, vx: 0, vy: 0, vscale: 0 });
  card.el.style.transform = card.title.style.transform = "";
  card.el.classList.remove("fly", "grow", "appear");
}

/** The black plate under a flying title is as wide as its text, not as its box. The text wraps anew in every column. */
function measurePlate(card: MovingCard) {
  card.title.style.transform = "";
  const text = document.createRange();
  text.selectNodeContents(card.title);
  card.title.style.setProperty("--span", `${text.getBoundingClientRect().width.toFixed(1)}px`);
}

function setOff(card: MovingCard, mode: Mode, wait: number) {
  if (mode === "fly") measurePlate(card);
  // A large title that becomes a row is one long line at once: it starts no larger than its column lets it.
  if (mode === "grow") card.scale = Math.min(card.scale, Math.max(1, card.el.offsetWidth / card.title.offsetWidth));
  card.mode = mode;
  card.wait = wait;
  card.el.classList.toggle("fly", mode === "fly");
  card.el.classList.toggle("grow", mode === "grow");
  paint(card);
}

/** The eye takes it for arrived a moment before the spring stands still: the rest of the card may come back. */
const isLanding = (card: MovingCard) =>
  Math.abs(card.x) + Math.abs(card.y) < 3 && Math.abs(card.vx) + Math.abs(card.vy) < 60 && Math.abs(card.scale - 1) < 0.01;

/** A title that changes size and overtakes others in its own stack flies over them. */
function isOvertaking(card: MovingCard, seen: Map<MovingCard, Seen>): boolean {
  const from = seen.get(card);
  if (!from || from.lead === card.lead) return false;
  return [...seen].some(
    ([other, was]) =>
      other !== card && was.column === card.column && other.column === card.column && was.index < from.index !== other.index < card.index,
  );
}

/** One frame of a card. Returns false when it has arrived. */
function step(card: MovingCard, seconds: number): boolean {
  [card.x, card.vx] = pull(card.x, card.vx, seconds);
  [card.y, card.vy] = pull(card.y, card.vy, seconds);
  const [more, vscale] = pull(card.scale - 1, card.vscale, seconds, SCALE_DRAG);
  card.scale = 1 + more;
  card.vscale = vscale;
  return !(hasArrived(card.x, card.vx) && hasArrived(card.y, card.vy) && Math.abs(more) < 0.002);
}

/**
 * Cards change place in the document at once; on the screen a spring carries them there from where they were seen last.
 * A card caught in mid-air keeps its speed and turns towards its new place.
 */
export function createFlight(board: HTMLElement, cards: MovingCard[]) {
  const ground = createGround(board);
  let frame = 0;
  let last = 0;

  function tick(now: number) {
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    let isMoving = ground.step(seconds);
    for (const card of cards) {
      if (card.mode === "rest") continue;
      isMoving = true;
      if ((card.wait -= seconds) <= 0 && !step(card, seconds)) {
        rest(card);
        continue;
      }
      if (isLanding(card)) card.el.classList.remove("fly", "grow");
      paint(card);
    }
    frame = isMoving ? requestAnimationFrame(tick) : 0;
  }

  function appear(card: MovingCard) {
    rest(card);
    void card.el.offsetWidth;
    card.el.classList.add("appear");
    card.x = 60;
    setOff(card, "shift", 0);
  }

  function move(change: () => void) {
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
      if (!card.column) rest(card);
      else if (!from) appear(card);
      else {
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
      cards.forEach(rest);
      // A plate measured in a wide window would keep the page too wide in a narrow one.
      for (const { title } of cards) title.style.removeProperty("--span");
    },
    stop: () => cancelAnimationFrame(frame),
  };
}
