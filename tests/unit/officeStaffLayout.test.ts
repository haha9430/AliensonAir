import { describe, expect, it } from "vitest";
import { createInitialGameState } from "@/domain/models/GameState";
import type { OfficeStaffActivity, OfficeStaffPresentation } from "@/domain/models/OfficeStaff";
import { assignOfficeStaffAnchors } from "@/domain/services/officeStaffLayout";
import { resolveOfficeStaffActivity } from "@/store/selectors";

const makeStaff = (staffId: string, activity: OfficeStaffActivity = "idle"): OfficeStaffPresentation => ({
  staffId,
  name: staffId,
  activity,
  mood: 50,
    staminaCurrent: 70,
    staminaMax: 70,
  selected: false,
});

describe("Office Hub 직원 배치", () => {
  it("현재 행동을 튜토리얼 상태의 Office 활동으로 변환한다", () => {
    const initial = createInitialGameState();
    const staffId = "character_01";
    expect(resolveOfficeStaffActivity(initial, staffId)).toBe("idle");
    expect(resolveOfficeStaffActivity({
      ...initial,
      selectedStaffId: staffId,
      hub: { ...initial.hub, openPanel: "personal-meeting" },
    }, staffId)).toBe("meeting");
    expect(resolveOfficeStaffActivity({
      ...initial,
      activeView: "performance",
      performancePlan: {
        id: "test", type: "internet_video", theme: "test", performerIds: [staffId], actIds: [], seed: 1,
        expectedRange: { min: 0, max: 0 }, trendEffectIds: [],
      },
    }, staffId)).toBe("shooting");
  });

  it("기본 표시 인원은 최대 3명이며 away 직원은 제외한다", () => {
    const staff = [
      makeStaff("staff_01"),
      makeStaff("staff_02", "away"),
      makeStaff("staff_03"),
      makeStaff("staff_04"),
      makeStaff("staff_05"),
    ];
    expect(assignOfficeStaffAnchors(staff).map((item) => item.staffId)).toEqual(["staff_01", "staff_03", "staff_04"]);
  });

  it("같은 배치에서 앵커를 중복하지 않고 결과가 안정적이다", () => {
    const staff = [makeStaff("staff_a", "meeting"), makeStaff("staff_b", "meeting"), makeStaff("staff_c", "meeting")];
    const first = assignOfficeStaffAnchors(staff);
    const second = assignOfficeStaffAnchors(staff);
    expect(new Set(first.map((item) => item.anchorId)).size).toBe(first.length);
    expect(second).toEqual(first);
    expect(first.every((item) => item.zoneId === "zone_meeting")).toBe(true);
  });

  it("행동 전용 앵커가 부족하면 같은 구역 대기 후 전역 idle 앵커를 사용한다", () => {
    const staff = Array.from({ length: 5 }, (_, index) => makeStaff(`planner_${index}`, "planning"));
    const placements = assignOfficeStaffAnchors(staff, 5);
    expect(placements.map((item) => item.anchorId)).toEqual([
      "planning_work_01",
      "planning_work_02",
      "planning_wait_01",
      "idle_aisle_01",
      "idle_aisle_02",
    ]);
  });
});
