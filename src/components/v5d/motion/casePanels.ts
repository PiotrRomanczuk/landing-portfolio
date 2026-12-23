import { gsap } from "@/lib/motion/gsap";

type Scope = ReturnType<typeof gsap.utils.selector>;
export type During = (start: number, end: number) => ScrollTrigger.Vars;

/**
 * 02, the scale: the headline is wiped in from the left and the figures land in a wave. The figures sit
 * in the right half, so they wait until that half is on screen.
 */
function scalePanel(q: Scope, during: During) {
  gsap
    .timeline({ scrollTrigger: during(80, 30), defaults: { ease: "power2.out" } })
    .from(q(".case-eye"), { x: 40, autoAlpha: 0, duration: 0.3 }, 0)
    .fromTo(q(".case-h"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.6, ease: "power2.inOut" }, 0.1)
    .from(q(".case-lead"), { autoAlpha: 0, duration: 0.3 }, 0.6);
  gsap
    .timeline({ scrollTrigger: during(42, 4), defaults: { ease: "power2.out" } })
    .from(q(".case-nums"), { autoAlpha: 0, duration: 0.2 }, 0)
    .from(q(".case-num > *"), { y: 46, autoAlpha: 0, duration: 0.35, stagger: { each: 0.06, grid: "auto", from: "start" } }, 0.1);
}

/** 03, three hard things: the cards are dealt in from the right, each straightening as it lands. */
function hardPanel(q: Scope, during: During) {
  gsap
    .timeline({ scrollTrigger: during(80, 40), defaults: { ease: "power3.out" } })
    .from(q(".case-eye, .case-h"), { y: 40, autoAlpha: 0, duration: 0.4, stagger: 0.1 }, 0);
  gsap.from(q(".case-card"), {
    x: (i: number) => 220 + i * 140,
    y: 70,
    rotation: (i: number) => 7 + i * 4,
    autoAlpha: 0,
    duration: 0.6,
    stagger: 0.3,
    ease: "power3.out",
    scrollTrigger: during(72, 4),
  });
}

/** 04, honest status: the list is ticked off row by row, tag first. */
function statusPanel(q: Scope, during: During) {
  gsap
    .timeline({ scrollTrigger: during(80, 40), defaults: { ease: "power2.out" } })
    .from(q(".case-eye, .case-h"), { x: -50, autoAlpha: 0, duration: 0.35, stagger: 0.08 }, 0);
  gsap
    .timeline({ scrollTrigger: during(66, 4), defaults: { ease: "power2.out" } })
    .from(q(".case-li"), { autoAlpha: 0, duration: 0.2, stagger: 0.09 }, 0)
    .from(q(".case-li .mono"), { scale: 0, transformOrigin: "left center", duration: 0.25, ease: "back.out(2.5)", stagger: 0.09 }, 0)
    .from(q(".case-li > :last-child"), { x: -28, duration: 0.3, stagger: 0.09 }, 0);
}

/** One builder per panel, in order. The first panel belongs to caseEntrance. */
export const PANEL_BUILDS: Array<((q: Scope, during: During) => void) | null> = [null, scalePanel, hardPanel, statusPanel];
