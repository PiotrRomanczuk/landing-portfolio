import type { Dial } from "./dial";

/** "Play from 2015": the date goes back to the first day and stops at every marked one on the way to today. */
export function createTour(button: HTMLButtonElement, dial: Dial, last: number, words: { play: string; stop: string }, lift: () => void) {
  let timer = 0;
  let isOn = false;

  function end() {
    clearTimeout(timer);
    isOn = false;
    button.textContent = words.play;
  }

  function goTo(place: number) {
    if (place > last) return end();
    timer = window.setTimeout(() => dial.glide(place, 620, () => isOn && goTo(place + 1)), place === 1 ? 700 : 560);
  }

  function toggle() {
    if (isOn) {
      dial.stop();
      end();
      dial.settle();
      return;
    }
    isOn = true;
    button.textContent = words.stop;
    lift();
    dial.glide(0, dial.place() > 0.1 ? 500 : 0, () => isOn && goTo(1));
  }

  return { toggle, end };
}
