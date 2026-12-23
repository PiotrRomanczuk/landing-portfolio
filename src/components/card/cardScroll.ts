import { countUp, gsap } from "@/lib/motion/gsap";
import { CHORDS, dot } from "./chords";

const enter = (trigger: Element, start = "top 86%") => ({ trigger, start, once: true });

/** Row text: the title rises out of a mask, the rest follows. Opacity only, so readers and tabbing still reach it. */
function rowText(row: Element) {
  gsap.from(row.querySelector("h2 > span"), { yPercent: 115, duration: 1, ease: "power4.out", scrollTrigger: enter(row) });
  gsap.from(row.querySelectorAll(".card-text > :not(h2)"), {
    y: 22,
    opacity: 0,
    duration: 0.8,
    stagger: 0.07,
    ease: "power3.out",
    scrollTrigger: enter(row),
  });
  const counter = row.querySelector<HTMLElement>(".card-count");
  if (counter) countUp(counter, { scrollTrigger: enter(row) });
}

/** Vector Digital: the dark row opens to the full window while scattered papers fall into a ticked-off list. */
function papers(row: Element) {
  gsap.from(row.querySelector(".card-sheet"), {
    clipPath: "inset(0% 3% 0% 3% round 28px)",
    ease: "none",
    scrollTrigger: { trigger: row, start: "top bottom", end: "top 25%", scrub: true },
  });
  // Downwards only: on phones the picture sits right under the buttons.
  const scatter = [
    { x: -36, y: 30, rotation: -9 },
    { x: 90, y: 34, rotation: 11 },
    { x: -40, y: 50, rotation: 9 },
    { x: 60, y: -44, rotation: -8 },
  ];
  gsap
    .timeline({ scrollTrigger: { trigger: row, start: "top 70%", end: "top 12%", scrub: 0.8 } })
    .from(row.querySelectorAll(".cv-paper"), {
      x: (i: number) => scatter[i % 4].x,
      y: (i: number) => scatter[i % 4].y,
      rotation: (i: number) => scatter[i % 4].rotation,
      duration: 1,
      stagger: 0.12,
      ease: "power2.inOut",
    })
    .from(row.querySelectorAll(".cv-check"), { strokeDashoffset: 1, duration: 0.35, stagger: 0.12, ease: "none" }, 0.85);
}

/** Browser windows drift up a little slower than the page; the highlight and the screenshot move inside them. */
function browser(row: Element) {
  gsap.from(row.querySelector(".cv-window"), {
    y: 90,
    rotation: 2.5,
    ease: "none",
    scrollTrigger: { trigger: row, start: "top bottom", end: "center 55%", scrub: 0.6 },
  });
  const mark = row.querySelector("mark");
  if (mark) gsap.from(mark, { "--hl": "0%", duration: 1.1, delay: 0.4, ease: "power3.inOut", scrollTrigger: enter(row, "top 60%") });
  const shot = row.querySelector(".cv-shot img");
  if (shot) {
    gsap.fromTo(shot, { yPercent: 0 }, { yPercent: -14, ease: "none", scrollTrigger: { trigger: row, start: "top 60%", end: "bottom top", scrub: true } });
  }
}

/** Flash cards are dealt from one pile; the translation follows the word. */
function words(row: Element) {
  const tl = gsap.timeline({ scrollTrigger: enter(row, "top 65%") });
  tl.from(row.querySelectorAll(".cv-word"), { x: 0, y: 40, rotation: 0, opacity: 0, duration: 0.9, stagger: 0.14, ease: "back.out(1.5)" }).from(
    row.querySelectorAll(".cv-word span"),
    { opacity: 0, x: -10, duration: 0.5, stagger: 0.14, ease: "power2.out" },
    0.6,
  );
}

/** Guitar: the fingers walk through a short progression once, then change chord whenever the mouse comes back. */
function chords(row: Element): () => void {
  const dots = row.querySelectorAll<SVGCircleElement>(".cv-dot");
  const name = row.querySelector(".cv-chord-name");
  const show = (index: number) => {
    const chord = CHORDS[index % CHORDS.length];
    return gsap
      .timeline()
      .to(dots, {
        attr: { cy: (i: number) => dot(chord.frets[i]).cy, r: (i: number) => dot(chord.frets[i]).r },
        fillOpacity: (i: number) => dot(chord.frets[i]).fillOpacity,
        opacity: (i: number) => dot(chord.frets[i]).opacity,
        duration: 0.45,
        stagger: 0.02,
        ease: "power3.inOut",
      })
      .call(() => {
        if (name) name.textContent = chord.name;
      }, undefined, 0.2);
  };
  const tl = gsap.timeline({ scrollTrigger: enter(row, "top 60%") });
  [1, 2, 3, 0].forEach((index, beat) => tl.add(show(index), 0.5 + beat * 1.1));

  let current = 0;
  let change: gsap.core.Timeline | undefined;
  const next = () => {
    if (tl.isActive()) return;
    change?.kill();
    change = show(++current);
  };
  const box = row.querySelector(".cv-chord");
  box?.addEventListener("pointerenter", next);
  return () => {
    box?.removeEventListener("pointerenter", next);
    // Hover changes run outside the GSAP context, so put the first chord back by hand.
    change?.kill();
    dots.forEach((el, i) => {
      const { cy, r } = dot(CHORDS[0].frets[i]);
      el.setAttribute("cy", String(cy));
      el.setAttribute("r", String(r));
      el.removeAttribute("style");
    });
    if (name) name.textContent = CHORDS[0].name;
  };
}

/** Everything below the first screen: each row plays its own small scene as it scrolls in. */
export function scrollScenes(root: Element): () => void {
  const row = (id: string) => root.querySelector(`[aria-labelledby="tile-${id}"]`);
  root.querySelectorAll(".card-tile").forEach(rowText);

  const vector = row("vector");
  if (vector) papers(vector);
  [row("portfolio"), row("strummy")].forEach((el) => el && browser(el));
  const english = row("english");
  if (english) words(english);
  const guitar = row("guitar");
  const stopChords = guitar ? chords(guitar) : undefined;

  const form = root.querySelector(".card-form");
  if (form) gsap.from(form.children, { y: 30, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power3.out", scrollTrigger: enter(form, "top 82%") });

  const photo = root.querySelector(".card-photo");
  if (photo) gsap.to(photo, { yPercent: 8, ease: "none", scrollTrigger: { trigger: photo, start: "top top", end: "bottom top", scrub: true } });

  return () => stopChords?.();
}
