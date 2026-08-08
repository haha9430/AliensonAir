import { describe, expect, it } from "vitest";
import type { StaffState } from "@/domain/models/Staff";
import { conductMeeting } from "@/domain/systems/meetingSystem";

const staff: StaffState = {
  id: "staff_test_001",
  baseStats: { physicalComedy: 40, seriousness: 40, intelligence: 40 },
  condition: { mood: 50, fatigue: 10, confidence: 50, relationship: 10, focus: 3 },
  experience: 0,
};

describe("개인 미팅", () => {
  it("선택한 능력치와 컨디션에 결과를 반영한다", () => {
    const outcome = conductMeeting(staff, "idea_exchange", "intelligence");
    expect(outcome.staff.baseStats).toEqual({ physicalComedy: 40, seriousness: 40, intelligence: 42 });
    expect(outcome.staff.condition.focus).toBe(1);
    expect(outcome.staff.condition.mood).toBe(54);
    expect(outcome.staff.condition.confidence).toBe(55);
    expect(outcome.staff.condition.relationship).toBe(18);
  });
});
