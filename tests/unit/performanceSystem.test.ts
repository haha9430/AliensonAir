import { describe, expect, it } from "vitest";
import { comedyActDefinitions, trendDefinitions } from "@/content";
import type { PerformancePlan } from "@/domain/models/Performance";
import { simulatePerformance } from "@/domain/services/performanceSimulator";

describe("공연 시뮬레이션", () => {
  it("같은 편성과 난수 시드는 같은 결과를 만든다", () => {
    const plan: PerformancePlan = { id: "performance_test", type: "internet_video", theme: "test", performerIds: ["staff_glim_001"], actIds: [comedyActDefinitions[0].id], seed: 42, expectedRange: { min: 45, max: 61 }, trendEffectIds: [] };
    const input = { plan, baseStats: { physicalComedy: 58, seriousness: 36, intelligence: 45 }, effectiveStats: { physicalComedy: 66, seriousness: 40, intelligence: 52 }, condition: { mood: 55, fatigue: 10, confidence: 56, relationship: 20, focus: 2 }, act: comedyActDefinitions[0], trend: trendDefinitions[0] };
    expect(simulatePerformance(input)).toEqual(simulatePerformance(input));
  });
});
