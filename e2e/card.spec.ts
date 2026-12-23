import { test, expect } from "@playwright/test";

/** Business card at / (PL) and /en: contact actions per device, language switch, vCard, share preview. */

test.describe("touch device (QR scan)", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("leads with WhatsApp, offers Call and vCard", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Piotr Romańczuk" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Napisz na WhatsApp/ }).first()).toHaveAttribute("href", /^https:\/\/wa\.me\/48513602768\?text=/);
    await expect(page.getByRole("link", { name: /Zadzwoń/ })).toHaveAttribute("href", "tel:+48513602768");
    await expect(page.getByRole("link", { name: /Zapisz kontakt/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Kopiuj/ })).toHaveCount(0);
  });

  test("language switch goes to English and back", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "EN", exact: true }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.getByRole("link", { name: /Save contact/ })).toBeVisible();
    await expect(page.locator(".card-root")).toHaveAttribute("lang", "en");
    await page.getByRole("link", { name: "PL", exact: true }).click();
    await expect(page.getByRole("link", { name: /Zapisz kontakt/ })).toBeVisible();
  });
});

test.describe("mouse device (laptop)", () => {
  test("leads with WhatsApp and copies the address", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await expect(page.getByRole("link", { name: /Zadzwoń/ })).toBeHidden();
    await expect(page.getByRole("link", { name: /Napisz na WhatsApp/ }).first()).toHaveAttribute("href", /^https:\/\/wa\.me\/48513602768\?text=Cze%C5%9B%C4%87%20Piotr/);
    await page.getByRole("button", { name: "Kopiuj e-mail" }).click();
    await expect(page.getByRole("button", { name: /Skopiowano/ })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("p.romanczuk@gmail.com");
  });

  test("recruiters reach the portfolio and the CV in one click", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /Pobierz CV \(PDF\)/ })).toHaveAttribute("href", "/Romanczuk_Piotr_CV.pdf");
    await page.getByRole("link", { name: /Zobacz portfolio/ }).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    await expect(page.locator(".work-row")).toHaveCount(6);
  });
});

test("vCard downloads with phone and e-mail", async ({ request }) => {
  const res = await request.get("/kontakt.vcf");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("text/vcard");
  const body = await res.text();
  expect(body).toContain("TEL;TYPE=CELL:+48513602768");
  expect(body).toContain("EMAIL;TYPE=INTERNET:p.romanczuk@gmail.com");
});

test("card pages advertise a share preview image", async ({ page, request }) => {
  for (const [path, og] of [["/", "/og/card/pl"], ["/en", "/og/card/en"]]) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`${og}$`));
    const res = await request.get(og);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  }
});

test("tutoring tiles link to their own landing pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Strona lekcji/ })).toHaveAttribute("href", "https://angielskizpiotrem.online");
  await expect(page.getByRole("link", { name: /Oferta i zapisy/ })).toHaveAttribute("href", "https://gitarawarszawa.pl");
});

test("Vector Digital links to its own site and drops the coming-soon note", async ({ page }) => {
  await page.goto("/");
  const lead = page.locator(".card-tile.lead");
  await expect(lead.getByRole("link", { name: /vectordigital\.pl/ })).toHaveAttribute("href", "https://vectordigital.pl");
  await expect(lead.locator(".card-soon")).toHaveCount(0);
});

test("Vector Digital offers a pre-filled WhatsApp brief and an e-mail fallback", async ({ page }) => {
  await page.goto("/");
  const lead = page.locator(".card-tile.lead");
  const wa = await lead.getByRole("link", { name: /Napisz na WhatsApp/ }).getAttribute("href");
  expect(decodeURIComponent(wa ?? "")).toContain("audytu procesów (Vector Digital)");
  await expect(lead.getByRole("link", { name: /lub e-mailem/ })).toHaveAttribute("href", /^mailto:p\.romanczuk@gmail\.com\?subject=/);
});

