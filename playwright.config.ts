import { defineConfig } from "@playwright/test";

// CI tests the production build, the same artefact that ships. `next dev` also failed there on
// next/font/google: Google sometimes answers with /l/font?kit=…&skey=… URLs that Turbopack rejects
// ("queries have exactly one entry"). If a build hits this locally, the bad answer is cached: rm -rf .next.
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: "http://localhost:3000",
    screenshot: "off",
  },
  webServer: {
    command: isCI ? "npm run build && npm run start" : "npm run dev",
    url: "http://localhost:3000",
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
