import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "@/data/locale";
import { STRUMMY, STRUMMY_PARTS, type StrummyPart } from "@/data/strummy";
import { expectAlive } from "./helpers/board";
import { stopClock } from "./helpers/clock";
import { onDesktopOnly } from "./helpers/once";
import { PORTFOLIO } from "./helpers/pages";

/** The owner's product, part by part: a list, and the real screen of the chosen part. */
const section = (page: Page) => page.getByRole("region", { name: "Strummy", exact: true });
const button = (page: Page, part: StrummyPart, locale: Locale = "pl") =>
  section(page).getByRole("button", { name: STRUMMY[locale].parts[part.id].name });
const part = (id: string) => STRUMMY_PARTS.find((one) => one.id === id)!;

/** On a phone the picture stands above the list, and both fit on one screen when the end of the list is at its bottom. */
async function openStrummy(page: Page, locale: Locale = "pl") {
  await page.goto(PORTFOLIO[locale]);
  await expectAlive(page, locale);
  await section(page).getByRole("button").last().evaluate((last) => last.scrollIntoView({ block: "end", behavior: "instant" }));
}

/** With the mouse itself: click() may scroll and try again, and then the list slides under the pointer and opens another part. */
async function point(page: Page, { id }: StrummyPart, locale: Locale = "pl") {
  const { x, y, width, height } = (await button(page, part(id), locale).boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
}
async function press(page: Page, one: StrummyPart, locale: Locale = "pl") {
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
async function expectPart(page: Page, { id, screen, marks }: StrummyPart, locale: Locale = "pl") {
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

for (const locale of ["pl", "en"] as const) {
  test(`every part shows its own screen and caption, or says why there is none yet (${locale})`, async ({ page }) => {
    if (locale === "en") onDesktopOnly();
    // Without the movement there is nothing to wait for: the eight parts take a second instead of half a minute.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openStrummy(page, locale);
    for (const one of STRUMMY_PARTS) {
      await press(page, one, locale);
      await expectPart(page, one, locale);
      await expect(button(page, one, locale)).toContainText(STRUMMY[locale].statuses[one.status]);
    }
  });
}

test("only what is built has a screen", () => {
  expect(STRUMMY_PARTS.filter(({ screen }) => !screen).map(({ id, status }) => [id, status])).toEqual([["lesson", "building"], ["billing", "waiting"]]);
});

test("the first part opens by itself when the visitor gets there", async ({ page }) => {
  await openStrummy(page);
  await expectPart(page, STRUMMY_PARTS[0]);
});

test("it works with the keyboard", async ({ page }) => {
  onDesktopOnly();
  await openStrummy(page);
  await button(page, part("songs")).focus();
  await page.keyboard.press("Tab");
  await expect(button(page, part("assignments"))).toBeFocused();
  await page.keyboard.press("Enter");
  await expectPart(page, part("assignments"));
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expectPart(page, part("theory"));
});

test("a mouse that rests on a part opens it, one that only crosses the list does not", async ({ page }) => {
  onDesktopOnly();
  await stopClock(page);
  await openStrummy(page);
  // Every part that is marked on the way is written down.
  await section(page).evaluate((strummy) => {
    const marked: string[] = [];
    Object.assign(window, { marked });
    new MutationObserver((changes) => {
      for (const { target } of changes) if (target instanceof Element && target.ariaPressed === "true") marked.push(target.querySelector("b")!.textContent);
    }).observe(strummy, { attributeFilter: ["aria-pressed"], subtree: true });
  });
  for (const id of ["billing", "assistant", "theory", "songs"]) {
    await page.clock.runFor(60);
    await point(page, part(id));
  }
  await page.clock.runFor(1000);
  await expectPart(page, part("songs"));
  expect(await page.evaluate(() => (window as unknown as { marked: string[] }).marked)).toEqual([STRUMMY.pl.parts.songs.name]);
});

test("a click opens the part it falls on, also when the picture begins above the window", async ({ page }) => {
  onDesktopOnly();
  await page.setViewportSize({ width: 1440, height: 780 });
  await openStrummy(page);
  await button(page, STRUMMY_PARTS[0]).evaluate((first) => scrollBy({ top: first.getBoundingClientRect().top - 40, behavior: "instant" }));
  await press(page, part("lesson"));
  await expectPart(page, part("lesson"));
});

test("the links lead to the app and to its code", async ({ page }) => {
  await page.goto(PORTFOLIO.pl);
  await expect(section(page).getByRole("link", { name: "strummy.online" })).toHaveAttribute("href", "https://strummy.online");
  await expect(section(page).getByRole("link", { name: STRUMMY.pl.repo })).toHaveAttribute("href", "https://github.com/PiotrRomanczuk/strummy");
});
