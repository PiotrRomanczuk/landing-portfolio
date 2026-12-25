import { hasArrived, pull } from "@/lib/motion/spring";

type Piece = { el: HTMLElement; isSheet: boolean; height: number; y: number; speed: number };

/**
 * What lies under the cards: column headings and the yellow sheet of "now". On a phone the columns stand one under another,
 * so every card that comes or goes moves them; they glide with the same spring as the cards.
 */
export function createGround(board: HTMLElement) {
  const pieces: Piece[] = [...board.querySelectorAll<HTMLElement>(".col > :is(h3, .none, .ground)")].map((el) => ({
    el,
    isSheet: el.classList.contains("ground"),
    height: 0,
    y: 0,
    speed: 0,
  }));

  /** The edge that moves: the lower one of the sheet, the upper one of a text. Null when it is not on the page. */
  function edgeOf({ el, isSheet }: Piece): number | null {
    const box = el.getBoundingClientRect();
    if (!box.height) return null;
    return isSheet ? box.bottom : box.top;
  }

  function paint({ el, isSheet, height, y }: Piece) {
    if (!y) el.style.transform = "";
    else el.style.transform = isSheet ? `scaleY(${((height + y) / height).toFixed(5)})` : `translateY(${y.toFixed(2)}px)`;
  }

  return {
    /** Where everything is seen now, with the place taken off so that the change can be measured. */
    lift(): (number | null)[] {
      const seen = pieces.map(edgeOf);
      for (const { el } of pieces) el.style.transform = "";
      return seen;
    },
    /** After the change: everything sets off from where it was seen. */
    follow(seen: (number | null)[]) {
      pieces.forEach((piece, index) => {
        const from = seen[index];
        const to = edgeOf(piece);
        piece.y = from === null || to === null ? 0 : from - to;
        piece.height = piece.el.offsetHeight;
      });
      pieces.forEach(paint);
    },
    /** One frame. Returns false when everything stands still. */
    step(seconds: number): boolean {
      let isMoving = false;
      for (const piece of pieces) {
        if (!piece.y && !piece.speed) continue;
        [piece.y, piece.speed] = pull(piece.y, piece.speed, seconds);
        if (hasArrived(piece.y, piece.speed)) piece.y = piece.speed = 0;
        else isMoving = true;
        paint(piece);
      }
      return isMoving;
    },
    settle() {
      for (const piece of pieces) {
        piece.y = piece.speed = 0;
        paint(piece);
      }
    },
  };
}
