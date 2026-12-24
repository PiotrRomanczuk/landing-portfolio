import { countUp, gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { caseEntrance, HOLD } from "./caseEntrance";
import { caseFill } from "./caseProgress";
import { PANEL_BUILDS } from "./casePanels";

const counts = (panel: Element) => gsap.utils.toArray<HTMLElement>(panel.querySelectorAll(".case-count"));

/**
 * Wide screens: the case study breaks out of the text column to the full window and pins. Before anything
 * moves sideways the first panel assembles itself (caseEntrance); then the four panels travel sideways
 * while the page scrolls down.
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

  const distance = () => track.scrollWidth - document.documentElement.clientWidth;
  // Scroll spent on the entrance, with the section pinned and the track still.
  const hold = () => Math.round(window.innerHeight * HOLD);
  // Created first, so the triggers below are measured with its pin spacing in place.
  const pin = ScrollTrigger.create({
    trigger: sec,
    pin: true,
    start: "top top",
    end: () => `+=${hold() + distance()}`,
    invalidateOnRefresh: true,
    onUpdate: (self) =>
      sec.style.setProperty("--case-p", caseFill(self.progress, hold(), distance(), PANEL_BUILDS.length).toFixed(4)),
  });
  const measure = caseEntrance(sec);
  const onRefreshInit = () => {
    fit();
    measure();
  };
  ScrollTrigger.addEventListener("refreshInit", onRefreshInit);

  const move = gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: {
      trigger: sec,
      scrub: 0.7,
      start: () => pin.start + hold(),
      end: () => `+=${distance()}`,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        idx.textContent = `0${Math.min(4, Math.floor(self.progress * 3.999) + 1)}`;
      },
    },
  });

  // Each panel after the first builds in its own way as it slides in.
  gsap.utils.toArray<HTMLElement>(sec.querySelectorAll(".case-panel")).forEach((panel, i) => {
    // A window of the panel's own journey across the screen, given as where its left edge is.
    const during = (start: number, end: number): ScrollTrigger.Vars => ({
      trigger: panel,
      containerAnimation: move,
      start: `left ${start}%`,
      end: `left ${end}%`,
      scrub: true,
    });
    PANEL_BUILDS[i]?.(gsap.utils.selector(panel), during);
    counts(panel).forEach((el) =>
      countUp(el, { scrollTrigger: { trigger: panel, containerAnimation: move, start: "left 60%", once: true } }),
    );
  });

  const shot = sec.querySelector(".case-spec");
  if (shot) {
    gsap.to(shot, {
      xPercent: 8,
      ease: "none",
      scrollTrigger: {
        trigger: sec,
        start: () => pin.start + hold(),
        end: () => `+=${window.innerWidth}`,
        scrub: true,
      },
    });
  }

  return () => {
    ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
    sec.style.removeProperty("--case-large");
    sec.style.removeProperty("--case-p");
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
    counts(panel).forEach((el) => countUp(el, { scrollTrigger: { trigger: panel, start: "top 70%", once: true } }));
  });
}
