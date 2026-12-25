const PULL = 150;
const DRAG = 21;

/** One frame of a spring that brings an offset back to zero. Returns the new offset and its speed. */
export function pull(offset: number, speed: number, seconds: number, drag = DRAG): [number, number] {
  for (let i = 0, step = seconds / 4; i < 4; i++) {
    speed += (-PULL * offset - drag * speed) * step;
    offset += speed * step;
  }
  return [offset, speed];
}

/** Close enough to its place, and slow enough, to stand still (pixels). */
export const hasArrived = (offset: number, speed: number) => Math.abs(offset) < 0.25 && Math.abs(speed) < 4;
