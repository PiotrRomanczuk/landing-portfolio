import type { Mode, MovingCard } from "./cards";

const PULL = 150;
const DRAG = 21;
const SCALE_DRAG = 23;
/** Each next card sets off this many seconds later. */
const STAGGER = 0.03;

const fontSize = (card: MovingCard) => parseFloat(getComputedStyle(card.title).fontSize);

function paint(card: MovingCard) {
  const move = `translate(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px)`;
  if (card.mode === "shift") card.el.style.transform = move;
  else card.title.style.transform = `${move} scale(${card.scale.toFixed(4)})`;
}

function rest(card: MovingCard) {
  Object.assign(card, { mode: "rest", wait: 0, x: 0, y: 0, scale: 1, vx: 0, vy: 0, vscale: 0 });
  card.el.style.transform = card.title.style.transform = "";
  card.el.classList.remove("fly", "grow", "appear");
}

/** The black plate under a flying title is as wide as its text, not as its box. */
function measurePlate(card: MovingCard) {
  card.title.style.transform = "";
  const text = document.createRange();
  text.selectNodeContents(card.title);
  card.title.style.setProperty("--span", `${text.getBoundingClientRect().width.toFixed(1)}px`);
}

function setOff(card: MovingCard, mode: Mode, wait: number) {
  if (mode === "fly" && card.mode !== "fly") measurePlate(card);
  card.mode = mode;
  card.wait = wait;
  card.el.classList.toggle("fly", mode === "fly");
  card.el.classList.toggle("grow", mode === "grow");
  paint(card);
}

/** One spring step. Returns false when the card has arrived. */
function step(card: MovingCard, seconds: number): boolean {
  for (let i = 0, h = seconds / 4; i < 4; i++) {
    card.vx += (-PULL * card.x - DRAG * card.vx) * h;
    card.vy += (-PULL * card.y - DRAG * card.vy) * h;
    card.vscale += (-PULL * (card.scale - 1) - SCALE_DRAG * card.vscale) * h;
    card.x += card.vx * h;
    card.y += card.vy * h;
    card.scale += card.vscale * h;
  }
  const isNear = Math.abs(card.x) < 0.25 && Math.abs(card.y) < 0.25 && Math.abs(card.scale - 1) < 0.002;
  return !(isNear && Math.abs(card.vx) + Math.abs(card.vy) < 4);
}

/**
 * Cards change place in the document at once; on the screen a spring carries them there from where they were seen last.
 * A card caught in mid-air keeps its speed and turns towards its new place.
 */
export function createFlight(cards: MovingCard[]) {
  let frame = 0;
  let last = 0;

  function tick(now: number) {
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    let isMoving = false;
    for (const card of cards) {
      if (card.mode === "rest") continue;
      isMoving = true;
      if ((card.wait -= seconds) > 0 || step(card, seconds)) paint(card);
      else rest(card);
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
    const seen = new Map(
      cards.filter((card) => card.column).map((card) => {
        const { left, top } = card.title.getBoundingClientRect();
        return [card, { left, top, size: fontSize(card) * card.scale, column: card.column, lead: card.lead, mode: card.mode }];
      }),
    );
    for (const card of cards) card.el.style.transform = card.title.style.transform = "";
    change();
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
          const isFlying = from.column !== card.column || from.mode === "fly";
          const isGrowing = from.lead !== card.lead || from.mode === "grow";
          setOff(card, isFlying ? "fly" : isGrowing ? "grow" : "shift", card.mode === "rest" ? queue++ * STAGGER : 0);
        }
      }
    }
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  return {
    move,
    settle: () => cards.forEach(rest),
    stop: () => cancelAnimationFrame(frame),
  };
}
