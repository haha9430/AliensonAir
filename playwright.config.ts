import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  // Phaser 장면과 고해상도 래스터 UI의 실제 플레이 흐름을 순차 검증한다.
  workers: 1,
  globalSetup: "./tests/e2e/globalSetup.ts",
  preserveOutput: "always",
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "desktop-chromium",
      testMatch: ["firstPlay.desktop.spec.ts", "prologue.desktop.spec.ts", "officeHub.desktop.spec.ts", "visualQa.spec.ts"],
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
