"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Text crossed out with a line that is drawn when the reader gets to it. Without scripts it is simply crossed out. */
export function Strike({ children }: { children: ReactNode }) {
  const text = useRef<HTMLModElement>(null);

  useEffect(() => {
    const element = text.current;
    if (!element) return;
    const reached = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.classList.add("in");
        reached.disconnect();
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    reached.observe(element);
    return () => reached.disconnect();
  }, []);

  return (
    <del ref={text} className="strike">
      {children}
    </del>
  );
}
