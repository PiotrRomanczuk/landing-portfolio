import { expect, test, type Page } from "@playwright/test";
import { BOARD } from "@/data/board-copy";
import { LOCALES } from "@/data/locale";
import { board, dateInWarsaw, expectDay, handle, mark, openBoard, readBoard, TODAY } from "./helpers/board";
import { onDesktopOnly } from "./helpers/once";
import { PORTFOLIO } from "./helpers/pages";

/** The board in a visitor's hands. Every expectDay also asks that no card is left moved, faded or in two columns. */

/** Takes the handle and carries it to a place on the axis: 2.5 is halfway from the third mark to the fourth. */
async function carry(page: Page, place: number) {
  const [first, last] = [(await mark(page, 0).boundingBox())!, (await mark(page, TODAY).boundingBox())!];
  const target = first.x + (place / TODAY) * (last.x - first.x);
  const box = (await handle(page).boundingBox())!;
  let x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  // The second look corrects the hand: the handle leans once by itself, and may have been taken just then.
  for (const steps of [12, 2]) {
    x += target - (await handle(page).boundingBox())!.x;
    await page.mouse.move(x, y, { steps });
  }
}

for (const locale of LOCALES) {
  test(`the board opens on today's date (${locale})`, async ({ page }) => {
    await openBoard(page, locale);
    await expectDay(page, TODAY, locale);
    await expect(handle(page, locale)).toContainText(dateInWarsaw(locale));
  });
}

test.describe("a visitor in New York on New Year's Eve", () => {
  test.use({ timezoneId: "America/New_York" });

  test("sees the new year as soon as it begins in Warsaw", async ({ page }) => {
    onDesktopOnly();
    const next = Number(dateInWarsaw("pl").slice(-4)) + 1;
    await page.clock.setFixedTime(new Date(`${next - 1}-12-31T23:00:00Z`));
    await openBoard(page);
    await expect(handle(page)).toHaveAttribute("aria-valuetext", `${BOARD.pl.today}, 01.01.${next}`);
    await expect(mark(page, TODAY)).toContainText(`01.01.${next}`);
  });
});

test("the date can be dragged to 2015 and back", async ({ page }) => {
  await openBoard(page);
  for (const place of [0, TODAY]) {
    await carry(page, place);
    await page.mouse.up();
    await expectDay(page, place);
  }
});

test("let go between two days, the date settles on the nearer one", async ({ page }) => {
  await openBoard(page);
  for (const [place, year, nearer] of [[2.35, "2022", 2], [2.7, "2024", 3]] as const) {
    await carry(page, place);
    await expect(handle(page)).toContainText(year);
    expect((await readBoard(page)).at).toBe(-1);
    await page.mouse.up();
    await expectDay(page, nearer);
  }
});

test("a click on a marked day goes there", async ({ page }) => {
  await openBoard(page);
  for (const place of [3, 0]) {
    await mark(page, place).click();
    await expectDay(page, place);
  }
});

test("arrows move the date by one day, Home and End to the first day and to today", async ({ page }) => {
  onDesktopOnly();
  await openBoard(page);
  await handle(page).focus();
  for (const [key, place] of [["ArrowLeft", TODAY - 1], ["Home", 0], ["ArrowRight", 1], ["ArrowUp", 2], ["ArrowDown", 1]] as const) {
    await page.keyboard.press(key);
    // The next key comes while the cards are still in the air.
    await expect.poll(async () => (await readBoard(page)).at, { intervals: [50] }).toBe(place);
  }
  await page.keyboard.press("End");
  await expectDay(page, TODAY);
});

test("four quick presses of an arrow move the date by four days", async ({ page }) => {
  onDesktopOnly();
  await openBoard(page);
  await handle(page).focus();
  for (let press = 0; press < 4; press++) await page.keyboard.press("ArrowLeft", { delay: 30 });
  await expectDay(page, TODAY - 4);
});

test("turning the phone keeps the chosen day", async ({ page }) => {
  await openBoard(page);
  await mark(page, 3).click();
  await expectDay(page, 3);
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: height, height: width });
  await expectDay(page, 3);
});

test("a screen reader hears the day the date has come to, and what stood under \"now\" then", async ({ page }) => {
  onDesktopOnly();
  const { cards, columns } = BOARD.pl;
  const told = board(page).getByRole("status");
  await page.goto(PORTFOLIO.pl);
  await expectDay(page, TODAY);
  await expect(told, "the entrance is not told").toBeEmpty();
  await handle(page).press("Home");
  await expect(told).toHaveText(`2015. ${columns.now}: ${cards.chef.title}.`);
  await handle(page).press("ArrowRight");
  await expect(told).toHaveText(`2020. ${columns.now}: ${cards.computers.title}.`);
  // Pulled to the very end, the date already stands on today when it is let go.
  await carry(page, TODAY + 0.4);
  await page.mouse.up();
  await expect(told).toContainText(`${dateInWarsaw("pl")}. ${columns.now}: ${cards.strummy.title}`);
});

test("walking back with the keyboard, the button above the board does not end up under the axis", async ({ page }) => {
  onDesktopOnly();
  await openBoard(page);
  const play = page.getByRole("button", { name: BOARD.pl.play });
  await board(page).locator(".board a:visible").last().focus();
  for (let press = 0; press < 12 && !(await play.evaluate((button) => button === document.activeElement)); press++) await page.keyboard.press("Shift+Tab");
  await expect(play).toBeFocused();
  // The page glides there.
  await expect
    .poll(async () => (await play.boundingBox())!.y - (await page.locator(".axis").boundingBox())!.height, { message: "from the axis to the button" })
    .toBeGreaterThanOrEqual(0);
});
