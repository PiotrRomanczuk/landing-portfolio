import { countUp, gsap, SplitText } from "@/lib/motion/gsap";

/** Hero: the headline rises line by line out of a mask, the highlight sweeps in, the rest follows. */
export function heroIntro(root: HTMLElement) {
  const q = gsap.utils.selector(root);
  const h1 = root.querySelector<HTMLElement>(".hero h1");
  if (!h1) return;

  gsap.set(h1, { "--hlw": "0%" });
  SplitText.create(h1, {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    // Returned so a re-split (fonts arriving, a resize mid-intro) carries the tween over.
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.12,
        ease: "power4.out",
        delay: 0.1,
        // Hand the headline back to React as plain text once it has landed.
        onComplete: () => self.revert(),
      }),
  });
  gsap.to(h1, { "--hlw": "100%", duration: 0.9, ease: "power3.inOut", delay: 1 });
  gsap.from(q(".hero .status, .hero .deck, .hero .ctas, .hero .not-for, .hero .stat-row"), {
    y: 22,
    autoAlpha: 0,
    duration: 0.8,
    stagger: 0.1,
    ease: "power3.out",
    delay: 0.6,
  });
  q(".hero [data-to]").forEach((el) => countUp(el as HTMLElement, { delay: 1.1 }));

  // The hero recedes as the case study takes over.
  gsap.to(q(".hero"), {
    y: -40,
    scale: 0.97,
    autoAlpha: 0.2,
    ease: "none",
    scrollTrigger: { trigger: q(".hero")[0], start: "top top", end: "bottom top", scrub: true },
  });
}

/** Mouse only: a soft light follows the cursor across the hero. */
export function heroGlow(root: HTMLElement): (() => void) | undefined {
  const hero = root.querySelector<HTMLElement>(".hero");
  const glow = root.querySelector<HTMLElement>(".hero-glow");
  if (!hero || !glow) return;
  const x = gsap.quickTo(glow, "x", { duration: 0.9, ease: "power3" });
  const y = gsap.quickTo(glow, "y", { duration: 0.9, ease: "power3" });
  const move = (e: PointerEvent) => {
    const r = hero.getBoundingClientRect();
    x(e.clientX - r.left);
    y(e.clientY - r.top);
    gsap.to(glow, { autoAlpha: 1, duration: 0.5, overwrite: "auto" });
  };
  const leave = () => gsap.to(glow, { autoAlpha: 0, duration: 0.6, overwrite: "auto" });
  hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerleave", leave);
  return () => {
    hero.removeEventListener("pointermove", move);
    hero.removeEventListener("pointerleave", leave);
  };
}
