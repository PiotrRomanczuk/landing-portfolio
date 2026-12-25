import { wantsStill } from "@/lib/motion/still";

type Parts = { root: HTMLElement; board: HTMLElement; track: HTMLElement };

/** The board is in view when it starts in the upper part of the window. */
const HIGH = 0.55;
/** So much of the board has to fit in the window below its introduction: the name of a column and one card, in pixels. */
const ENOUGH = 180;

/**
 * Brings the board into view when the date starts to move: the axis alone says little. In a low window, as on a phone held
 * sideways, there is no room for the introduction between them, so the board comes right under the axis. Everywhere else the
 * introduction stays, with the button that stops the tour.
 */
export function liftBoard({ root, board, track }: Parts) {
  const from = board.getBoundingClientRect().top;
  if (from < window.innerHeight * HIGH) return;
  const start = root.getBoundingClientRect().top;
  const isLow = window.innerHeight - (from - start) < ENOUGH;
  const top = isLow ? from - track.offsetHeight - 24 : start;
  window.scrollTo({ top: top + window.scrollY, behavior: wantsStill() ? "auto" : "smooth" });
}
