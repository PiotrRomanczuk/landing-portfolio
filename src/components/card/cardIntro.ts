import { gsap, SplitText } from "@/lib/motion/gsap";

/** Splits the name into letters. The heading carries the full name as its label, so they need no extra ARIA. */
export function splitName(root: Element): HTMLElement[] {
  return SplitText.create(root.querySelectorAll(".card-word"), { type: "chars", aria: "none" }).chars as HTMLElement[];
}

/** Fixes the letters' widths, so one can get bolder without pushing the others. Call it once the font is loaded. */
export function freezeWidths(chars: HTMLElement[]) {
  const widths = chars.map((el) => el.getBoundingClientRect().width / parseFloat(getComputedStyle(el).fontSize));
  chars.forEach((el, i) => {
    el.style.width = `${widths[i]}em`;
  });
}

/**
 * First visit: the name rises letter by letter and the portrait settles into its frame.
 * Portrait, role, intro and contact buttons are never hidden: they are what a QR scan is for.
 */
export function playIntro(root: Element, chars: HTMLElement[]) {
  gsap.from(chars, { yPercent: 115, duration: 1, stagger: 0.035, ease: "power4.out", delay: 0.05 });
  gsap.from(root.querySelector(".card-photo img"), { scale: 1.25, duration: 1.6, ease: "power3.out" });
}
