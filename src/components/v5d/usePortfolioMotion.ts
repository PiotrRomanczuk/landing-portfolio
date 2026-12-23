"use client";

import { useEffect, type RefObject } from "react";
import { gsap, MOTION_OK, POINTER_OK, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { caseHorizontal, caseStacked } from "./motion/case";
import { heroGlow, heroIntro } from "./motion/hero";
import { railsIntro } from "./motion/rails";
import { sectionMotion } from "./motion/sections";

const WIDE = "(min-width: 900px) and (min-height: 620px)";
const NARROW = `(max-width: 899px) and ${MOTION_OK}, (max-height: 619px) and ${MOTION_OK}`;

/**
 * GSAP layer of the portfolio page. Reduced motion: none of it runs and the page is a plain document.
 * `layoutKey` is anything that changes the page height (the work filter), so pinned positions get re-measured.
 */
export function usePortfolioMotion(rootRef: RefObject<HTMLDivElement | null>, layoutKey: string) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      // v5d-motion.css keeps the hero hidden until this is set, so the server-rendered page never flashes.
      root.dataset.motion = "on";

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        heroIntro(root);
        railsIntro(root);
        sectionMotion(root);
      });
      mm.add(`${WIDE} and ${MOTION_OK}`, () => caseHorizontal(root));
      mm.add(NARROW, () => caseStacked(root));
      mm.add(POINTER_OK, () => heroGlow(root));
    },
    { scope: rootRef },
  );

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [layoutKey]);
}
