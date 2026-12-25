import { wantsStill } from "@/lib/motion/still";

type Parts = { root: HTMLElement; board: HTMLElement; track: HTMLElement };

/** The board is in view when it starts in the upper part of the window. */
const HIGH = 0.55;

/**
 * Brings the board into view when the date starts to move: the axis alone says little. In a low window, as on a phone held
 * sideways, there is no room for the introduction between them, so the board comes right under the axis.
 */
export function liftBoard({ root, board, track }: Parts) {
  const from = board.getBoundingClientRect().top;
  if (from < window.innerHeight * HIGH) return;
  const start = root.getBoundingClientRect().top;
  const top = from - start < window.innerHeight * HIGH ? start : from - track.offsetHeight - 24;
  window.scrollTo({ top: top + window.scrollY, behavior: wantsStill() ? "auto" : "smooth" });
}
