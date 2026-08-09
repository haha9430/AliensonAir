import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    setupFiles: ["tests/setup.ts"],
    include: [
      "tests/unit/gameStore.test.ts",
      "tests/unit/prologueCutscene.test.ts",
      "tests/unit/statGrowthSystem.test.ts",
      "tests/unit/trendSystem.test.ts",
      "tests/unit/performanceSystem.test.ts",
      "tests/unit/hubNavigation.test.ts",
      "tests/unit/officeZones.test.ts",
      "tests/unit/officeStaffLayout.test.ts",
      "tests/unit/scoutingService.test.ts",
      "tests/unit/traitSystem.test.ts",
      "tests/unit/recruitmentService.test.ts",
      "tests/unit/restService.test.ts",
      "tests/integration/contentValidation.test.ts",
      "tests/integration/tutorialFlow.test.ts",
      "tests/integration/saveLoad.test.ts"
    ],
  },
});
