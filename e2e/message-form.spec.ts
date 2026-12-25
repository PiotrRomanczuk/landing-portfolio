import { expect, test, type Page, type Route } from "@playwright/test";
import { LOCALES, type Locale } from "@/data/locale";
import { TALK } from "@/data/talk";
import { parseCardMessage } from "@/lib/card-message";
import { expectAlive } from "./helpers/board";
import { onDesktopOnly } from "./helpers/once";
import { PORTFOLIO } from "./helpers/pages";

/** "Prefer to write here?". The answers of the server are played by the test: nothing here may reach the owner's inbox. */
const API = "**/api/card-message";
const typed = { name: "Anna", contact: "anna@example.com", topic: "guitar", message: "Dzień dobry, piszę w sprawie lekcji." };

const form = (page: Page) => page.locator("form");
const field = (page: Page, label: string) => form(page).getByLabel(label);

/** Opens the form; for the page a minute has passed, as after a minute of writing. */
async function openForm(page: Page, locale: Locale = "pl") {
  // Whatever the server would accept is stopped here, so a broken test cannot send it either.
  await page.route(API, (route) => (parseCardMessage(route.request().postDataJSON()).ok ? route.abort() : route.continue()));
  await page.clock.install();
  await page.goto(PORTFOLIO[locale]);
  await expectAlive(page, locale);
  await page.clock.fastForward(60_000);
  await page.getByText(TALK[locale].form.open).click();
}

/** Plays the server from here on, and keeps what is sent to it. */
async function playServer(page: Page, answer: (route: Route) => Promise<void>) {
  const sent: unknown[] = [];
  await page.route(API, (route) => {
    sent.push(route.request().postDataJSON());
    return answer(route);
  });
  return sent;
}
const accept = (route: Route) => route.fulfill({ json: { ok: true } });

async function fill(page: Page, locale: Locale = "pl") {
  const { name, contact, topic, message } = TALK[locale].form;
  await field(page, name).fill(typed.name);
  await field(page, contact).fill(typed.contact);
  await field(page, topic).selectOption(typed.topic);
  await field(page, message).fill(typed.message);
}

const send = (page: Page, locale: Locale = "pl") => form(page).getByRole("button", { name: TALK[locale].form.send }).click();

for (const locale of LOCALES) {
  test(`a message is sent as it was typed, and the visitor reads that it went (${locale})`, async ({ page }) => {
    await openForm(page, locale);
    const sent = await playServer(page, accept);
    await fill(page, locale);
    await send(page, locale);
    // The form is gone, and with it the button that had the focus: a screen reader goes on from the answer.
    await expect(page.getByRole("status").filter({ hasText: TALK[locale].form.sent })).toBeFocused();
    await expect(form(page)).toHaveCount(0);
    // The rule of the server takes it, word for word.
    expect(sent.map(parseCardMessage)).toEqual([{ ok: true, value: { ...typed, lang: locale } }]);
  });
}

const { contact, failed, invalid, message, name, open, sending, topic } = TALK.pl.form;
const TROUBLE: [string, (route: Route) => Promise<void>][] = [
  ["there were too many messages", (route) => route.fulfill({ status: 429, json: { error: "throttled" } })],
  ["the server breaks down", (route) => route.fulfill({ status: 500, body: "" })],
  ["the connection is lost", (route) => route.abort()],
];

for (const [what, answer] of TROUBLE) {
  test(`when ${what}, the visitor reads what to do and keeps the text`, async ({ page }) => {
    await openForm(page);
    await playServer(page, answer);
    await fill(page);
    await send(page);
    const alert = form(page).getByRole("alert");
    await expect(alert).toContainText(failed);
    await expect(alert.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/48513602768/);
    for (const [label, text] of [[name, typed.name], [contact, typed.contact], [topic, typed.topic], [message, typed.message]]) {
      await expect(field(page, label)).toHaveValue(text);
    }
    await expect(form(page).getByRole("button", { name: TALK.pl.form.send })).toBeEnabled();
  });
}

test("an incomplete form is not sent: the visitor reads what is missing and stands in that field", async ({ page }) => {
  await openForm(page);
  const sent = await playServer(page, accept);
  await send(page);
  await expect(form(page).getByRole("alert")).toHaveText(invalid);
  await expect(field(page, contact)).toBeFocused();
  for (const label of [contact, message]) await expect(field(page, label)).toHaveAttribute("aria-invalid", "true");

  await field(page, contact).fill(typed.contact);
  await expect(field(page, contact)).toHaveAttribute("aria-invalid", "false");
  await field(page, message).fill("hej");
  await send(page);
  await expect(field(page, message)).toBeFocused();
  expect(sent).toEqual([]);

  // Complete, the same form goes: the silence above was not an accident.
  await field(page, message).fill(typed.message);
  await send(page);
  await expect.poll(() => sent).toHaveLength(1);
});

test("a second click while it is being sent sends nothing more", async ({ page }) => {
  await openForm(page);
  let answer = () => {};
  const isAnswered = new Promise<void>((resolve) => (answer = resolve));
  const sent = await playServer(page, (route) => isAnswered.then(() => accept(route)));
  await fill(page);
  await send(page);
  const button = form(page).getByRole("button", { name: sending });
  await expect(button).toBeDisabled();
  await button.click({ force: true });
  await field(page, contact).press("Enter");
  answer();
  await expect(page.getByText(TALK.pl.form.sent)).toBeVisible();
  expect(sent).toHaveLength(1);
});

test("a message sent before the scripts arrive does not end up in the address of the page", async ({ page, baseURL }) => {
  onDesktopOnly();
  await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort());
  await page.goto(PORTFOLIO.pl);
  await page.getByText(open).click();
  await fill(page);
  await page.route("**/*", (route) => route.fulfill({ contentType: "text/html", body: "" }));
  const asked = page.waitForRequest((request) => request.isNavigationRequest());
  await send(page);
  expect((await asked).url()).toBe(new URL(PORTFOLIO.pl, baseURL).href);
});
