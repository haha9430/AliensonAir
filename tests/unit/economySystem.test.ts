import { describe, expect, it } from "vitest";
import { createInitialGameState } from "@/domain/models/GameState";
import { createInitialStaffCondition, type StaffState } from "@/domain/models/Staff";
import type { PerformanceResult } from "@/domain/models/Performance";
import { applySettlement } from "@/domain/systems/economySystem";

const result: PerformanceResult = {
  performanceId: "performance_1",
  seed: 1,
  expectedRange: { min: 40, max: 60 },
  laughter: 50,
  quality: 50,
  stability: 50,
  buzz: 50,
  fanConversion: 10,
  revenue: 1_200,
  fansGained: 35,
  reputationGained: 4,
  companyExperienceGained: 12,
  staffExperienceGained: 8,
  fatigueChange: 15,
  moodChange: 6,
  causes: ["테스트 정산"],
  modifiers: [],
  settlementApplied: false,
};

describe("공연 정산", () => {
  it("회사·직원 보상을 한 번만 원자적으로 적용한다", () => {
    const company = { ...createInitialGameState().company, money: 5_000 };
    const staff: StaffState = { id: "character_01", baseStats: { popularity: 10, humor: 20, charisma: 30 }, maxStamina: 100, condition: createInitialStaffCondition(), experience: 0 };
    const settled = applySettlement(company, staff, result);
    expect(settled.company).toMatchObject({ money: 6_200, fans: 35, reputation: 4, experience: 12 });
    expect(settled.staff.experience).toBe(8);
    expect(settled.staff.condition).toMatchObject({ fatigue: 15, mood: 56 });
    expect(settled.result.settlementApplied).toBe(true);
    expect(applySettlement(settled.company, settled.staff, settled.result)).toEqual(settled);
  });
});
