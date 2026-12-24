/**
 * How full the case study's progress bar is, 0–1, with one equal segment per panel. The first segment
 * fills during the hold (the first panel building itself); each later one fills as its panel slides in.
 */
export function caseFill(pinProgress: number, hold: number, distance: number, panels: number): number {
  const scrolled = pinProgress * (hold + distance);
  const built = hold > 0 ? Math.min(1, scrolled / hold) : 1;
  const travelled = distance > 0 ? Math.min(1, Math.max(0, (scrolled - hold) / distance)) : 0;
  return (built + (panels - 1) * travelled) / panels;
}
