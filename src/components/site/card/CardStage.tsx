"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { holdSection } from "@/lib/motion/landing";
import { attachCard } from "./engine/attach";

/** The first screen: holds the card and its strip, made by the server, and lets the card be turned by hand, by a tap or with the button. */
export function CardStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    holdSection()();
    return root.current ? attachCard(root.current) : undefined;
  }, []);

  return (
    <div ref={root} className="table">
      {children}
    </div>
  );
}
