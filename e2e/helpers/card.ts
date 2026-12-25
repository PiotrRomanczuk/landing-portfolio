import { expect, type Page } from "@playwright/test";
import { CARD as COPY } from "@/data/card";
import type { Locale } from "@/data/locale";
import { CARD } from "./pages";

/** The business card on the first screen, and the button in the strip below that turns it. */
export const card = (page: Page) => page.locator(".leaf");
export const turnButton = (page: Page, locale: Locale = "pl") => page.getByRole("button", { name: COPY[locale].ways.turn.name });

/** The side that lies up, seen in the middle of the card. Empty while the card is on its way from one side to the other. */
export const sideUp = (page: Page) =>
  card(page).evaluate((leaf) => {
    const { left, top, width, height } = leaf.getBoundingClientRect();
    const { m11 } = new DOMMatrixReadOnly(getComputedStyle(leaf.querySelector(".turner")!).transform);
    // Under a mouse the card leans, by no more than eight degrees.
    if (Math.abs(m11) < 0.98) return "";
    const seen = document.elementFromPoint(left + width / 2, top + height / 2);
    return seen?.closest(".recto") ? "front" : seen?.closest(".verso") ? "back" : "";
  });

export const expectSide = (page: Page, side: "front" | "back") => expect.poll(() => sideUp(page), { message: "the side that lies up", intervals: [100] }).toBe(side);

/** Opens the page and waits until the card answers to hands: pressed too early, the button does nothing yet. */
export async function takeCard(page: Page, locale: Locale = "pl") {
  await page.goto(CARD[locale]);
  const button = turnButton(page, locale);
  for (const isBack of ["true", "false"]) {
    await expect(async () => {
      if ((await button.getAttribute("aria-pressed")) !== isBack) await button.click();
      await expect(button).toHaveAttribute("aria-pressed", isBack, { timeout: 200 });
    }).toPass();
  }
  await expectSide(page, "front");
}

/** Where the card lies: its left edge, its middle and its width. */
export async function placeOf(page: Page) {
  const { x, y, width, height } = (await card(page).boundingBox())!;
  return { left: x, middle: y + height / 2, width };
}
