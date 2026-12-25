import { expect, type Page } from "@playwright/test";
import type { Locale } from "@/data/locale";
import { STRUMMY, STRUMMY_PARTS, type StrummyPart } from "@/data/strummy";
import { expectAlive } from "./board";
import { PORTFOLIO } from "./pages";

/** The section with the owner's product: a list of parts, and the real screen of the chosen one. */
export const section = (page: Page) => page.getByRole("region", { name: "Strummy", exact: true });
export const button = (page: Page, part: StrummyPart, locale: Locale = "pl") =>
  section(page).getByRole("button", { name: STRUMMY[locale].parts[part.id].name });
export const part = (id: string) => STRUMMY_PARTS.find((one) => one.id === id)!;

/** On a phone the picture stands above the list, and both fit on one screen when the end of the list is at its bottom. */
export async function openStrummy(page: Page, locale: Locale = "pl") {
  await page.goto(PORTFOLIO[locale]);
  await expectAlive(page, locale);
  await section(page).getByRole("button").last().evaluate((last) => last.scrollIntoView({ block: "end", behavior: "instant" }));
}

/** With the mouse itself: click() may scroll and try again, and then the list slides under the pointer and opens another part. */
export async function point(page: Page, { id }: StrummyPart, locale: Locale = "pl") {
  const { x, y, width, height } = (await button(page, part(id), locale).boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
}
export async function press(page: Page, one: StrummyPart, locale: Locale = "pl") {
  await point(page, one, locale);
  await page.mouse.down();
  await page.mouse.up();
}

/** What a visitor sees when all has come to rest: the marked button, the caption, the picture in the frame and the marks on it. */
const seen = (page: Page) =>
  section(page).evaluate((strummy) => {
    const [pressed, ...others] = strummy.querySelectorAll("button[aria-pressed=true] b");
    const captions = [...strummy.querySelectorAll("[role=status] p")].filter((p) => getComputedStyle(p).visibility === "visible");
    const frame = strummy.querySelector("[data-layer=top]")!.getBoundingClientRect();
    // In the middle of what the window shows of the frame.
    const [top, bottom] = [Math.max(frame.top, 0), Math.min(frame.bottom, innerHeight)];
    const picture = document.elementsFromPoint(frame.x + frame.width / 2, (top + bottom) / 2).find((element) => element instanceof HTMLImageElement);
    const marks = [...strummy.querySelectorAll("[data-layer=top] .pen")].map((pen) => pen.getBoundingClientRect());
    const isInside = (mark: DOMRect) =>
      mark.left > frame.left - 1 && mark.right < frame.right + 1 && mark.top > frame.top - 1 && mark.bottom < frame.bottom + 1;
    return {
      pressed: others.length ? "more than one" : pressed?.textContent,
      captions: captions.map((p) => p.textContent),
      picture: picture?.complete && picture.naturalWidth > 0 ? picture.alt : "none",
      isFaded: Number(getComputedStyle(strummy.querySelector("[data-layer=top] .plane")!).opacity) < 0.5,
      marksInFrame: marks.filter(isInside).length,
      isMoving: strummy.getAnimations({ subtree: true }).some(({ playState }) => playState === "running"),
    };
  });

/** A part without a screen of its own is shown as the faded dashboard, and its caption says why. */
export async function expectPart(page: Page, { id, screen, marks }: StrummyPart, locale: Locale = "pl") {
  const { parts, screens } = STRUMMY[locale];
  await expect
    .poll(() => seen(page), { message: `the screen of "${id}"`, intervals: [100] })
    .toEqual({
      pressed: parts[id].name,
      captions: [parts[id].shows],
      picture: screens[screen ?? "dashboard"],
      isFaded: !screen,
      marksInFrame: marks?.length ?? 0,
      isMoving: false,
    });
}
