import type { Page } from "@playwright/test";
import { handle } from "./board";

/** Real touch events, starting on the date: the browser itself decides whether the finger scrolls the page or moves the date. */
export async function swipe(page: Page, dx: number, dy: number) {
  const touch = await page.context().newCDPSession(page);
  const { x, y, width, height } = (await handle(page).boundingBox())!;
  const send = (type: "touchStart" | "touchMove" | "touchEnd", part = 0) =>
    touch.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: x + width / 2 + dx * part, y: y + height / 2 + dy * part }] });
  await send("touchStart");
  for (let step = 1; step <= 12; step++) await send("touchMove", step / 12);
  await send("touchEnd");
}
