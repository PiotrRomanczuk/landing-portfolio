"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// Registered once for the whole app; every motion module imports GSAP from here.
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const POINTER_OK = `(hover: hover) and (pointer: fine) and ${MOTION_OK}`;

/**
 * Counts `el` up from 0 to its `data-to` value, keeping the thousands separator the markup started with.
 * A from() tween on a setter: 0 is written at once, even when the tween is delayed or waits for a scroll
 * trigger (the final number never flashes first), and reverting the tween puts the final number back.
 */
export function countUp(el: HTMLElement, vars: gsap.TweenVars = {}): gsap.core.Tween {
  const grouped = (el.textContent ?? "").includes(",");
  let current = Number(el.dataset.to ?? 0);
  const state = {
    get value() {
      return current;
    },
    set value(next: number) {
      current = next;
      const n = Math.round(next);
      el.textContent = grouped ? n.toLocaleString("en-US") : String(n);
    },
  };
  return gsap.from(state, { value: 0, duration: 1.6, ease: "power2.out", ...vars });
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
