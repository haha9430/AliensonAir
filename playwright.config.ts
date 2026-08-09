import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "on-first-retry",
  },
  webServer: {
    command: "node node_modules/vite/bin/vite.js preview --host 127.0.0.1",
    port: 4173,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: "desktop-chromium",
      testMatch: ["firstPlay.desktop.spec.ts", "prologue.desktop.spec.ts", "officeHub.desktop.spec.ts"],
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 720 } },
    },
    {
      name: "mobile-landscape",
      testMatch: "firstPlay.mobile-landscape.spec.ts",
      use: {
        ...devices["iPhone 13"],
        browserName: "chromium",
        viewport: { width: 800, height: 360 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "portrait-block",
      testMatch: "portraitBlock.spec.ts",
      use: {
        ...devices["iPhone 13"],
        browserName: "chromium",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
