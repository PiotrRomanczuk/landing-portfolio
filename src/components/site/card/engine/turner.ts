import { hasArrived, pull } from "@/lib/motion/spring";
import { wantsStill } from "@/lib/motion/still";

/** From one side of the card to the other, in degrees. */
const HALF = 180;
/** A push carries the card on for as long as it would turn in this many seconds, but never faster than a coin on a table. */
const CARRY = 0.3;
const FASTEST = 1500;
/** How quickly the card leans towards a mouse. */
const LEAN = 9;

/** Before and during the entrance the styles hold the card, not this engine. */
export const isEntering = (turner: HTMLElement) =>
  document.documentElement.dataset.entrance === "wait" || turner.getAnimations().length > 0;

const isOdd = (side: number) => Math.abs(side) % 2 === 1;

/** How the card stands, and how it gets to rest on one of its sides. */
export function createTurner(turner: HTMLElement, onSide: (isBack: boolean) => void) {
  /** Degrees and degrees per second. The goal is a side: 0 is the front, 1 and -1 the back, 2 the front again. */
  let angle = 0;
  let speed = 0;
  let side = 0;
  let isHeld = false;
  /** Towards the mouse: up and down, left and right. */
  const lean = { up: 0, side: 0, toUp: 0, toSide: 0 };
  let frame = 0;
  let before = 0;

  function draw() {
    const turned = angle + lean.side;
    turner.style.transform = `translateZ(calc(var(--thick) / -2)) rotateX(${lean.up.toFixed(2)}deg) rotateY(${turned.toFixed(2)}deg)`;
    turner.style.setProperty("--shade", Math.abs(Math.sin((turned * Math.PI) / HALF)).toFixed(3));
  }

  function step(now: number) {
    const seconds = Math.min(0.032, (now - before) / 1000);
    before = now;
    if (!isHeld) {
      const [offset, next] = pull(angle - side * HALF, speed, seconds);
      const isThere = hasArrived(offset, next);
      angle = side * HALF + (isThere ? 0 : offset);
      speed = isThere ? 0 : next;
    }
    const part = 1 - Math.exp(-LEAN * seconds);
    lean.up += (lean.toUp - lean.up) * part;
    lean.side += (lean.toSide - lean.side) * part;
    const isLeaning = Math.abs(lean.toUp - lean.up) + Math.abs(lean.toSide - lean.side) > 0.04;
    if (!isLeaning) Object.assign(lean, { up: lean.toUp, side: lean.toSide });
    draw();
    frame = isLeaning || (!isHeld && (speed || angle !== side * HALF)) ? requestAnimationFrame(step) : 0;
  }

  function run() {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(step);
  }

  function rest(at: number) {
    if (isOdd(at) !== isOdd(side)) onSide(isOdd(at));
    side = at;
    if (!wantsStill()) return run();
    angle = side * HALF;
    speed = 0;
    draw();
  }

  return {
    angle: () => angle,
    /** The visitor takes the card, wherever it is on its way: also out of the entrance, which is a style (desk.css). */
    hold: () => {
      if (isEntering(turner)) {
        const { m11, m13 } = new DOMMatrixReadOnly(getComputedStyle(turner).transform);
        angle = (Math.atan2(-m13, m11) * HALF) / Math.PI;
      }
      document.documentElement.dataset.entrance = "over";
      isHeld = true;
      speed = 0;
    },
    set: (degrees: number) => {
      angle = degrees;
      draw();
    },
    /** Let go at some speed, it goes on to the side it would have come to by itself. */
    release: (push: number) => {
      isHeld = false;
      speed = Math.max(-FASTEST, Math.min(FASTEST, push));
      const there = (angle + speed * CARRY) / HALF;
      const goal = Math.round(there);
      // Turned right round, it would show the side it was taken from, and whoever pushes a card wants to see the other one.
      const isRound = goal !== side && isOdd(goal) === isOdd(side);
      rest(isRound ? goal + (there > goal ? 1 : -1) : goal);
    },
    flip: (direction: 1 | -1) => {
      isHeld = false;
      rest(side + direction);
    },
    leanTo: (up: number, sideways: number) => {
      Object.assign(lean, { toUp: up, toSide: sideways });
      run();
    },
    stop: () => {
      cancelAnimationFrame(frame);
      turner.style.transform = "";
      turner.style.removeProperty("--shade");
    },
  };
}

export type Turner = ReturnType<typeof createTurner>;
