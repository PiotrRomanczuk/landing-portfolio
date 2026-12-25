import { expect, type Page } from "@playwright/test";

// Shared by the portfolio specs that look at the first seconds of the page.

export const LIGHT = "rgb(246, 245, 241)";
export const DARK = "rgb(10, 11, 14)";

export const background = (page: Page) =>
  page.locator(".v5d-root").evaluate((el) => getComputedStyle(el).backgroundColor);

/** The live clock is filled in by an effect, so its text means React and the motion layer have started. */
export const hydrated = (page: Page) => expect(page.getByText(/^\d{2}:\d{2} cet$/).first()).toBeAttached();

/** Counts CSS transitions as they start: a theme that changes after the first paint starts well over a thousand. */
export const countTransitions = (page: Page) =>
  page.addInitScript(() => {
    const state = window as unknown as { transitions: number };
    state.transitions = 0;
    document.addEventListener("transitionrun", () => state.transitions++, true);
  });
export const transitions = (page: Page) =>
  page.evaluate(() => (window as unknown as { transitions: number }).transitions);

/**
 * One changed character in server-rendered text is enough for React to give up on hydrating and render the document
 * again. Returns the check that it really did: without it a renamed class would quietly turn this into a normal load.
 */
export async function breakHydration(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/portfolio", async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/(class="fluency-axis-label">)([^<]+)/, "$1$2!");
    await route.fulfill({ response, body: html });
  });
  return () => expect(errors.join(" "), "this test has to break hydration for real").toMatch(/#418|hydrat/i);
}
