import { beforeEach, describe, expect, it } from "vitest";
import { prologueCutsceneDefinition } from "@/content";
import { createInitialGameState } from "@/domain/models/GameState";
import { FOUNDER_STAFF_IDS } from "@/domain/services/founderBootstrap";
import { useGameStore } from "@/store/gameStore";

describe("16컷 프롤로그와 Day 1 시작", () => {
  beforeEach(() => useGameStore.setState(createInitialGameState()));

  it("새 게임은 16컷 프롤로그에서 시작한다", () => {
    useGameStore.getState().startNewGame();
    expect(useGameStore.getState().activeView).toBe("prologue");
    expect(useGameStore.getState().prologue).toEqual({ completed: false, skipped: false, replaying: false });
    expect(prologueCutsceneDefinition.cuts.map((cut) => cut.cutNumber)).toEqual(Array.from({ length: 16 }, (_, index) => index + 1));
  });

  it.each([false, true])("정상 완료와 건너뛰기가 같은 창립 멤버·자원·Day를 만든다 (skip=%s)", (skipped) => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().completePrologue(skipped);
    const state = useGameStore.getState();
    expect(state.staffRosterIds).toEqual([...FOUNDER_STAFF_IDS]);
    expect(Object.keys(state.staffById).sort()).toEqual([...FOUNDER_STAFF_IDS].sort());
    expect(state.selectedStaffId).toBe("character_01");
    expect(state.performanceDraft.performerId).toBeNull();
    expect(state.company.money).toBe(prologueCutsceneDefinition.startingFunds);
    expect(state.calendar.day).toBe(1);
    expect(state.activeView).toBe("office");
    expect(state.prologue).toEqual({ completed: true, skipped, replaying: false });
  });

  it("완료·건너뛰기 입력을 반복해도 자금과 창립 멤버를 중복 생성하지 않는다", () => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().exitPrologueReplay();
    useGameStore.getState().skipPrologue();
    useGameStore.getState().completePrologue(false);
    expect(useGameStore.getState().staffRosterIds).toEqual([...FOUNDER_STAFF_IDS]);
    expect(useGameStore.getState().company.money).toBe(prologueCutsceneDefinition.startingFunds);
  });

  it("다시 보기는 현재 세이브를 초기화하지 않는다", () => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().skipPrologue();
    useGameStore.setState((state) => ({ company: { ...state.company, fans: 123 } }));
    useGameStore.getState().replayPrologue();
    expect(useGameStore.getState().prologue.replaying).toBe(true);
    useGameStore.getState().completePrologue(false);
    expect(useGameStore.getState().company.fans).toBe(123);
    expect(useGameStore.getState().staffRosterIds).toEqual([...FOUNDER_STAFF_IDS]);
  });
});
