import type { Locale } from "@/data/locale";
import { layoutAt } from "@/lib/board/layout";
import { dateAt, formatAt, isToday, timelineFor, todayInWarsaw } from "@/lib/board/time";
import { onEntrance } from "@/lib/motion/entrance";
import { wantsStill } from "@/lib/motion/still";
import { collectCards, placeCards, type Words } from "./cards";
import { listenToHands } from "./controls";
import { createDial } from "./dial";
import { createFlight } from "./flight";
import { liftBoard } from "./lift";
import { createTour } from "./tour";

/**
 * Brings the board to life. The server sends today's board as plain HTML; from here on the date decides which card stands
 * where. Returns a function that leaves everything as it was found.
 */
export function attachBoard(root: HTMLElement, { locale, serverToday, words }: { locale: Locale; serverToday: string; words: Words }) {
  const board = root.querySelector<HTMLElement>(".board");
  const track = root.querySelector<HTMLElement>(".track");
  const thumb = root.querySelector<HTMLElement>(".thumb");
  const play = root.querySelector<HTMLButtonElement>(".play");
  const told = root.querySelector<HTMLElement>(".told");
  if (!board || !track || !thumb || !play || !told) return () => {};

  const listening = new AbortController();
  const { signal } = listening;
  const browserToday = todayInWarsaw();
  // The page may have been made before midnight, and a visitor's clock may be wrong: the later date counts.
  const line = timelineFor(browserToday > serverToday ? browserToday : serverToday);
  const lastStop = root.querySelector(".stops li:last-child .name");
  if (lastStop) lastStop.textContent = formatAt(line.today, locale);

  const cards = collectCards(board);
  const flight = createFlight(board, cards);
  let shown = "";
  /** The date moves by itself during the entrance. Only what the visitor does is worth telling. */
  let isVisitors = false;

  function arrange(place: number, animate: boolean) {
    const today = isToday(line, place);
    const layout = layoutAt(dateAt(line, place), today);
    const key = Object.values(layout).map((column) => column.map((card) => card.id).join()).join("|") + today;
    if (key === shown) return;
    shown = key;
    const change = () => placeCards(board!, cards, layout, today, words, locale);
    if (animate && !wantsStill()) return flight.move(change, !dial.isMoving());
    change();
    flight.settle();
  }

  const dial = createDial({ track, thumb, line, locale, todayWord: words.today, onMove: arrange, onRest: tell });

  /** For those who listen: the day the date has come to, and what is in "now". */
  function tell() {
    if (!isVisitors || tour.isOn()) return;
    const now = cards.filter((card) => card.column === "now").sort((a, b) => a.index - b.index);
    const sentence = `${thumb!.querySelector(".when")?.textContent}. ${words.now}: ${now.map((card) => card.title.textContent).join(", ")}.`;
    if (told!.textContent !== sentence) told!.textContent = sentence;
  }

  /** The board keeps the height of its tallest day, so the page below stays still while the date moves. */
  function fit() {
    dial.measure();
    // Held meanwhile: Safari and Firefox lose the visitor's place in a page that gets shorter even for a moment.
    root.style.minHeight = `${root.offsetHeight}px`;
    board!.style.minHeight = "";
    let tallest = 0;
    for (let mark = 0; mark <= line.last; mark++) {
      placeCards(board!, cards, layoutAt(dateAt(line, mark), mark === line.last), mark === line.last, words, locale);
      // Not offsetHeight: it rounds, and the page below would move by the lost part of a pixel.
      tallest = Math.max(tallest, board!.getBoundingClientRect().height);
    }
    board!.style.minHeight = `${tallest}px`;
    root.style.minHeight = "";
    shown = "";
    dial.set(dial.place(), false);
  }

  const lift = () => liftBoard({ root, board, track });

  /** While the date moves by itself, the board keeps its height on a phone too (board.css): somebody may be reading below. */
  const keepHeight = (isKept: boolean) => root.toggleAttribute("data-plays", isKept);

  const tour = createTour(play, dial, line.last, words, lift, keepHeight);
  const stopEntrance = onEntrance({
    hold: () => {
      keepHeight(true);
      dial.set(0, false);
    },
    run: () => dial.glide(line.last, 1700, () => keepHeight(false)),
    skip: () => {
      keepHeight(false);
      dial.set(line.last, false);
    },
  });

  // Met for the first time, the handle leans once to show that it can be moved.
  const met = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    met.disconnect();
    if (!wantsStill() && !dial.isMoving()) thumb.classList.add("nudge");
  }, { threshold: 0.3 });
  met.observe(board);
  thumb.addEventListener("animationend", () => thumb.classList.remove("nudge"), { signal });

  /** From the first thing the visitor does, neither the entrance nor the hint is needed any more. */
  function begin() {
    isVisitors = true;
    met.disconnect();
    stopEntrance();
    thumb!.classList.remove("nudge");
  }
  function takeOver() {
    begin();
    tour.end();
  }

  play.addEventListener("click", () => {
    begin();
    tour.toggle();
  }, { signal });
  listenToHands({ track, thumb, dial, last: line.last, lift, takeOver, signal });

  let width = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    const wasOnItsWay = stopEntrance() || dial.isMoving();
    takeOver();
    dial.stop();
    fit();
    if (wasOnItsWay) dial.set(line.last, false);
  }, { signal });
  fit();
  document.fonts?.ready.then(() => !signal.aborted && fit());

  return () => {
    listening.abort();
    takeOver();
    dial.stop();
    flight.stop();
    flight.settle();
    dial.set(line.last, false);
    board.style.minHeight = "";
    thumb.style.transform = "";
  };
}
