import { countUp, gsap, ScrollTrigger } from "@/lib/motion/gsap";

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

  // The first panel belongs to caseEntrance; each of the others builds in its own way as it slides in.
  const build = [null, scalePanel, hardPanel, statusPanel];
  gsap.utils.toArray<HTMLElement>(sec.querySelectorAll(".case-panel")).forEach((panel, i) => {
    // A window of the panel's own journey across the screen, given as where its left edge is.
    const during = (start: number, end: number): ScrollTrigger.Vars => ({
      trigger: panel,
      containerAnimation: move,
      start: `left ${start}%`,
      end: `left ${end}%`,
      scrub: true,
    });
    build[i]?.(gsap.utils.selector(panel), during);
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
    sec.classList.remove("is-h");
    gsap.set(sec, { clearProps: "marginLeft,width" });
    idx.textContent = "01";
  };
}

type Scope = ReturnType<typeof gsap.utils.selector>;
type During = (start: number, end: number) => ScrollTrigger.Vars;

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

/** Share of the window height: the approach before the pin, and again the hold after it. */
const HOLD = 0.8;

/**
 * Between scrolling down and travelling sideways. The section arrives showing only its name, set large;
 * once pinned, the name settles into place and the rest of the first panel builds around it. Scrubbed,
 * so scrolling back takes it apart again.
 */
function caseEntrance(sec: HTMLElement): () => void {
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
    // Ends at 2 exactly: the timeline's length is what keeps it in step with the pin.
    .from(q(".case-spec .case-li"), { x: 24, autoAlpha: 0, duration: 0.2, stagger: 0.04 }, 1.6);

  return measure;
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
