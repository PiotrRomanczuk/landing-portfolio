import { expect, test, type Page } from "@playwright/test";
import { TALK } from "@/data/talk";
import { UI } from "@/data/ui";
import { stopClock } from "./helpers/clock";
import { onDesktopOnly } from "./helpers/once";
import { PORTFOLIO } from "./helpers/pages";
import { touching } from "./helpers/words";

/** "Let's talk": the addresses on the clipboard, the contact in the phone, and six strings to pluck. */
const EMAIL = "p.romanczuk@gmail.com";
const PHONE = "+48513602768";

const talk = (page: Page) => page.getByRole("region", { name: TALK.pl.title });
const copyButton = (page: Page, what: string) => talk(page).getByRole("button", { name: what });

test("the end of the page repeats the ways to get in touch", async ({ page }) => {
  await page.goto(PORTFOLIO.pl);
  for (const [name, href] of [[UI.pl.whatsapp, /^https:\/\/wa\.me\/48513602768\?text=./], [UI.pl.email, `mailto:${EMAIL}`], [UI.pl.cv, "/Romanczuk_Piotr_CV_PL.pdf"]] as const) {
    await expect(talk(page).getByRole("link", { name })).toHaveAttribute("href", href);
  }
  await expect(talk(page)).toContainText(EMAIL);
  await expect(talk(page)).toContainText("513 602 768");
});

test("copy puts the address and the number on the clipboard and says so", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await stopClock(page);
  await page.goto(PORTFOLIO.pl);
  for (const [what, value] of [[UI.pl.emailLabel, EMAIL], [UI.pl.phoneLabel, PHONE]] as const) {
    // Two such buttons stand side by side, so the name of each says what it copies.
    await expect(copyButton(page, what)).toHaveAccessibleName(`${UI.pl.copy} ${what}`);
    await copyButton(page, what).click();
    await expect(copyButton(page, what)).toHaveAccessibleName(`${UI.pl.copied} ${what}`);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(value);
    await page.clock.runFor(3000);
    await expect(copyButton(page, what)).toHaveAccessibleName(`${UI.pl.copy} ${what}`);
  }
});

test("when the browser refuses the clipboard, nothing is called copied and the address is selected instead", async ({ page }) => {
  onDesktopOnly();
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => {
      const refused = Promise.reject<void>(new DOMException("refused", "NotAllowedError"));
      // Told two frames later: by then the button would have changed.
      refused.catch(() => requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(window, { wasRefused: true }))));
      return refused;
    };
  });
  await page.goto(PORTFOLIO.pl);
  await copyButton(page, UI.pl.emailLabel).click();
  await page.waitForFunction(() => "wasRefused" in window);
  // Looked at once: a few seconds later the button says "copy" again in any case.
  expect(await copyButton(page, UI.pl.emailLabel).textContent()).toContain(UI.pl.copy);
  expect(await page.evaluate(() => getSelection()?.toString().trim())).toBe(EMAIL);
});

test("with larger letters in a narrow window no address runs under the button that copies it", async ({ page }) => {
  onDesktopOnly();
  await page.goto(PORTFOLIO.pl);
  for (const [width, letters] of [[1440, 24], [390, 16], [390, 20], [390, 24], [320, 24]]) {
    await page.setViewportSize({ width, height: 844 });
    await page.addStyleTag({ content: `html { font-size: ${letters}px }` });
    expect(await touching(page.locator(".copies > div")), `${width} px, letters of ${letters} px`).toEqual([]);
  }
});

test("the contact saved in a phone carries name, employer, number, e-mail and site", async ({ request }) => {
  onDesktopOnly();
  const card = await request.get("/kontakt.vcf");
  expect(card.status()).toBe(200);
  expect(card.headers()["content-type"]).toContain("text/vcard");
  const lines = (await card.text()).split("\r\n");
  expect([lines[0], lines.at(-2)]).toEqual(["BEGIN:VCARD", "END:VCARD"]);
  expect(lines).toEqual(
    expect.arrayContaining(["FN:Piotr Romańczuk", "ORG:Iliard", "TITLE:Product Owner", `TEL;TYPE=CELL:${PHONE}`, `EMAIL;TYPE=INTERNET:${EMAIL}`, "URL:https://romanczuk.online"]),
  );
});

const strings = (page: Page) => page.locator("svg.strings");

/** Writes down which strings leave their straight line. */
async function openStrings(page: Page) {
  await stopClock(page);
  await page.goto(PORTFOLIO.pl);
  await strings(page).evaluate((drawing) => {
    const rung = new Set<number>();
    Object.assign(window, { rung });
    const paths = [...drawing.querySelectorAll("path")];
    new MutationObserver(() => paths.forEach((path, index) => path.getBBox().height > 1 && rung.add(index))).observe(drawing, { attributeFilter: ["d"], subtree: true });
  });
  await strings(page).scrollIntoViewIfNeeded();
  await expect(strings(page)).toBeInViewport({ ratio: 1 });
}

/** Lets the time run, then tells which strings rang meanwhile and whether all are straight again. */
async function after(page: Page, ms: number) {
  await page.clock.runFor(ms);
  return strings(page).evaluate((drawing) => {
    const { rung } = window as unknown as { rung: Set<number> };
    const rang = [...rung].sort();
    rung.clear();
    return { rang, areStraight: [...drawing.querySelectorAll("path")].every((path) => path.getBBox().height === 0) };
  });
}

async function crossStrings(page: Page) {
  const { x, y, width, height } = (await strings(page).boundingBox())!;
  await page.mouse.move(x + width / 2, y + 1);
  await page.mouse.move(x + width / 2, y + height - 1, { steps: 10 });
}

test("the strings ring under the mouse and come to rest", async ({ page }) => {
  await openStrings(page);
  // They answer once by themselves when they come into view.
  expect(await after(page, 5000)).toEqual({ rang: [0, 1, 2, 3, 4, 5], areStraight: true });
  expect(await after(page, 1000)).toEqual({ rang: [], areStraight: true });
  await crossStrings(page);
  expect(await after(page, 5000)).toEqual({ rang: [0, 1, 2, 3, 4, 5], areStraight: true });
});

test("the strings stay still with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openStrings(page);
  expect(await after(page, 1000)).toEqual({ rang: [], areStraight: true });
  await crossStrings(page);
  expect(await after(page, 1000)).toEqual({ rang: [], areStraight: true });
});
