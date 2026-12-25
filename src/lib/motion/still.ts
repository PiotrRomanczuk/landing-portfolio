/** True when the visitor asked their system for less motion. Read at the moment of moving, because the setting can change. */
export function wantsStill(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
