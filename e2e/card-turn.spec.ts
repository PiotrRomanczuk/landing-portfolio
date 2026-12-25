import { expect, test, type Page } from "@playwright/test";
import { card, expectSide, placeOf, sideUp, takeCard, turnButton } from "./helpers/card";
import { onDesktopOnly } from "./helpers/once";
import { CARD } from "./helpers/pages";

/** The card in a visitor's hands: with the button, with the keyboard, tapped, and turned like a real one. */

/** Takes the card with the mouse and pulls it sideways by this share of its width, then lets go and leaves it alone. */
async function pull(page: Page, share: number) {
  const { left, middle, width } = await placeOf(page);
  const from = left + width * (share < 0 ? 0.95 : 0.05);
  await page.mouse.move(from, middle);
  await page.mouse.down();
  await page.mouse.move(from + width * share, middle, { steps: 12 });
  // A hand that stops before it lets go gives no push.
  await page.waitForTimeout(150);
  await page.mouse.up();
  await page.mouse.move(5, 5);
}

test("on the first visit it is dealt with its back up and turns to the front by itself", async ({ page }) => {
  await page.addInitScript(() => {
    // The first moment of the turn, before the page has painted anything.
    addEventListener("DOMContentLoaded", () => {
      const { m11 } = new DOMMatrixReadOnly(getComputedStyle(document.querySelector(".turner")!).transform);
      Object.assign(window, { firstSide: m11 < 0 ? "back" : "front" });
    });
  });
  await page.goto(CARD.pl);
  await expectSide(page, "front");
  expect(await page.evaluate(() => (window as unknown as { firstSide: string }).firstSide)).toBe("back");
  await expect(turnButton(page)).toHaveAttribute("aria-pressed", "false");
});

test("the button turns it to the back and to the front again, with the mouse and from the keyboard", async ({ page }) => {
  await takeCard(page);
  const button = turnButton(page);
  await button.click();
  await expectSide(page, "back");
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await button.press("Enter");
  await expectSide(page, "front");
  await button.press("Space");
  await expectSide(page, "back");
});

test("a click on the card itself turns it as well", async ({ page }) => {
  await takeCard(page);
  const { width } = await placeOf(page);
  for (const [x, side] of [[width * 0.2, "back"], [width * 0.8, "front"]] as const) {
    await card(page).click({ position: { x, y: 40 } });
    await page.mouse.move(5, 5);
    await expectSide(page, side);
  }
});

test("pulled past its edge it goes on to the other side, pulled a little it falls back", async ({ page }) => {
  onDesktopOnly();
  await takeCard(page);
  await pull(page, 0.3);
  await expectSide(page, "front");
  await pull(page, 0.7);
  await expectSide(page, "back");
  await expect(turnButton(page)).toHaveAttribute("aria-pressed", "true");
  await pull(page, -0.7);
  await expectSide(page, "front");
});

test("under the hand it stands as far as it was pulled", async ({ page }) => {
  onDesktopOnly();
  await takeCard(page);
  const { left, middle, width } = await placeOf(page);
  await page.mouse.move(left + width * 0.1, middle);
  await page.mouse.down();
  // So fast that the browser tells of two places only: nothing of the way may be lost.
  await page.mouse.move(left + width * 0.6, middle, { steps: 2 });
  // Half a card across is a quarter of a full turn: the card stands on its edge, once it no longer leans towards the mouse.
  const offEdge = () => card(page).evaluate((leaf) => Math.abs(new DOMMatrixReadOnly(getComputedStyle(leaf.querySelector(".turner")!).transform).m11));
  await expect.poll(offEdge, { intervals: [50] }).toBeLessThan(0.05);
  await page.mouse.up();
});

test("with reduced motion it lies with the front up from the start and turns at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(CARD.pl);
  expect(await sideUp(page)).toBe("front");
  await takeCard(page);
  await turnButton(page).click();
  // Looked at once, right after the click.
  expect(await sideUp(page)).toBe("back");
});

test.describe("under a finger", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  /** Real touch events: the browser itself decides whether the finger scrolls the page or turns the card. */
  async function swipe(page: Page, dx: number, dy: number) {
    const touch = await page.context().newCDPSession(page);
    const { left, middle, width } = await placeOf(page);
    const send = (type: "touchStart" | "touchMove" | "touchEnd", part = 0) =>
      touch.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: left + width / 2 - dx / 2 + dx * part, y: middle + dy * part }] });
    await send("touchStart");
    for (let step = 1; step <= 12; step++) await send("touchMove", step / 12);
    await send("touchEnd");
  }

  test("a swipe across turns it, a swipe up scrolls the page past it", async ({ page }) => {
    onDesktopOnly();
    await takeCard(page);
    await swipe(page, -260, 0);
    await expectSide(page, "back");
    // Slanted, as a thumb goes.
    await swipe(page, -60, -260);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(150);
    expect(await sideUp(page)).toBe("back");
  });
});

test("it stays whole when the page is scrolled", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(CARD.pl);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const { left, middle, width } = await placeOf(page);
  // Chrome once cut pieces out of the turned sides as soon as the page was scrolled. So the lower half of the card is compared.
  const clip = { x: Math.ceil(left), y: Math.ceil(middle), width: Math.floor(width), height: 90 };
  const before = await page.screenshot({ clip });
  await page.evaluate(() => scrollTo({ top: 120, behavior: "instant" }));
  const after = await page.screenshot({ clip: { ...clip, y: clip.y - 120 } });
  const different = await page.evaluate(async (pictures) => {
    const [one, other] = await Promise.all(
      pictures.map(async (picture) => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${picture}`)).blob());
        const paper = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
        paper.drawImage(image, 0, 0);
        return paper.getImageData(0, 0, image.width, image.height).data;
      }),
    );
    return one.filter((value, at) => Math.abs(value - other[at]) > 60).length / one.length;
  }, [before, after].map((picture) => picture.toString("base64")));
  expect(different, "the part of the card that looks different").toBeLessThan(0.01);
});
