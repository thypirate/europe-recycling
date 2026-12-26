import { defineConfig } from "@playwright/test";

// The smoke test runs against the Vite dev server at the base path from
// vite.config.ts. The viewport is a common phone size, because one check in
// PROJECT-IMPROVEMENTS.md asks to "Check it on a phone".
const BASE_URL = "http://127.0.0.1:5173/europe-recycling/";

export default defineConfig({
  testDir: "./e2e",
  reporter: "list",
  use: {
    browserName: "chromium",
    baseURL: BASE_URL,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 5173",
    url: BASE_URL,
    reuseExistingServer: true,
  },
});
