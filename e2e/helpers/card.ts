import { expect, type Page } from "@playwright/test";
import { CARD as COPY } from "@/data/card";
import type { Locale } from "@/data/locale";
import { CARD } from "./pages";

/** The business card on the first screen, and the button in the strip below that turns it. */
export const card = (page: Page) => page.locator(".leaf");
export const turnButton = (page: Page, locale: Locale = "pl") => page.getByRole("button", { name: COPY[locale].ways.turn.name });

/** How much of the front the visitor sees: 1 when it lies up, 0 when the card stands on its edge, -1 when the back lies up. */
export const facing = (page: Page) =>
  card(page).evaluate((leaf) => new DOMMatrixReadOnly(getComputedStyle(leaf.querySelector(".turner")!).transform).m11);

/** The side that lies up, seen in the middle of the card. Empty while the card is on its way from one side to the other. */
export const sideUp = async (page: Page) => {
  // Under a mouse the card leans, by no more than eight degrees.
  if (Math.abs(await facing(page)) < 0.98) return "";
  return card(page).evaluate((leaf) => {
    const { left, top, width, height } = leaf.getBoundingClientRect();
    const seen = document.elementFromPoint(left + width / 2, top + height / 2);
    return seen?.closest(".recto") ? "front" : seen?.closest(".verso") ? "back" : "";
  });
};

export const expectSide = (page: Page, side: "front" | "back") => expect.poll(() => sideUp(page), { message: "the side that lies up", intervals: [100] }).toBe(side);

/** Opens the page and waits until the card answers to hands and lies still: pressed too early, the button does nothing yet. */
export async function takeCard(page: Page, locale: Locale = "pl") {
  await page.goto(CARD[locale]);
  const button = turnButton(page, locale);
  for (const isBack of ["true", "false"]) {
    await expect(async () => {
      if ((await button.getAttribute("aria-pressed")) !== isBack) await button.click();
      await expect(button).toHaveAttribute("aria-pressed", isBack, { timeout: 200 });
    }).toPass();
  }
  await expect.poll(() => facing(page), { message: "the front lies up and still", intervals: [50] }).toBeGreaterThan(0.99999);
}

/** Where the card lies: its left edge, its middle and its width. */
export async function placeOf(page: Page) {
  const { x, y, width, height } = (await card(page).boundingBox())!;
  return { left: x, middle: y + height / 2, width };
}
