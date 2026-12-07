"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// Registered once for the whole app; every motion module imports GSAP from here.
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const POINTER_OK = `(hover: hover) and (pointer: fine) and ${MOTION_OK}`;

/** Counts `el` up to its `data-to` value, keeping the thousands separator the markup started with. */
export function countUp(el: HTMLElement, vars: gsap.TweenVars = {}): gsap.core.Tween {
  const to = Number(el.dataset.to ?? 0);
  const grouped = (el.textContent ?? "").includes(",");
  const state = { value: 0 };
  const write = () => {
    const n = Math.round(state.value);
    el.textContent = grouped ? n.toLocaleString("en-US") : String(n);
  };
  return gsap.to(state, { value: to, duration: 1.6, ease: "power2.out", onUpdate: write, ...vars });
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
