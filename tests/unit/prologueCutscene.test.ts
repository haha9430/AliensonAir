import { beforeEach, describe, expect, it } from "vitest";
import { prologueCutsceneDefinition } from "@/content";
import { createInitialGameState } from "@/domain/models/GameState";
import { useGameStore } from "@/store/gameStore";

describe("프롤로그 컷신", () => {
  beforeEach(() => useGameStore.setState(createInitialGameState()));

  it("새 게임을 시작하면 프롤로그 장면 1의 첫 노드에서 시작한다", () => {
    useGameStore.getState().startNewGame();
    const state = useGameStore.getState();
    expect(state.tutorialStep).toBe(1);
    expect(state.activeView).toBe("prologue");
    expect(state.prologue).toMatchObject({
      currentScene: 1,
      currentNodeId: prologueCutsceneDefinition.firstNodeId,
      completed: false,
      skipped: false,
    });
  });

  it("장면 1부터 6까지 진행한 뒤 장면 7의 사무실 허브로 전환한다", () => {
    useGameStore.getState().startNewGame();
    const visitedScenes = [useGameStore.getState().prologue.currentScene];

    for (let index = 0; index < prologueCutsceneDefinition.nodes.length; index += 1) {
      useGameStore.getState().advancePrologue();
      const state = useGameStore.getState();
      if (!state.prologue.completed) visitedScenes.push(state.prologue.currentScene);
    }

    expect([...new Set(visitedScenes)]).toEqual([1, 2, 3, 4, 5, 6]);
    const state = useGameStore.getState();
    expect(state.prologue.completed).toBe(true);
    expect(state.prologue.companyFounded).toBe(true);
    expect(state.tutorialStep).toBe(2);
    expect(state.activeView).toBe("office");
    expect(state.hub.openPanel).toBeNull();
    expect(state.staffCandidateIds).toHaveLength(3);
    expect(state.staffRosterIds).toHaveLength(0);
    useGameStore.getState().openHubSystem("staff");
    expect(useGameStore.getState().hub.openPanel).toBe("scouting");
  });

  it("컷신을 건너뛰어도 실제 후보 선택 튜토리얼을 시작하고 기초 자금은 한 번만 지급한다", () => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().skipPrologue();
    const afterSkip = useGameStore.getState();
    expect(afterSkip.prologue.skipped).toBe(true);
    expect(afterSkip.tutorialStep).toBe(2);
    expect(afterSkip.activeView).toBe("office");
    expect(afterSkip.hub.openPanel).toBeNull();
    expect(afterSkip.company.money).toBe(prologueCutsceneDefinition.startingFunds);

    useGameStore.getState().skipPrologue();
    useGameStore.getState().completePrologue();
    expect(useGameStore.getState().company.money).toBe(prologueCutsceneDefinition.startingFunds);
  });
});
