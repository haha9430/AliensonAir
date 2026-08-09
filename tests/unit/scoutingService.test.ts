import { describe, expect, it } from "vitest";
import { scoutUnlockDefinitions, staffDefinitions } from "@/content";
import { evaluateScoutUnlock, getFirstGeneralScoutCandidates, getGeneralScoutingRoster, getInitialCandidateDefinitions } from "@/domain/services/scoutingService";

const context = { day: 1, fans: 0, uploads: 1, hiredStaff: 1, tutorialStep: 9 };

describe("공식 캐릭터 스카우트", () => {
  it("첫 후보를 01, 04, 05 순서로 제공한다", () => {
    expect(getInitialCandidateDefinitions(staffDefinitions).map((staff) => staff.id)).toEqual([
      "character_01", "character_04", "character_05",
    ]);
  });

  it("첫 일반 스카우트에는 미고용 character_02만 제공한다", () => {
    expect(getFirstGeneralScoutCandidates(staffDefinitions, ["character_01"]).map((staff) => staff.id)).toEqual(["character_02"]);
    expect(getFirstGeneralScoutCandidates(staffDefinitions, ["character_02"])).toEqual([]);
  });

  it("중반·후반 캐릭터는 미확정 해금 전 후보에서 제외한다", () => {
    const candidates = getFirstGeneralScoutCandidates(staffDefinitions, []);
    expect(candidates.some((staff) => ["character_03", "character_06", "character_07"].includes(staff.id))).toBe(false);
  });

  it("all과 any를 조합해 팬 또는 업로드 경로를 판정한다", () => {
    const rule = scoutUnlockDefinitions.find((item) => item.characterId === "character_06")?.condition;
    expect(evaluateScoutUnlock(rule, { ...context, day: 4, fans: 500 }).unlocked).toBe(false);
    expect(evaluateScoutUnlock(rule, { ...context, day: 5, fans: 499, uploads: 3 }).unlocked).toBe(true);
    expect(evaluateScoutUnlock(rule, { ...context, day: 5, fans: 500, uploads: 0 }).unlocked).toBe(true);
  });

  it.each([
    ["character_06", { day: 5, fans: 500, uploads: 0, hiredStaff: 1, tutorialStep: 10 }],
    ["character_07", { day: 7, fans: 0, uploads: 0, hiredStaff: 3, tutorialStep: 10 }],
    ["character_03", { day: 12, fans: 2500, uploads: 0, hiredStaff: 1, tutorialStep: 10 }],
  ])("%s의 provisional 경계값에서 해금된다", (characterId, boundary) => {
    const rule = scoutUnlockDefinitions.find((item) => item.characterId === characterId)?.condition;
    expect(evaluateScoutUnlock(rule, boundary).unlocked).toBe(true);
  });

  it("character_02는 튜토리얼 9단계에서 해금되고 UI용 진행도를 반환한다", () => {
    const roster = getGeneralScoutingRoster(staffDefinitions, scoutUnlockDefinitions, context, ["character_01"]);
    const firstScout = roster.find((entry) => entry.definition.id === "character_02");
    expect(firstScout?.evaluation.unlocked).toBe(true);
    expect(firstScout?.evaluation.progress[0]).toMatchObject({ current: 9, required: 9, satisfied: true });
    expect(roster.find((entry) => entry.definition.id === "character_06")?.evaluation.description).toContain("또는");
  });

  it("알 수 없는 조건 타입은 예외 없이 잠금으로 실패한다", () => {
    expect(evaluateScoutUnlock({ type: "unknown_metric", operator: ">=", value: 1 }, context)).toMatchObject({
      unlocked: false,
      mode: "invalid",
      description: "지원하지 않는 해금 조건",
    });
  });
});
