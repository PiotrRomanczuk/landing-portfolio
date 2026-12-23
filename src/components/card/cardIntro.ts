import { countUp, gsap, SplitText } from "@/lib/motion/gsap";

/** Guitar strings on the Strummy tile: displace, then let an elastic ease ring them out. */
export function pluck(root: Element) {
  gsap.fromTo(
    root.querySelectorAll(".card-string"),
    { y: (i: number) => (i % 2 ? -4 : 4) },
    { y: 0, duration: 1.4, ease: "elastic.out(1.4, 0.1)", stagger: 0.045, overwrite: "auto" },
  );
}

/**
 * First visit: the name rises letter by letter, the three featured tiles unroll, then the rest follows.
 * Photo, role, intro and the contact buttons are never animated — they are what a QR scan is for.
 */
export function playIntro(root: Element) {
  const q = gsap.utils.selector(root);
  const name = root.querySelector(".card-name");
  const counter = root.querySelector<HTMLElement>(".card-count");
  const split = name ? SplitText.create(name, { type: "words,chars", mask: "chars" }) : null;
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  if (split) {
    tl.from(split.chars, { yPercent: 110, duration: 0.9, stagger: 0.028, ease: "power4.out", onComplete: () => split.revert() }, 0.05);
  }
  tl.fromTo(
    q(".card-featured .card-tile"),
    { clipPath: "inset(0% 0% 100% 0%)", y: 30 },
    { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.05, stagger: 0.12, ease: "power4.out", clearProps: "clipPath" },
    0.2,
  )
    .from(q(".card-featured .card-tile > *"), { y: 14, autoAlpha: 0, duration: 0.6, stagger: 0.03 }, 0.55)
    .from(q(".card-string"), { scaleX: 0, duration: 0.9, stagger: 0.06, ease: "power2.inOut" }, 0.8)
    .from(q(".card-more .card-tile"), { y: 18, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, 1)
    .from(q(".card-form"), { y: 18, autoAlpha: 0, duration: 0.7 }, 1.25)
    .from(q(".card-foot"), { autoAlpha: 0, duration: 0.6 }, 1.4)
    .add(() => pluck(root), 1.8);
  if (counter) tl.add(countUp(counter, { duration: 1.5 }), 0.9);

  gsap.to(q(".card-live-dot"), { scale: 0.55, autoAlpha: 0.4, duration: 1.3, ease: "sine.inOut", repeat: -1, yoyo: true });
}

/** Language switch (the other locale's page mounts): a short settle instead of replaying the whole intro. */
export function playSwitch(root: Element) {
  const q = gsap.utils.selector(root);
  gsap.from(q(".card-role, .card-intro, .card-tile, .card-form, .card-foot"), {
    y: 8,
    autoAlpha: 0,
    duration: 0.45,
    stagger: 0.03,
    ease: "power2.out",
  });
  gsap.to(q(".card-live-dot"), { scale: 0.55, autoAlpha: 0.4, duration: 1.3, ease: "sine.inOut", repeat: -1, yoyo: true });
}
