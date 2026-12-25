import type { Mode, MovingCard } from "./cards";
import { uncover } from "./uncover";
import { hasArrived, pull } from "@/lib/motion/spring";

/** One card on its way: it sets off, comes closer with every frame, lands and rests. */

const SCALE_DRAG = 23;

export const fontSize = (card: MovingCard) => parseFloat(getComputedStyle(card.title).fontSize);

function paint(card: MovingCard) {
  card.el.style.transform = `translate(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px)`;
  if (card.mode !== "shift") card.title.style.transform = `scale(${card.scale.toFixed(4)})`;
}

export function rest(card: MovingCard) {
  Object.assign(card, { mode: "rest", wait: 0, x: 0, y: 0, scale: 1, vx: 0, vy: 0, vscale: 0 });
  card.el.style.transform = card.title.style.transform = "";
  card.el.classList.remove("fly", "grow");
}

/** The black plate under a flying title is as wide as its text, not as its box. The text wraps anew in every column. */
function measurePlate(card: MovingCard) {
  card.title.style.transform = "";
  const text = document.createRange();
  text.selectNodeContents(card.title);
  card.title.style.setProperty("--span", `${text.getBoundingClientRect().width.toFixed(1)}px`);
}

export function setOff(card: MovingCard, mode: Mode, wait: number) {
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

/**
 * The plate becomes a plain title at once, with no half-tones. Its text is uncovered when the date moves by itself; in the
 * visitor's hand the board answers without delay, and the text is simply there.
 */
function land({ el, title }: MovingCard, isInHand: boolean) {
  if (!el.matches(".fly, .grow")) return;
  el.classList.remove("fly", "grow");
  if (!isInHand) for (const part of el.children) if (part !== title) uncover(part);
}

/** Moves the numbers on by one frame. Returns false when the card has arrived. */
function step(card: MovingCard, seconds: number): boolean {
  [card.x, card.vx] = pull(card.x, card.vx, seconds);
  [card.y, card.vy] = pull(card.y, card.vy, seconds);
  const [more, vscale] = pull(card.scale - 1, card.vscale, seconds, SCALE_DRAG);
  card.scale = 1 + more;
  card.vscale = vscale;
  return !(hasArrived(card.x, card.vx) && hasArrived(card.y, card.vy) && Math.abs(more) < 0.002);
}

/** One frame on the screen. */
export function advance(card: MovingCard, seconds: number, isInHand: boolean) {
  if ((card.wait -= seconds) <= 0 && !step(card, seconds)) return rest(card);
  if (isLanding(card)) land(card, isInHand);
  paint(card);
}
