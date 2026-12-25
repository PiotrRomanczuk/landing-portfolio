import { defineConfig } from "@playwright/test";

// CI tests the production build, the same artefact that ships. Fonts are local files (src/fonts),
// so page builds do not depend on what Google Fonts answers.
const isCI = !!process.env.CI;
// PORT=3300 runs the tests against a site that is already served there.
const port = process.env.PORT ?? "3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: `http://localhost:${port}`,
    screenshot: "off",
  },
  webServer: {
    command: isCI ? "npm run build && npm run start" : "npm run dev",
    url: `http://localhost:${port}`,
    reuseExistingServer: !isCI,
    timeout: isCI ? 180_000 : 60_000,
  },
  projects: [
    {
      name: "desktop",
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
      },
    },
  ],
});
