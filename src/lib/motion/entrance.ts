/** The board holds its first day until its code is here; if it never comes, the date shows today. */
const HOLD_DATE = `
  root.dataset.date = "hold";
  setTimeout(function () { delete root.dataset.date; }, 3500);`;

/**
 * The entrance of the card and of the portfolio, in two halves. The first runs before anything is painted, as a script inside
 * the page; the second is that of the card or the board, once its code is here.
 *
 * <html data-entrance="wait"> holds the first screen at the start of its movement until the fonts have come, "run" plays it.
 * <html data-date="hold"> shows the first day on the handle of the date axis.
 * Somebody who asked for less motion, came to a section, went back, or walks around the site sees the page as it is.
 */
export const entranceScript = ({ hasDate = false } = {}) => `(function () {
  var root = document.documentElement, visit = performance.getEntriesByType("navigation")[0];
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || location.hash) return;
  if (document.referrer.indexOf(location.origin + "/") === 0 || (visit && visit.type === "back_forward")) return;
  root.dataset.entrance = "wait";
  function start() {
    if (root.dataset.entrance !== "wait") return;
    root.dataset.entrance = scrollY < innerHeight / 2 ? "run" : "skip";
    dispatchEvent(new Event("entrance"));
  }
  addEventListener("DOMContentLoaded", function () { document.fonts.ready.then(start); });
  setTimeout(start, 900);${hasDate ? HOLD_DATE : ""}
})();`;

type Steps = {
  /** Stand at the first day. */
  hold: () => void;
  /** Go from the first day to today. */
  run: () => void;
  /** The visitor is already further down the page: be at today at once. */
  skip: () => void;
};

/** Takes the date over from the script above. The returned function ends the entrance and says whether it was still ahead. */
export function onEntrance({ hold, run, skip }: Steps): () => boolean {
  const root = document.documentElement;
  if (root.dataset.date !== "hold") return () => false;
  let timer = 0;
  let isAhead = true;
  const start = () => {
    if (root.dataset.entrance !== "run") {
      isAhead = false;
      skip();
      return;
    }
    timer = window.setTimeout(() => {
      isAhead = false;
      run();
    }, 260);
  };
  hold();
  delete root.dataset.date;
  if (root.dataset.entrance === "wait") window.addEventListener("entrance", start, { once: true });
  else start();

  return () => {
    clearTimeout(timer);
    window.removeEventListener("entrance", start);
    const wasAhead = isAhead;
    isAhead = false;
    return wasAhead;
  };
}
