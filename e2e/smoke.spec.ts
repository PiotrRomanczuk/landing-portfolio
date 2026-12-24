import { test, expect } from "@playwright/test";

/**
 * Smoke suite: the critical recruiter-facing flows, no mocks.
 * Runs against the dev server locally and the production build in CI (see playwright.config webServer).
 */

test("landing server-renders every project row (fail-open reveals)", async ({ page }) => {
  await page.goto("/portfolio");
  await expect(page.locator(".work-row")).toHaveCount(6);
  await expect(page.locator(".work-row-inner h3").first()).toHaveText("Strummy");
});

test("project detail card opens, traps focus, and closes on Escape", async ({ page }) => {
  await page.goto("/portfolio");
  await page.locator(".work-row-inner").first().click();
  const dialog = page.getByRole("dialog", { name: /Strummy/ });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("row-level security")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("work filters narrow the list", async ({ page }) => {
  await page.goto("/portfolio");
  await page.getByRole("button", { name: "shipping", exact: true }).click();
  await expect(page.locator(".work-row:not(.hidden)")).toHaveCount(2);
  await page.getByRole("button", { name: "all", exact: true }).click();
  await expect(page.locator(".work-row:not(.hidden)")).toHaveCount(6);
});

test("closed blog redirects to the business card", async ({ page }) => {
  for (const path of ["/blog", "/blog/three-production-lessons-from-shipping-strummy", "/blog/rss.xml"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/$/);
  }
});

test("portfolio has no Writing section while the blog is closed", async ({ page }) => {
  await page.goto("/portfolio");
  await expect(page.locator("#writing")).toHaveCount(0);
});

test("CV PDF is served", async ({ request }) => {
  const res = await request.get("/Romanczuk_Piotr_CV.pdf");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("pdf");
});

test("case study counters start at zero and land on the real numbers", async ({ page }) => {
  await page.goto("/portfolio");
  const commits = page.locator(".case-count").first();
  await expect(commits).toHaveText("0");
  await expect(async () => {
    await page.mouse.wheel(0, 400);
    await expect(commits).toHaveText("2,147", { timeout: 200 });
  }).toPass({ timeout: 20_000 });
});

test("reduced motion shows the case study and final numbers at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/portfolio");
  await expect(page.locator(".hero h1")).toBeVisible();
  await expect(page.locator(".case-count").first()).toHaveText("2,147");
  await expect(page.locator(".case-panel").last()).toBeVisible();
});

test("portfolio opened from a scrolled business card starts at the top", async ({ page }) => {
  await page.goto("/");
  const link = page.locator('.card-tiles a[href="/portfolio"]').first();
  await link.scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
  await link.click();
  await expect(page).toHaveURL(/\/portfolio$/);
  await expect(page.locator("#intro h1")).toBeVisible();
  // GSAP re-measures the page after mount, which used to cancel the scroll to the top.
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("portfolio hero fills the first screen on desktop", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) <= 900, "phones keep the compact hero");
  for (const size of [{ width: 1440, height: 900 }, { width: 1940, height: 1255 }]) {
    await page.setViewportSize(size);
    await page.goto("/portfolio");
    await expect(page.locator("#intro h1")).toBeVisible();
    const top = await page.locator(".case").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    expect(Math.abs(top - size.height)).toBeLessThanOrEqual(1);
  }
});

test("portfolio side rails animate in and end fully visible", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) <= 1240, "the rails only exist on wide screens");
  const parts = page.locator(".gutter-meta > *, .anchors > *, .now-card, .now-card .contrib span, .mark");
  const settled = () =>
    parts.evaluateAll((els) =>
      els.every((el) => {
        const s = getComputedStyle(el);
        return s.visibility === "visible" && s.opacity === "1" && s.transform === "none";
      }),
    );
  // Inline styles set by React (cell colours, link spacing) must survive the animation's clean-up.
  const inline = () =>
    parts.evaluateAll((els) => els.map((el) => (el as HTMLElement).style.cssText.match(/(background|margin-top)[^;]*/)?.[0] ?? ""));
  await page.goto("/portfolio");
  await page.locator('.v5d-root[data-motion="on"]').waitFor({ state: "attached" });
  expect(await settled()).toBe(false);
  const before = await inline();
  expect(before.filter(Boolean).length).toBeGreaterThan(5);
  await expect.poll(settled, { timeout: 8000 }).toBe(true);
  expect(await inline()).toEqual(before);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.locator('.v5d-root[data-motion="on"]').waitFor({ state: "attached" });
  expect(await settled()).toBe(true);
});

test("portfolio's pre-motion hiding leaves the blog's rails alone", async ({ page }) => {
  await page.goto("/portfolio");
  // The blog redirects while it is closed, so its shell (.v5d-root without data-motion) is recreated here.
  const visibility = await page.evaluate(() => {
    const shell = document.createElement("div");
    shell.className = "v5d-root";
    shell.innerHTML = '<div class="gutter-l-sticky">pr</div>';
    document.body.append(shell);
    return getComputedStyle(shell.firstElementChild!).visibility;
  });
  expect(visibility).toBe("visible");
});

test("case study builds its first panel before it travels sideways", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 900, "phones get the stacked case study");
  await page.goto("/portfolio");
  await expect(page.locator(".case.is-h")).toBeVisible();
  const height = page.viewportSize()!.height;
  const pinAt = await page.locator(".case").evaluate((el) => {
    const box = el.closest(".pin-spacer") ?? el;
    return Math.round(box.getBoundingClientRect().top + window.scrollY);
  });
  const state = () =>
    page.evaluate(() => ({
      trackX: Math.round(new DOMMatrix(getComputedStyle(document.querySelector(".case-track")!).transform).e),
      lead: Number(getComputedStyle(document.querySelector(".case-lead")!).opacity),
    }));
  const at = (offset: number) => page.evaluate((y) => window.scrollTo(0, y), pinAt + offset * height);

  // Pinned, nothing built yet: only the name is on screen.
  await at(0);
  await expect.poll(state).toEqual({ trackX: 0, lead: 0 });
  // Mid-build the sheet fills top to bottom: a row never shows before the one above it.
  await at(0.56);
  await expect
    .poll(async () => {
      const rows = await page.locator(".case-spec .case-li").evaluateAll((els) => els.map((el) => Number(getComputedStyle(el).opacity)));
      return rows[0] > 0 && rows[rows.length - 1] < 1 && rows.every((o, i) => i === 0 || o <= rows[i - 1]);
    })
    .toBe(true);
  // End of the hold: the panel is complete and has not moved.
  await at(0.8);
  await expect.poll(state).toEqual({ trackX: 0, lead: 1 });
  // Past the hold it travels.
  await at(1.4);
  await expect.poll(async () => (await state()).trackX).toBeLessThan(-200);

  // Each later panel builds as it slides in, and is complete once it fills the window.
  const width = page.viewportSize()!.width;
  const built = (n: number) =>
    page.locator(`.case-panel:nth-child(${n}) :is(.case-eye, .case-h, .case-num > *, .case-card, .case-li, .case-li > *)`).evaluateAll((els) =>
      els.every((el) => {
        const s = getComputedStyle(el);
        return s.opacity === "1" && s.visibility === "visible" && (s.transform === "none" || s.transform === "matrix(1, 0, 0, 1, 0, 0)");
      }),
    );
  expect(await built(3)).toBe(false);
  for (const n of [2, 3, 4]) {
    await at(0.8 + ((n - 1) * width) / height);
    await expect.poll(() => built(n)).toBe(true);
  }
});
