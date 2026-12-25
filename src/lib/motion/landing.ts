/**
 * A link from another page may lead to a section of this one. While the page comes to life it still grows (the board, the
 * cookie question), so the visitor is put on the section once more. Whoever reloads or comes back keeps their place.
 */
export function landOnSection() {
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (visit?.type !== "navigate" || !location.hash) return;
  const section = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  requestAnimationFrame(() => {
    // Further away than a window: the visitor has already gone somewhere else.
    if (section && Math.abs(section.getBoundingClientRect().top) < window.innerHeight) section.scrollIntoView({ behavior: "instant" });
  });
}
