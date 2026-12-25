import { wantsStill } from "@/lib/motion/still";

/** Thickness of the strings in pixels, from the highest to the lowest. */
export const STRING_WIDTHS = [2, 3, 4, 6, 8, 11];
/** Where the first one lies and how far down the last one is, as a share of the height. */
export const STRINGS_FROM = 0.12;
export const STRINGS_SPAN = 0.74;

type GuitarString = { path: SVGPathElement; index: number; at: number; bend: number; power: number; time: number };

/**
 * Crossed with the pointer or a finger a string swings: harder for a faster pull, slower and longer when it is thicker.
 * Nothing runs while all of them are at rest.
 */
export function attachStrings(drawing: SVGSVGElement): () => void {
  const listening = new AbortController();
  const { signal } = listening;
  const strings: GuitarString[] = [...drawing.querySelectorAll("path")].map((path, index) => ({ path, index, at: 0.5, bend: 0, power: 0, time: 0 }));
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;

  const levelOf = ({ index }: GuitarString) => height * (STRINGS_FROM + (STRINGS_SPAN * index) / (strings.length - 1));

  function draw(string: GuitarString) {
    const y = levelOf(string);
    const x = string.at * width;
    const low = y + string.bend;
    string.path.setAttribute("d", `M-40 ${y} C${x * 0.5} ${y} ${x - width * 0.1} ${low} ${x} ${low} S${x + (width - x) * 0.5} ${y} ${width + 40} ${y}`);
  }

  function fit() {
    width = drawing.clientWidth;
    height = drawing.clientHeight;
    drawing.setAttribute("viewBox", `0 0 ${width} ${height}`);
    strings.forEach(draw);
  }

  function tick(now: number) {
    const seconds = Math.min(0.04, (now - last) / 1000);
    last = now;
    let isMoving = false;
    for (const string of strings) {
      if (!string.power) continue;
      string.time += seconds;
      const swing = string.power * Math.exp(-string.time * (4.4 - 0.42 * string.index));
      string.at += (0.5 - string.at) * Math.min(1, seconds * 7);
      string.bend = swing * Math.cos(2 * Math.PI * (15 - 1.6 * string.index) * string.time);
      if (Math.abs(swing) < 0.3) string.power = string.bend = 0;
      else isMoving = true;
      draw(string);
    }
    frame = isMoving ? requestAnimationFrame(tick) : 0;
  }

  function pluck(string: GuitarString, x: number, power: number) {
    if (wantsStill()) return;
    string.at = Math.max(0.06, Math.min(0.94, x / width));
    string.power = Math.max(-height * 0.2, Math.min(height * 0.2, power));
    string.time = 0;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  let before: { y: number; time: number } | null = null;
  drawing.addEventListener("pointermove", (event) => {
    const box = drawing.getBoundingClientRect();
    const y = event.clientY - box.top;
    if (before && before.y !== y) {
      const speed = (y - before.y) / Math.max(4, event.timeStamp - before.time);
      const power = Math.sign(speed) * (6 + Math.min(1, Math.abs(speed) / 1.6) * height * 0.17);
      for (const string of strings) {
        if ((before.y - levelOf(string)) * (y - levelOf(string)) <= 0) pluck(string, event.clientX - box.left, power);
      }
    }
    before = { y, time: event.timeStamp };
  }, { signal });
  drawing.addEventListener("pointerleave", () => (before = null), { signal });
  // Not "click": a finger that touches a string usually goes on to scroll the page.
  drawing.addEventListener("pointerdown", (event) => {
    const box = drawing.getBoundingClientRect();
    const y = event.clientY - box.top;
    const nearest = strings.reduce((best, string) => (Math.abs(levelOf(string) - y) < Math.abs(levelOf(best) - y) ? string : best));
    pluck(nearest, event.clientX - box.left, height * 0.13);
  }, { signal });
  window.addEventListener("resize", fit, { signal });
  fit();

  // Seen for the first time they answer once, from thin to thick.
  const timers: number[] = [];
  const met = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    met.disconnect();
    strings.forEach((string, index) => timers.push(window.setTimeout(() => pluck(string, width * (0.3 + 0.08 * index), height * 0.09), 90 * index)));
  }, { threshold: 0.6 });
  met.observe(drawing);

  return () => {
    listening.abort();
    met.disconnect();
    timers.forEach(clearTimeout);
    cancelAnimationFrame(frame);
  };
}
