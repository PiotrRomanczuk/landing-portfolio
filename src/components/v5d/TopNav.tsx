"use client";

import { useEffect, useRef } from "react";

export type NavItem = { id: string; label: string };

/**
 * Section bar for screens too narrow for the right-hand rail (CSS shows it below 1240px). Without it a
 * phone has no way to jump around a page that is some ten screens long.
 */
export function TopNav({ items, active }: { items: NavItem[]; active: string }) {
  const list = useRef<HTMLDivElement>(null);

  // Keep the current section's link in view inside the bar, which scrolls sideways when it is too long.
  useEffect(() => {
    const box = list.current;
    const current = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !current) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({
      left: current.offsetLeft - (box.clientWidth - current.offsetWidth) / 2,
      behavior: calm ? "auto" : "smooth",
    });
  }, [active]);

  return (
    <nav className="topnav" aria-label="Sections">
      <a className="topnav-mark" href="#intro" aria-label="Back to the top">
        pr
      </a>
      <div className="topnav-list" ref={list}>
        {items.map((item) => (
          <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}>
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
