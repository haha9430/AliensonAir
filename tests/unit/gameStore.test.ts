import { beforeEach, describe, expect, it } from "vitest";
import { createInitialGameState } from "@/domain/models/GameState";
import { useGameStore } from "@/store/gameStore";

describe("gameStore", () => {
  beforeEach(() => {
    useGameStore.setState(createInitialGameState());
  });

  it("새 게임을 시작하면 단일 상태가 기본 게임 화면으로 전환된다", () => {
    expect(useGameStore.getState().screen).toBe("title");

    useGameStore.getState().startNewGame();

    const state = useGameStore.getState();
    expect(state.screen).toBe("game");
    expect(state.status).toBe("running");
    expect(state.company.money).toBe(0);
    expect(state.prologue.currentScene).toBe(1);
    expect(state.prologue.currentNodeId).toBe("prologue_01_city_news");
    expect(state.staffCandidateIds).toHaveLength(3);
    expect(state.staffCandidateIds).toEqual(["character_01", "character_04", "character_05"]);
  });

  it("일시 정지와 재개가 게임 진행 상태에 반영된다", () => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().pauseGame();
    expect(useGameStore.getState().status).toBe("paused");

    useGameStore.getState().resumeGame();
    expect(useGameStore.getState().status).toBe("running");
  });

  it("후보 3명 중 정확히 한 명만 고용하고 나머지를 자동 고용하지 않는다", () => {
    const store = useGameStore.getState();
    store.startNewGame();
    useGameStore.getState().completePrologue();
    useGameStore.getState().hireStaff("character_04");
    useGameStore.getState().hireStaff("character_01");
    expect(useGameStore.getState().staffRosterIds).toEqual(["character_04"]);
    expect(Object.keys(useGameStore.getState().staffById)).toEqual(["character_04"]);
  });

  it.each(["character_01", "character_04", "character_05"])("공식 초기 후보 %s를 첫 직원으로 선택할 수 있다", (candidateId) => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().completePrologue();
    useGameStore.getState().hireStaff(candidateId);
    expect(useGameStore.getState().staffRosterIds).toEqual([candidateId]);
    expect(useGameStore.getState().selectedStaffId).toBe(candidateId);
  });

  it("고용한 직원만 Office Hub 선택 command로 선택한다", () => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().completePrologue();
    useGameStore.getState().hireStaff("character_04");
    useGameStore.getState().selectStaff("character_01");
    expect(useGameStore.getState().selectedStaffId).toBe("character_04");
    useGameStore.getState().selectStaff("character_04");
    expect(useGameStore.getState().selectedStaffId).toBe("character_04");
  });

  it("잠긴 메뉴는 패널 대신 잠금 이유를 표시한다", () => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().completePrologue();
    useGameStore.getState().openHubSystem("planning");
    expect(useGameStore.getState().hub.openPanel).toBeNull();
    expect(useGameStore.getState().hub.notice).toContain("개인 미팅");
  });

  it("허브 패널을 열고 닫아도 게임 진행 데이터가 유지된다", () => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().completePrologue();
    const before = useGameStore.getState();
    const snapshot = {
      tutorialStep: before.tutorialStep,
      calendar: before.calendar,
      company: before.company,
      staffById: before.staffById,
      performancePlan: before.performancePlan,
    };

    useGameStore.getState().openHubSystem("staff");
    expect(useGameStore.getState().hub.openPanel).toBe("scouting");
    useGameStore.getState().closeHubPanel();
    const after = useGameStore.getState();
    expect(after.hub.openPanel).toBeNull();
    expect({
      tutorialStep: after.tutorialStep,
      calendar: after.calendar,
      company: after.company,
      staffById: after.staffById,
      performancePlan: after.performancePlan,
    }).toEqual(snapshot);
  });
});
