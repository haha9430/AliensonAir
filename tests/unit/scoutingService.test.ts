import { describe, expect, it } from "vitest";
import { scoutUnlockDefinitions, staffDefinitions } from "@/content";
import { createInitialGameState } from "@/domain/models/GameState";
import { createScoutUnlockContext, evaluateScoutUnlock, getGeneralScoutingRoster } from "@/domain/services/scoutingService";

describe("일반 스카우트 해금", () => {
  it("창립 멤버는 후보 목록에서 제외된다", () => {
    const state = { ...createInitialGameState(), completedPerformanceCount: 1, staffRosterIds: ["character_01", "character_04", "character_05"] };
    const roster = getGeneralScoutingRoster(staffDefinitions, scoutUnlockDefinitions, createScoutUnlockContext(state), state.staffRosterIds);
    expect(roster.map((entry) => entry.definition.id)).toEqual(["character_02", "character_06", "character_07", "character_03"]);
  });

  it("첫 업로드 정산 전에는 character_02가 잠기고 직후 열린다", () => {
    const rule = scoutUnlockDefinitions.find((item) => item.characterId === "character_02")!;
    const before = createScoutUnlockContext({ ...createInitialGameState(), completedPerformanceCount: 0 });
    const after = { ...before, uploads: 1 };
    expect(evaluateScoutUnlock(rule.condition, before).unlocked).toBe(false);
    expect(evaluateScoutUnlock(rule.condition, after).unlocked).toBe(true);
  });

  it("지원하지 않는 조건은 안전하게 실패한다", () => {
    expect(evaluateScoutUnlock({ type: "tutorial_step", operator: ">=", value: 2 }, { day: 1, fans: 0, uploads: 0, hiredStaff: 3 }).mode).toBe("invalid");
  });
});
