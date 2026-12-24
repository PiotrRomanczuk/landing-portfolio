import { gsap } from "@/lib/motion/gsap";

/** Share of the window height: the approach before the pin, and again the hold after it. */
export const HOLD = 0.8;

/**
 * Between scrolling down and travelling sideways. The section arrives showing only its name, set large;
 * once pinned, the name settles into place and the rest of the first panel builds around it. Scrubbed,
 * so scrolling back takes it apart again.
 */
export function caseEntrance(sec: HTMLElement): () => void {
  const q = gsap.utils.selector(sec.querySelector(".case-panel"));
  const [title] = q(".case-big") as HTMLElement[];
  const [name] = q(".case-name") as HTMLElement[];
  const [grid] = q(".case-grid") as HTMLElement[];
  // How large the name starts lives in a CSS variable, re-measured before every refresh. Invalidating
  // the timeline instead would drop the hidden start of every part that has not played yet.
  // offsetWidth ignores transforms. The name spans most of the panel.
  const measure = () =>
    sec.style.setProperty("--case-large", String(Math.max(1.2, Math.min(3, (grid.offsetWidth * 0.94) / name.offsetWidth))));
  measure();

  gsap
    .timeline({
      defaults: { ease: "power2.out" },
      scrollTrigger: {
        trigger: sec,
        scrub: 0.7,
        start: () => `top ${HOLD * 100}%`,
        end: () => `+=${Math.round(window.innerHeight * HOLD) * 2}`,
      },
    })
    // 0–1: still scrolling down, the name rises into view.
    .fromTo(title, { y: 120, autoAlpha: 0.2 }, { y: 0, autoAlpha: 1, duration: 1, ease: "none" }, 0)
    // 1–2: pinned. The name settles, the panel builds around it.
    .fromTo(sec, { "--case-k": 1 }, { "--case-k": 0, duration: 0.6, ease: "power2.inOut" }, 1)
    .from(q(".case-eye"), { y: 24, autoAlpha: 0, duration: 0.3 }, 1.5)
    .from(q(".case-lead"), { y: 30, autoAlpha: 0, duration: 0.35 }, 1.55)
    .from(q(".case-link"), { y: 30, autoAlpha: 0, duration: 0.35 }, 1.65)
    .from(q(".case-spec"), { x: 90, autoAlpha: 0, duration: 0.4 }, 1.5)
    // "amount" spreads the rows over a fixed 0.2 however many there are: the timeline must end at 2
    // exactly, since its length is what keeps it in step with the pin.
    .from(q(".case-spec .case-li"), { x: 24, autoAlpha: 0, duration: 0.2, stagger: { amount: 0.2 } }, 1.6);

  return measure;
}
