import { gsap } from "@/lib/motion/gsap";
import { freezeWidths } from "./cardIntro";
import { strum } from "./cardStrings";

const BASE_WEIGHT = 400;

/** Mouse only: the letters of the name gain weight near the cursor, strings can be strummed, main buttons pull. */
export function bindPointer(root: Element, chars: HTMLElement[]): () => void {
  const offs: Array<() => void> = [strum(root)];
  const on = (el: Element, type: string, fn: (e: PointerEvent) => void) => {
    el.addEventListener(type, fn as EventListener);
    offs.push(() => el.removeEventListener(type, fn as EventListener));
  };

  const name = root.querySelector(".card-name");
  if (name) {
    // Measured only with the real font in place; until then the letters keep their natural widths and weight.
    let isReady = false;
    let isBound = true;
    offs.push(() => {
      isBound = false;
    });
    document.fonts.ready.then(() => {
      if (!isBound) return;
      freezeWidths(chars);
      isReady = true;
    });
    const weigh = (weight: (el: HTMLElement) => number) =>
      chars.forEach((el) => gsap.to(el, { fontWeight: weight(el), duration: 0.45, ease: "power2.out", overwrite: "auto" }));
    on(name, "pointermove", (e) => {
      if (!isReady) return;
      const reach = name.getBoundingClientRect().height * 0.75;
      weigh((el) => {
        const r = el.getBoundingClientRect();
        const distance = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
        return BASE_WEIGHT + 200 * Math.max(0, 1 - distance / reach);
      });
    });
    on(name, "pointerleave", () => weigh(() => BASE_WEIGHT));
  }

  root.querySelectorAll<HTMLElement>(".card-action.primary, .card-btn:not(.quiet)").forEach((el) => {
    const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
    on(el, "pointermove", (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.18);
      y((e.clientY - r.top - r.height / 2) * 0.3);
    });
    on(el, "pointerleave", () => {
      x(0);
      y(0);
    });
  });

  return () => offs.forEach((off) => off());
}