/** Message form. Nothing here reaches the inbox: every case is rejected or dropped before the Formspree call. */
test.describe("message form API", () => {
  const origin = { Origin: "http://localhost:3000" };
  const valid = { name: "Test", contact: "test@example.com", topic: "vector", message: "Hello there", lang: "pl", elapsedMs: 5000 };

  test("rejects foreign origins", async ({ request }) => {
    const res = await request.post("/api/card-message", { data: valid, headers: { Origin: "https://evil.example" } });
    expect(res.status()).toBe(403);
  });

  test("rejects invalid input", async ({ request }) => {
    for (const bad of [{ ...valid, message: "hi" }, { ...valid, contact: "x" }, { ...valid, topic: "nope" }]) {
      const res = await request.post("/api/card-message", { data: bad, headers: origin });
      expect(res.status()).toBe(400);
    }
  });

  test("drops honeypot and instant submissions silently (looks like success to bots)", async ({ request }) => {
    for (const spam of [{ ...valid, website: "http://spam.example" }, { ...valid, elapsedMs: 100 }]) {
      const res = await request.post("/api/card-message", { data: spam, headers: origin });
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    }
  });
});

test("message form shows a validation message and keeps the visitor's text", async ({ page }) => {
  await page.goto("/");
  const form = page.locator(".card-form");
  await form.getByLabel("Wiadomość").fill("hi");
  await form.getByLabel("E-mail lub telefon").fill("x");
  await page.waitForTimeout(2200); // past the bot timer, so the server validates instead of dropping
  await form.getByRole("button", { name: "Wyślij" }).click();
  await expect(form.getByRole("alert")).toContainText("Uzupełnij kontakt i wiadomość");
  await expect(form.getByLabel("Wiadomość")).toHaveValue("hi");
});

test("message form is mirrored in English", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("heading", { name: "Send a message" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send" })).toBeVisible();
});

test("card offers no Homelab or Blog tile", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Homelab" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Blog", exact: true })).toHaveCount(0);
  await expect(page.locator(".card-tile.more")).toHaveCount(2);
});

test("a guitar string rings when the mouse crosses it, and stays still with reduced motion", async ({ page }) => {
  const string = page.locator(".card-string path").first();
  const rest = "M0 20 Q50 20 100 20";
  const cross = async () => {
    const box = await page.locator(".card-string").first().boundingBox();
    if (!box) throw new Error("no string on the page");
    const y = box.y + box.height / 2;
    await page.mouse.move(150, y - 12);
    await page.mouse.move(150, y + 12);
  };

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await cross();
  await expect(string).toHaveAttribute("d", rest);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect(page.locator(".card-root")).toHaveAttribute("data-motion", "on");
  await expect(async () => {
    await cross();
    await expect(string).not.toHaveAttribute("d", rest, { timeout: 200 });
  }).toPass({ timeout: 10_000 });
});

test("reduced motion shows every row of the card at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".card-name")).toBeVisible();
  const tiles = page.locator(".card-tile");
  await expect(tiles).toHaveCount(5);
  for (const tile of await tiles.all()) {
    await expect(tile.locator(".card-body")).toHaveCSS("opacity", "1");
  }
});

test("the name keeps its spacing when the font arrives late", async ({ page }) => {
  const width = () => page.locator(".card-word").last().evaluate((el) => el.getBoundingClientRect().width);
  const settle = async () => {
    await expect(page.locator(".card-root")).toHaveAttribute("data-motion", "on");
    await page.evaluate(() => document.fonts.ready.then(() => new Promise(requestAnimationFrame)));
  };
  await page.goto("/");
  await settle();
  const expected = await width();

  await page.route("**/*.woff2", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  // A new URL and no HTTP cache (routing turns it off), so the fonts are fetched again.
  await page.goto("/?slow-fonts", { waitUntil: "commit" });
  await settle();
  expect(Math.abs((await width()) - expected)).toBeLessThan(1);
});

test("the chord diagram returns to C when reduced motion is switched on", async ({ page }) => {
  await page.goto("/");
  const chord = page.locator(".cv-chord");
  const dots = () => chord.locator(".cv-dot").evaluateAll((els) => els.map((el) => Number(el.getAttribute("cy"))));
  const rest = await dots();
  await chord.scrollIntoViewIfNeeded();
  await page.waitForTimeout(5500); // the progression plays once and ends on C
  await chord.hover();
  await expect(chord.locator(".cv-chord-name")).toHaveText("G");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(chord.locator(".cv-chord-name")).toHaveText("C");
  await expect.poll(dots).toEqual(rest);
});
