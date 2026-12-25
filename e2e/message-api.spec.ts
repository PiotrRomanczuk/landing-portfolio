import { expect, test } from "@playwright/test";
import { LIMITS, parseCardMessage, TOPICS } from "@/lib/card-message";
import { onDesktopOnly } from "./helpers/once";

/**
 * What the server does not let through to the owner's inbox. Every message here is turned away or dropped before the inbox,
 * and is first shown to the rule itself: if the rule ever let it pass, the test stops there and nothing is sent.
 */
const API = "/api/card-message";
const message = { name: "", contact: "test@example.com", topic: "other", message: "Automatic test, please ignore.", lang: "pl", website: "", elapsedMs: 9000 };
const fromBot = { ...message, website: "http://spam.example" };

/** Sent by a page of the site itself, wherever it runs. */
const fromHere = (baseURL?: string) => ({ Origin: new URL(baseURL!).origin });

test.beforeEach(onDesktopOnly);

test("the rule itself lets a complete message through, in every topic", () => {
  for (const topic of TOPICS) {
    expect(parseCardMessage({ ...message, topic, contact: " test@example.com " })).toEqual({
      ok: true,
      value: { name: "", contact: message.contact, topic, message: message.message, lang: "pl" },
    });
  }
});

test("an incomplete message is turned away", async ({ request, baseURL }) => {
  const incomplete = [
    { ...message, message: "hi" },
    { ...message, message: "    a    " },
    { ...message, message: "a".repeat(LIMITS.message + 1) },
    { ...message, contact: "x" },
    { ...message, contact: "a".repeat(LIMITS.contact + 1) },
    { ...message, name: "a".repeat(LIMITS.name + 1) },
    { ...message, topic: "nope" },
    { ...message, topic: undefined },
    { lang: "pl", elapsedMs: 9000 },
    ["not", "a", "message"].length,
  ];
  for (const data of incomplete) {
    expect(parseCardMessage(data)).toEqual({ ok: false, reason: "invalid" });
    const answer = await request.post(API, { data: JSON.stringify(data), headers: { ...fromHere(baseURL), "Content-Type": "application/json" } });
    expect(answer.status(), JSON.stringify(data).slice(0, 80)).toBe(400);
  }
});

test("a message from a bot is dropped, and the bot does not learn it", async ({ request, baseURL }) => {
  for (const data of [fromBot, { ...message, elapsedMs: 100 }, { ...message, elapsedMs: undefined }]) {
    expect(parseCardMessage(data)).toEqual({ ok: false, reason: "spam" });
    const answer = await request.post(API, { data, headers: fromHere(baseURL) });
    expect(answer.status()).toBe(200);
    expect(await answer.json()).toEqual({ ok: true });
  }
});

// The messages below are a bot's as well: were the door open, they would still be dropped, with a 200 instead of these answers.
test("other sites cannot send in his name", async ({ request }) => {
  expect(parseCardMessage(fromBot).ok).toBe(false);
  expect((await request.post(API, { data: fromBot })).status(), "from nowhere").toBe(403);
  for (const Origin of ["https://evil.example", "https://romanczuk.online.evil.example", "http://localhost:1", "null"]) {
    expect((await request.post(API, { data: fromBot, headers: { Origin } })).status(), Origin).toBe(403);
  }
  for (const Origin of ["https://romanczuk.online", "https://www.romanczuk.online"]) {
    expect((await request.post(API, { data: fromBot, headers: { Origin } })).status(), Origin).toBe(200);
  }
});

test("there is no other way in: the form of the old portfolio is closed", async ({ request, baseURL }) => {
  expect((await request.post("/api/contact", { data: fromBot, headers: fromHere(baseURL) })).status()).toBe(404);
});

test("only JSON is read", async ({ request, baseURL }) => {
  const headers = fromHere(baseURL);
  expect((await request.post(API, { form: { website: "spam" }, headers })).status()).toBe(415);
  expect((await request.post(API, { data: "{ broken", headers: { ...headers, "Content-Type": "application/json" } })).status()).toBe(400);
});
