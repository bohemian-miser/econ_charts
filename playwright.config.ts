import { defineConfig } from "@playwright/test";

/** Runs against the static export: `npm run build` first. */
export default defineConfig({
  testDir: "e2e",
  timeout: 120_000,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4173",
    viewport: { width: 1280, height: 1000 },
    // Set CHROMIUM to use an installed browser instead of Playwright's download.
    launchOptions: { executablePath: process.env.CHROMIUM || undefined },
  },
  webServer: {
    command: "python3 -m http.server 4173 --bind 127.0.0.1 --directory out",
    port: 4173,
    reuseExistingServer: false,
    stderr: "ignore",
  },
});
