import { gsap, ScrollTrigger, SplitText } from "@/lib/motion/gsap";

/** Everything below the case study: marquee, section rules, approach tiles, stack bars, closing line. */
export function sectionMotion(root: HTMLElement) {
  const q = gsap.utils.selector(root);

  // Tool strip: loops on its own and speeds up with the scroll.
  const inner = root.querySelector(".marquee-inner");
  if (inner) {
    const loop = gsap.to(inner, { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
    ScrollTrigger.create({
      trigger: root,
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const boost = 1 + Math.min(6, Math.abs(self.getVelocity()) / 350);
        gsap.to(loop, {
          timeScale: boost,
          duration: 0.25,
          overwrite: true,
          onComplete: () => gsap.to(loop, { timeScale: 1, duration: 1.2 }),
        });
      },
    });
  }

  // Section rules draw in from the left.
  q(".section-head .rule").forEach((rule) => {
    gsap.from(rule, { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "power3.inOut", scrollTrigger: { trigger: rule, start: "top 88%" } });
  });

  // "How I work" tiles arrive in batches.
  const tiles = q(".approach-tile");
  gsap.set(tiles, { y: 36, autoAlpha: 0 });
  ScrollTrigger.batch(tiles, {
    start: "top 86%",
    once: true,
    onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.1, ease: "power3.out" }),
  });

  // Stack bars grow with the scroll position.
  const fluency = root.querySelector(".fluency");
  if (fluency) {
    const scrub = { trigger: fluency, start: "top 82%", end: "bottom 70%", scrub: 0.6 };
    gsap.from(q(".fluency-bar"), { scaleX: 0, transformOrigin: "left center", ease: "none", stagger: 0.05, scrollTrigger: scrub });
    gsap.from(q(".fluency-tip"), { autoAlpha: 0, ease: "none", stagger: 0.05, scrollTrigger: scrub });
  }

  // Closing line: letters stand up as the contact section scrolls in. clamp() keeps the end reachable on tall screens.
  const talk = root.querySelector(".talk");
  if (talk) {
    const split = SplitText.create(talk, { type: "chars", mask: "chars" });
    gsap.from(split.chars, {
      yPercent: 105,
      rotation: 8,
      ease: "none",
      stagger: 0.06,
      scrollTrigger: { trigger: talk, start: "top 92%", end: "clamp(top 55%)", scrub: 0.5 },
    });
  }
}
