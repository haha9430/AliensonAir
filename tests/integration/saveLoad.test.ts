import { describe, expect, it } from "vitest";
import { createInitialGameState } from "@/domain/models/GameState";
import { loadAutosave, saveAutosave } from "@/persistence/saveRepository";
import { migrateLegacyHubNavigation, migrateSaveEnvelope } from "@/persistence/migrations";

describe("자동 저장", () => {
  it("저장 후 새로고침에 해당하는 재로드에서도 튜토리얼 단계가 유지된다", async () => {
    const state = {
      ...createInitialGameState(),
      screen: "game" as const,
      status: "running" as const,
      tutorialStep: 5,
      activeView: "trends" as const,
      hydrated: true,
      hub: { ...createInitialGameState().hub, selectedSystem: "planning" as const, openPanel: "trend" as const },
    };
    await saveAutosave(state);
    const loaded = await loadAutosave();
    expect(loaded?.tutorialStep).toBe(5);
    expect(loaded?.activeView).toBe("trends");
    expect(loaded?.screen).toBe("game");
    expect(loaded).not.toHaveProperty("hub");
  });

  it("컷신 중 저장하면 마지막 장면과 노드에서 이어진다", async () => {
    const initial = createInitialGameState();
    const state = {
      ...initial,
      screen: "game" as const,
      status: "running" as const,
      hydrated: true,
      prologue: {
        ...initial.prologue,
        currentScene: 4,
        currentNodeId: "prologue_04_literal_montage",
      },
    };
    await saveAutosave(state);
    const loaded = await loadAutosave();
    expect(loaded?.prologue.currentScene).toBe(4);
    expect(loaded?.prologue.currentNodeId).toBe("prologue_04_literal_montage");
    expect(loaded?.prologue.completed).toBe(false);
  });

  it("완료된 컷신은 새로고침 후 다시 실행되지 않는다", async () => {
    const initial = createInitialGameState();
    await saveAutosave({
      ...initial,
      screen: "game",
      status: "running",
      tutorialStep: 2,
      activeView: "scouting",
      hydrated: true,
      company: { ...initial.company, money: 5_000 },
      prologue: {
        currentScene: 6,
        currentNodeId: null,
        completed: true,
        skipped: false,
        companyFounded: true,
        startingFundsGranted: true,
      },
      unlocks: { ...initial.unlocks, scouting: true },
    });
    const loaded = await loadAutosave();
    expect(loaded?.prologue.completed).toBe(true);
    expect(loaded?.prologue.currentNodeId).toBeNull();
    expect(loaded?.tutorialStep).toBe(2);
    expect(loaded?.activeView).toBe("scouting");
  });

  it("버전 1 세이브를 컷신 완료 상태가 포함된 버전 2로 마이그레이션한다", () => {
    const { prologue: _prologue, saveStatus: _saveStatus, hydrated: _hydrated, ...legacyState } = {
      ...createInitialGameState(),
      screen: "game" as const,
      status: "running" as const,
      tutorialStep: 5,
      activeView: "trends" as const,
      company: { ...createInitialGameState().company, money: 5_000 },
    };
    void _prologue;
    void _saveStatus;
    void _hydrated;
    const migrated = migrateSaveEnvelope({
      version: 1,
      slotId: "autosave_tutorial",
      createdAt: "2026-08-08T00:00:00.000Z",
      savedAt: "2026-08-08T00:00:00.000Z",
      playTimeSeconds: 0,
      buildVersion: "legacy",
      gameState: legacyState,
    });

    expect(migrated.version).toBe(2);
    expect(migrated.gameState.prologue.completed).toBe(true);
    expect(migrated.gameState.prologue.startingFundsGranted).toBe(true);
    expect(migrated.gameState.tutorialStep).toBe(5);
  });
  it("기존 information 선택값은 직원 상세 패널일 때만 staff로 복원한다", () => {
    expect(migrateLegacyHubNavigation({
      selectedSystem: "information",
      openPanel: "staff-detail",
      objectiveCollapsed: false,
      notice: null,
    })).toMatchObject({ selectedSystem: "staff", openPanel: "staff-detail" });

    expect(migrateLegacyHubNavigation({
      selectedSystem: "information",
      openPanel: null,
      objectiveCollapsed: true,
      notice: null,
    })).toMatchObject({ selectedSystem: null, openPanel: null, objectiveCollapsed: true });
  });
});
