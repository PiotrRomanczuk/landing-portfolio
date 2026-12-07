import { countUp, gsap, ScrollTrigger } from "@/lib/motion/gsap";

const counts = (panel: Element) => gsap.utils.toArray<HTMLElement>(panel.querySelectorAll(".case-count"));

/**
 * Wide screens: the case study breaks out of the text column to the full window, pins, and its four
 * panels travel sideways while the page scrolls down.
 */
export function caseHorizontal(root: HTMLElement): (() => void) | undefined {
  const sec = root.querySelector<HTMLElement>(".case");
  const track = root.querySelector<HTMLElement>(".case-track");
  const idx = root.querySelector<HTMLElement>(".case-idx");
  const column = sec?.closest("main");
  if (!sec || !track || !idx || !column) return;

  sec.classList.add("is-h");
  // The section lives in the centre column; stretch it to the window before every measurement.
  const fit = () =>
    gsap.set(sec, { marginLeft: -column.getBoundingClientRect().left, width: document.documentElement.clientWidth });
  fit();
  ScrollTrigger.addEventListener("refreshInit", fit);

  const distance = () => track.scrollWidth - document.documentElement.clientWidth;
  const move = gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: {
      trigger: sec,
      pin: true,
      scrub: 0.7,
      start: "top top",
      end: () => `+=${distance()}`,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        idx.textContent = `0${Math.min(4, Math.floor(self.progress * 3.999) + 1)}`;
      },
    },
  });

  gsap.utils.toArray<HTMLElement>(sec.querySelectorAll(".case-panel")).forEach((panel, i) => {
    const trigger =
      i === 0 ? { trigger: sec, start: "top 65%" } : { trigger: panel, containerAnimation: move, start: "left 70%" };
    gsap.from(panel.querySelectorAll(".case-in"), {
      y: 44,
      autoAlpha: 0,
      duration: 0.8,
      stagger: 0.09,
      ease: "power3.out",
      scrollTrigger: { toggleActions: "play none none reverse", ...trigger },
    });
    const nums = counts(panel);
    if (nums.length) {
      ScrollTrigger.create({
        trigger: panel,
        containerAnimation: move,
        start: "left 60%",
        once: true,
        onEnter: () => nums.forEach((el) => countUp(el)),
      });
    }
  });

  const shot = sec.querySelector(".case-spec");
  if (shot) {
    gsap.to(shot, {
      xPercent: 8,
      ease: "none",
      scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${window.innerWidth}`, scrub: true },
    });
  }

  return () => {
    ScrollTrigger.removeEventListener("refreshInit", fit);
    sec.classList.remove("is-h");
    gsap.set(sec, { clearProps: "marginLeft,width" });
    idx.textContent = "01";
  };
}

/** Narrow or short screens: the same panels stay stacked and reveal one after another. */
export function caseStacked(root: HTMLElement) {
  gsap.utils.toArray<HTMLElement>(root.querySelectorAll(".case-panel")).forEach((panel) => {
    gsap.from(panel.querySelectorAll(".case-in"), {
      y: 36,
      autoAlpha: 0,
      duration: 0.8,
      stagger: 0.08,
      ease: "power3.out",
      scrollTrigger: { trigger: panel, start: "top 78%" },
    });
    const nums = counts(panel);
    if (nums.length) {
      ScrollTrigger.create({ trigger: panel, start: "top 70%", once: true, onEnter: () => nums.forEach((el) => countUp(el)) });
    }
  });
}
