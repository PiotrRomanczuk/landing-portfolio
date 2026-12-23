import { gsap, ScrollTrigger } from "@/lib/motion/gsap";

const ringing = new WeakMap<Element, gsap.core.Tween>();

/** Pulls a string `amp` px at `at` (0–1 along its length) and lets it ring out. Thicker strings ring longer. */
export function pluck(string: Element, at = 0.5, amp = 12) {
  const path = string.querySelector("path");
  if (!path) return;
  ringing.get(string)?.kill();
  const state = { bend: amp };
  const tween = gsap.to(state, {
    bend: 0,
    duration: 1.1 + Number(path.getAttribute("stroke-width") ?? 1) * 0.25,
    ease: "elastic.out(1.1, 0.07)",
    onUpdate: () => path.setAttribute("d", `M0 20 Q${at * 100} ${20 + state.bend * 2} 100 20`),
  });
  ringing.set(string, tween);
}

/** Each string is drawn across the page, then rings once, when it scrolls into view. */
export function stringsOnScroll(root: Element) {
  root.querySelectorAll(".card-string").forEach((string, i) => {
    gsap.from(string, {
      scaleX: 0,
      transformOrigin: i % 2 ? "right center" : "left center",
      duration: 1.1,
      ease: "power3.inOut",
      scrollTrigger: { trigger: string, start: "top 96%", once: true },
    });
    ScrollTrigger.create({ trigger: string, start: "top 78%", onEnter: () => pluck(string, 0.3 + (i % 3) * 0.2, 12) });
  });
}

/** Mouse: crossing a string plucks it where the cursor passed, harder when it moved faster. */
export function strum(root: Element): () => void {
  const strings = Array.from(root.querySelectorAll(".card-string"));
  let last: number | null = null;
  const move = (e: PointerEvent) => {
    const from = last;
    last = e.clientY;
    if (from === null || from === e.clientY) return;
    strings.forEach((string) => {
      const box = string.getBoundingClientRect();
      const y = box.top + box.height / 2;
      if ((from - y) * (e.clientY - y) > 0) return;
      const speed = e.clientY - from;
      pluck(string, gsap.utils.clamp(0.05, 0.95, e.clientX / box.width), gsap.utils.clamp(-17, 17, speed * 0.8 + Math.sign(speed) * 5));
    });
  };
  const forget = () => {
    last = null;
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("scroll", forget, { passive: true });
  return () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("scroll", forget);
  };
}
