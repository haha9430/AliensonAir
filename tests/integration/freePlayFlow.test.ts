import { beforeEach, describe, expect, it } from "vitest";
import { createInitialGameState } from "@/domain/models/GameState";
import { isGeneralScoutingUnlocked } from "@/domain/services/founderBootstrap";
import { useGameStore } from "@/store/gameStore";

describe("프롤로그 이후 자유 운영 흐름", () => {
  beforeEach(() => {
    useGameStore.setState(createInitialGameState());
    useGameStore.getState().startNewGame();
    useGameStore.getState().skipPrologue();
  });

  it("폐기된 단계형 진행 상태 없이 메뉴를 자유롭게 탐색한다", () => {
    const state = useGameStore.getState() as unknown as Record<string, unknown>;
    expect("tutorialStep" in state).toBe(false);
    expect("unlocks" in state).toBe(false);
    for (const system of ["staff", "actions", "filming", "planning"] as const) {
      useGameStore.getState().openHubSystem(system);
      expect(useGameStore.getState().hub.selectedSystem).toBe(system);
    }
  });

  it("첫 영상의 일반 정산식을 한 번 적용한 뒤 일반 스카우트를 연다", () => {
    expect(isGeneralScoutingUnlocked(useGameStore.getState())).toBe(false);
    useGameStore.getState().selectScheduleStaff("character_05");
    useGameStore.getState().selectScheduleAct("act_badge_confusion_01");
    useGameStore.getState().confirmSchedule();
    useGameStore.getState().finishPerformance();
    expect(useGameStore.getState().filmedStaffIdsToday).toContain("character_05");
    useGameStore.getState().applyPerformanceSettlement();
    expect(useGameStore.getState().completedPerformanceCount).toBe(1);
    expect(isGeneralScoutingUnlocked(useGameStore.getState())).toBe(true);
    useGameStore.getState().openHubPanel("general-scouting");
    expect(useGameStore.getState().hub.openPanel).toBe("general-scouting");
    useGameStore.getState().applyPerformanceSettlement();
    expect(useGameStore.getState().completedPerformanceCount).toBe(1);
  });
});
