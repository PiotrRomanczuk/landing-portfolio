/**
 * Text that comes to the board is uncovered from the left, as if printed: at no moment is it paler than it should be. The
 * words of an empty column come in the same way (board.css).
 */
export function uncover(element: Element, delay = 0) {
  element.animate([{ clipPath: "inset(-0.5em calc(100% + 0.5em) -0.5em -0.5em)" }, { clipPath: "inset(-0.5em)" }], {
    delay,
    duration: 400,
    easing: "cubic-bezier(0.3, 0.7, 0.3, 1)",
    fill: "backwards",
  });
}
