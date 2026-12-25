import type { Dial } from "./dial";

type Words = { play: string; stop: string };

/** "Play from 2015": the date goes back to the first day and stops at every marked one on the way to today. */
export function createTour(button: HTMLButtonElement, dial: Dial, last: number, words: Words, lift: () => void, onChange: (isOn: boolean) => void) {
  let timer = 0;
  let isOn = false;

  function turn(on: boolean) {
    isOn = on;
    button.textContent = on ? words.stop : words.play;
    onChange(on);
  }

  function end() {
    clearTimeout(timer);
    turn(false);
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
    turn(true);
    lift();
    dial.glide(0, dial.place() > 0.1 ? 500 : 0, () => isOn && goTo(1));
  }

  return { toggle, end, isOn: () => isOn };
}
