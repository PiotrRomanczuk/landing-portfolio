import { test, expect } from "@playwright/test";

/**
 * Polish letters live in separate latin-ext files (src/fonts). They only load when the font-family typed
 * in the *Ext call matches the name of the latin const; a mismatch falls back to Arial without a build error.
 */
const pages = [
  { path: "/", variables: ["--font-inter", "--font-jetbrains", "--font-newsreader", "--font-instrument"] },
  { path: "/portfolio", variables: ["--font-inter", "--font-jetbrains", "--font-newsreader"] },
];

for (const { path, variables } of pages) {
  test(`Polish letters use the site fonts on ${path}`, async ({ page }) => {
    await page.goto(path);
    for (const variable of variables) {
      const loaded = await page.evaluate(async (name) => {
        // The variables are set by a class on <body> or on the card layout wrapper.
        const host = [...document.querySelectorAll<HTMLElement>("body, body *")].find((el) =>
          getComputedStyle(el).getPropertyValue(name),
        );
        if (!host) return `${name} is not set`;
        const family = getComputedStyle(host).getPropertyValue(name).split(",")[0].replace(/["']/g, "").trim();

        const probe = document.createElement("span");
        probe.style.fontFamily = `var(${name})`;
        probe.textContent = "łąęśż";
        host.append(probe);
        probe.getBoundingClientRect(); // forces layout, which starts the font download
        await document.fonts.ready;
        probe.remove();

        return [...document.fonts].some(
          (face) =>
            face.family.replace(/["']/g, "") === family && /U\+0?100-/i.test(face.unicodeRange) && face.status === "loaded",
        );
      }, variable);
      expect(loaded, `latin-ext file for ${variable}`).toBe(true);
    }
  });
}
