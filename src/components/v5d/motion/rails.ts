import { gsap } from "@/lib/motion/gsap";

/** Side rails: identity on the left, page index and "now" card on the right, arriving behind the headline. */
export function railsIntro(root: HTMLElement) {
  const q = gsap.utils.selector(root);
  // Only what the tweens set: "all" would also wipe the inline styles React put there.
  const clearProps = "transform,opacity,visibility";
  const tl = gsap.timeline({ delay: 0.5, defaults: { ease: "power3.out", clearProps } });

  tl.from(q(".gutter-l .mark"), { scale: 0, rotation: -90, duration: 0.7, ease: "back.out(1.7)" }, 0)
    .from(q(".gutter-meta > *"), { x: -14, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.15)
    .from(q(".anchors > *"), { x: 18, autoAlpha: 0, duration: 0.6, stagger: 0.07 }, 0.15)
    // The bars draw themselves in; their width belongs to the CSS active state.
    .from(q(".anchors .bar"), { scaleX: 0, transformOrigin: "left center", duration: 0.6, stagger: 0.07 }, 0.3)
    .from(q(".now-card"), { y: 20, autoAlpha: 0, duration: 0.7 }, 0.6)
    // The activity grid fills week by week, left to right.
    .from(
      q(".now-card .contrib span"),
      { scale: 0, duration: 0.4, ease: "back.out(2)", stagger: { each: 0.05, grid: [12, 7], axis: "y", from: "start" } },
      0.8,
    );
}
