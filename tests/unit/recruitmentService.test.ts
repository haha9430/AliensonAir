import { describe, expect, it } from "vitest";
import { scoutContractDefinitions, scoutUnlockDefinitions, staffDefinitions } from "@/content";
import { createInitialGameState } from "@/domain/models/GameState";
import { ensureFounderRoster } from "@/domain/services/founderBootstrap";
import { checkRecruitment, recruitCharacter } from "@/domain/services/recruitmentService";

const dependencies = { staffDefinitions, scoutUnlockDefinitions, unlockDefinitions: scoutUnlockDefinitions, contractDefinitions: scoutContractDefinitions, capacity: null };
const readyState = () => ({
  ...ensureFounderRoster(createInitialGameState(), staffDefinitions),
  completedPerformanceCount: 1,
  company: { ...createInitialGameState().company, money: 5_000 },
});

describe("일반 스카우트 계약", () => {
  it("첫 업로드 후 character_02를 비용 5,000으로 계약한다", () => {
    const state = readyState();
    expect(checkRecruitment(state, "character_02", dependencies)).toMatchObject({ canRecruit: true, cost: 5_000 });
    const execution = recruitCharacter(state, "character_02", dependencies);
    expect(execution.result).toMatchObject({ success: true, paidCost: 5_000, remainingFunds: 0 });
    expect(execution.nextState.staffRosterIds).toContain("character_02");
  });

  it("첫 업로드 전에는 일반 계약을 차단한다", () => {
    const state = { ...readyState(), completedPerformanceCount: 0 };
    expect(checkRecruitment(state, "character_02", dependencies).reasons).toContain("locked");
  });

  it("창립 멤버는 계약 대상이 아니며 상태를 변경하지 않는다", () => {
    const state = readyState();
    const execution = recruitCharacter(state, "character_01", dependencies);
    expect(execution.result).toMatchObject({ success: false, reason: "already_hired" });
    expect(execution.nextState).toBe(state);
  });

  it("중복 계약과 이중 차감을 막는다", () => {
    const first = recruitCharacter(readyState(), "character_02", dependencies);
    const second = recruitCharacter(first.nextState, "character_02", dependencies);
    expect(second.result).toMatchObject({ success: false, reason: "already_hired" });
    expect(second.nextState.company.money).toBe(first.nextState.company.money);
  });

  it("자금이 1 부족하면 전체 상태를 유지한다", () => {
    const state = { ...readyState(), company: { ...readyState().company, money: 4_999 } };
    const execution = recruitCharacter(state, "character_02", dependencies);
    expect(execution.result).toMatchObject({ success: false, reason: "insufficient_funds" });
    expect(execution.nextState).toBe(state);
  });
});
