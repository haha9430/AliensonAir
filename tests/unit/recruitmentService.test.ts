import { describe, expect, it } from "vitest";

import { scoutContractDefinitions, scoutUnlockDefinitions, staffDefinitions } from "@/content";
import { createInitialGameState, type GameState } from "@/domain/models/GameState";
import { getStaffStamina } from "@/domain/models/Staff";
import {
  checkRecruitment,
  recruitCharacter,
  type RecruitmentDependencies,
} from "@/domain/services/recruitmentService";
import { selectOfficeStaffLayout } from "@/store/selectors";

const dependencies: RecruitmentDependencies = {
  staffDefinitions,
  unlockDefinitions: scoutUnlockDefinitions,
  contractDefinitions: scoutContractDefinitions,
  capacity: null,
};

const createGeneralScoutState = (money = 5_000): GameState => ({
  ...createInitialGameState(),
  screen: "game",
  status: "running",
  company: { ...createInitialGameState().company, money },
  tutorialStep: 9,
  completedPerformanceCount: 1,
  staffRosterIds: ["character_01"],
  staffById: {
    character_01: {
      id: "character_01",
      baseStats: { ...staffDefinitions[0].initialStats },
      maxStamina: staffDefinitions[0].maxStamina,
      condition: { mood: 50, fatigue: 0, confidence: 50, relationship: 10, focus: 3 },
      experience: 0,
    },
  },
  selectedStaffId: "character_01",
  unlocks: { ...createInitialGameState().unlocks, scouting: true, staff: true, generalScouting: true },
});

describe("스카우트 계약 판정", () => {
  it("해금된 character_02를 정확한 비용으로 계약할 수 있다", () => {
    expect(checkRecruitment(createGeneralScoutState(), "character_02", "standard", dependencies)).toEqual({
      canRecruit: true,
      characterId: "character_02",
      contractType: "standard",
      cost: 5_000,
      reasons: [],
    });
  });

  it("잠긴 캐릭터와 이미 고용된 캐릭터를 구분한다", () => {
    expect(checkRecruitment(createGeneralScoutState(100_000), "character_06", "standard", dependencies).reasons).toContain("locked");
    expect(checkRecruitment(createGeneralScoutState(100_000), "character_01", "standard", dependencies).reasons[0]).toBe("already_hired");
  });

  it("자금이 비용과 같으면 가능하고 1 부족하면 차단한다", () => {
    expect(checkRecruitment(createGeneralScoutState(5_000), "character_02", "standard", dependencies).canRecruit).toBe(true);
    expect(checkRecruitment(createGeneralScoutState(4_999), "character_02", "standard", dependencies).reasons).toContain("insufficient_funds");
  });

  it("잘못된 캐릭터와 계약 데이터를 안전하게 차단한다", () => {
    expect(checkRecruitment(createGeneralScoutState(), "unknown_character", "standard", dependencies).reasons).toEqual(["invalid_character"]);
    expect(checkRecruitment(createGeneralScoutState(), "character_02", "standard", {
      ...dependencies,
      contractDefinitions: scoutContractDefinitions.filter((item) => item.characterId !== "character_02"),
    }).reasons).toEqual(["invalid_contract"]);
  });

  it("회사 고용 한도가 정의된 경우에만 capacity_full을 적용한다", () => {
    expect(checkRecruitment(createGeneralScoutState(), "character_02", "standard", { ...dependencies, capacity: 1 }).reasons).toContain("capacity_full");
    expect(checkRecruitment(createGeneralScoutState(), "character_02", "standard", dependencies).reasons).not.toContain("capacity_full");
  });

  it("초기 후보는 한 명만 무료 계약하고 같은 무료 계약을 재사용하지 못한다", () => {
    const initial = {
      ...createInitialGameState(),
      screen: "game" as const,
      status: "running" as const,
      tutorialStep: 2,
      company: { ...createInitialGameState().company, money: 5_000 },
      unlocks: { ...createInitialGameState().unlocks, scouting: true },
    };
    const first = recruitCharacter(initial, "character_04", "initial", dependencies);
    expect(first.result).toMatchObject({ success: true, paidCost: 0, remainingFunds: 5_000 });
    const repeated = recruitCharacter(first.nextState, "character_05", "initial", dependencies);
    expect(repeated.result).toMatchObject({ success: false, reason: "tutorial_restricted" });
    expect(repeated.nextState).toBe(first.nextState);
  });
});

describe("스카우트 계약 실행", () => {
  it("자금 차감과 직원 상태 생성을 하나의 결과로 반영한다", () => {
    const before = createGeneralScoutState(5_000);
    const execution = recruitCharacter(before, "character_02", "standard", dependencies);
    expect(execution.result).toEqual({ success: true, characterId: "character_02", paidCost: 5_000, remainingFunds: 0 });
    expect(execution.nextState.company.money).toBe(0);
    expect(execution.nextState.staffRosterIds).toEqual(["character_01", "character_02"]);
    expect(execution.nextState.selectedStaffId).toBe("character_02");
    expect(execution.nextState.staffById.character_02.baseStats).toEqual(staffDefinitions[1].initialStats);
    expect(getStaffStamina(execution.nextState.staffById.character_02)).toEqual({ current: 85, max: 85 });
    expect(execution.nextState.tutorialStep).toBe(10);
    expect(execution.nextState.unlocks.facilities).toBe(true);
    expect(selectOfficeStaffLayout(execution.nextState).map((item) => item.staffId)).toEqual(["character_01", "character_02"]);
  });

  it("실패 시 원본 상태를 그대로 반환한다", () => {
    const before = createGeneralScoutState(4_999);
    const execution = recruitCharacter(before, "character_02", "standard", dependencies);
    expect(execution.result).toMatchObject({ success: false, reason: "insufficient_funds" });
    expect(execution.nextState).toBe(before);
  });

  it("반복 호출에도 중복 영입과 이중 차감이 발생하지 않는다", () => {
    const first = recruitCharacter(createGeneralScoutState(10_000), "character_02", "standard", dependencies);
    const second = recruitCharacter(first.nextState, "character_02", "standard", dependencies);
    expect(second.result).toMatchObject({ success: false, reason: "already_hired" });
    expect(second.nextState.company.money).toBe(5_000);
    expect(second.nextState.staffRosterIds.filter((id) => id === "character_02")).toHaveLength(1);
  });
});
