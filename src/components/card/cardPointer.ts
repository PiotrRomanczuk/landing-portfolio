import { gsap } from "@/lib/motion/gsap";
import { pluck } from "./cardIntro";

/** Mouse-only extras: a light that follows the cursor over the featured tiles, a slight lean, magnetic buttons. */
export function bindPointer(root: Element): () => void {
  const offs: Array<() => void> = [];
  const on = (el: Element, type: string, fn: (e: PointerEvent) => void) => {
    el.addEventListener(type, fn as EventListener);
    offs.push(() => el.removeEventListener(type, fn as EventListener));
  };

  root.querySelectorAll<HTMLElement>(".card-featured .card-tile").forEach((el) => {
    gsap.set(el, { transformPerspective: 900 });
    const rotateX = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3" });
    const rotateY = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3" });
    on(el, "pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      rotateY((px - 0.5) * 4);
      rotateX((0.5 - py) * 4);
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
    });
    on(el, "pointerleave", () => {
      rotateX(0);
      rotateY(0);
    });
  });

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

  const strummy = root.querySelector(".card-tile.strummy");
  if (strummy) on(strummy, "pointerenter", () => pluck(root));

  return () => offs.forEach((off) => off());
}
