/**
 * A link from another page may lead to a section of this one. While the page comes to life it still grows (the board, the
 * cookie question), so the visitor is put on the section once more. Whoever reloads, comes back or has scrolled on keeps
 * their place: call this before the page changes, and what it returns after that.
 */
export function holdSection(): () => void {
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  // Not found by the name in the address: a stray "%" there cannot be decoded.
  const section = visit?.type === "navigate" ? document.querySelector(":target") : null;
  if (!section) return () => {};
  const { top } = section.getBoundingClientRect();
  // The last section may be too short to reach the top of the window.
  const isAtEnd = window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 8;
  if (Math.abs(top) > 8 && !(top > 0 && isAtEnd)) return () => {};
  return () => requestAnimationFrame(() => section.scrollIntoView({ behavior: "instant" }));
}
