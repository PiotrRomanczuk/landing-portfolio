import { expect, test, type Page } from "@playwright/test";
import { expectDay, handle, mark, openBoard, TODAY } from "./helpers/board";
import { onDesktopOnly } from "./helpers/once";

/** How a card comes to its place: in full ink from the first frame, never as pale text or a plate that fades. */
test.beforeEach(onDesktopOnly);

/** Looks at one card in every frame while the date is moved, until all of the card rests. */
async function watch(page: Page, id: string, moveDate: () => Promise<void>) {
  const frames = page.evaluate(async (name) => {
    const card = document.querySelector<HTMLElement>(`[data-id=${name}]`)!;
    const [title, ...texts] = card.children;
    const styles = (property: "opacity" | "clipPath") => [card, ...texts].map((element) => getComputedStyle(element)[property]);
    const isMoving = () => card.style.transform || card.getAnimations({ subtree: true }).some(({ playState }) => playState === "running");
    const seen: { isPlate: boolean; ink: string; opacity: string[]; covers: string[] }[] = [];
    for (let frame = 0, calm = NaN; frame < 900 && !(calm > 30); frame++) {
      await new Promise(requestAnimationFrame);
      if (card.closest(".bench")) continue;
      calm = isMoving() ? 0 : calm + 1;
      seen.push({ isPlate: card.matches(".fly"), ink: getComputedStyle(title).color, opacity: styles("opacity"), covers: styles("clipPath") });
    }
    return seen;
  }, id);
  await moveDate();
  const all = await frames;
  return { all, plate: all.filter(({ isPlate }) => isPlate), landed: all.slice(all.findLastIndex(({ isPlate }) => isPlate) + 1) };
}
const isCovered = ({ covers }: { covers: string[] }) => covers.some((cover) => cover !== "none");

test("a card that was not on the board is uncovered from the left", async ({ page }) => {
  await openBoard(page);
  await mark(page, TODAY - 1).click();
  await expectDay(page, TODAY - 1);
  const { all } = await watch(page, "billing", () => mark(page, TODAY).click());
  expect(all[0].covers[0], "covered to the right edge").toContain("100%");
  expect(isCovered(all.at(-1)!)).toBe(false);
  expect(all.flatMap(({ opacity }) => opacity).filter((value) => value !== "1")).toEqual([]);
});

/** From January to November 2026, when Iliard comes to "now": the date goes there by itself, or in the visitor's hand. */
const WAYS = {
  "that flies there after a click": (page: Page) => mark(page, TODAY - 1).click(),
  "pulled there by hand": async (page: Page) => {
    const [from, to, next] = await Promise.all([handle(page), mark(page, TODAY - 1), mark(page, TODAY)].map(async (place) => (await place.boundingBox())!));
    const [x, y] = [from.x + from.width / 2, from.y + from.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + to.x - from.x + (next.x - to.x) * 0.2, y, { steps: 12 });
    await page.mouse.up();
  },
};

for (const [way, moveDate] of Object.entries(WAYS)) {
  test(`a card ${way} lands as plain text at once`, async ({ page }) => {
    await openBoard(page);
    await mark(page, TODAY - 2).click();
    await expectDay(page, TODAY - 2);
    const { all, plate, landed } = await watch(page, "iliard", () => moveDate(page));
    expect(plate.length, "it flies").toBeGreaterThan(5);
    expect(new Set(plate.map(({ ink }) => ink))).toEqual(new Set(["rgb(255, 213, 0)"]));
    expect(new Set(landed.map(({ ink }) => ink)), "one ink, no half-tones").toEqual(new Set([all.at(-1)!.ink]));
    expect(landed.flatMap(({ opacity }) => opacity).filter((value) => value !== "1")).toEqual([]);
    expect(landed.some(isCovered), "its text is uncovered only if nobody holds the date").toBe(moveDate === WAYS["that flies there after a click"]);
    await expectDay(page, TODAY - 1);
  });
}
