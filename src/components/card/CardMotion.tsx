"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, POINTER_OK, useGSAP } from "@/lib/motion/gsap";
import { playIntro, splitName } from "./cardIntro";
import { bindPointer } from "./cardPointer";
import { scrollScenes } from "./cardScroll";
import { stringsOnScroll } from "./cardStrings";

// Survives client-side navigation between / and /en, so the intro plays once per visit.
let hasPlayedIntro = false;

/**
 * GSAP layer for the business card. Renders nothing visible: it finds the surrounding .card-root and
 * animates it. Until it runs, card.css keeps the name hidden (with a timed fallback), so the
 * server-rendered page never flashes. Reduced motion: nothing here runs and everything is visible.
 */
export function CardMotion() {
  const anchor = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const root = anchor.current?.closest<HTMLElement>(".card-root");
    if (!root) return;
    root.dataset.motion = "on";

    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const chars = splitName(root);
      if (!hasPlayedIntro) playIntro(root, chars);
      hasPlayedIntro = true;
      stringsOnScroll(root);
      const stopScenes = scrollScenes(root);
      const stopPointer = window.matchMedia(POINTER_OK).matches ? bindPointer(root, chars) : undefined;
      return () => {
        stopScenes();
        stopPointer?.();
      };
    });
  });

  return <span ref={anchor} hidden />;
}
