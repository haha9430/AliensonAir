import { describe, expect, it } from "vitest";
import { createInitialGameState } from "@/domain/models/GameState";
import { loadAutosave, saveAutosave } from "@/persistence/saveRepository";
import { migrateLegacyHubNavigation, migrateSaveEnvelope } from "@/persistence/migrations";
import { getStaffStamina } from "@/domain/models/Staff";
import { scoutContractDefinitions, scoutUnlockDefinitions, staffActionDefinitions, staffDefinitions, traitDefinitions } from "@/content";
import { createScoutUnlockContext, getGeneralScoutingRoster } from "@/domain/services/scoutingService";
import { checkRecruitment, recruitCharacter } from "@/domain/services/recruitmentService";
import { performStaffRest } from "@/domain/services/restService";
import type { GameState } from "@/domain/models/GameState";
import { useGameStore } from "@/store/gameStore";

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

  it("버전 1 세이브를 컷신 완료 상태가 포함된 최신 버전으로 마이그레이션한다", () => {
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

    expect(migrated.version).toBe(5);
    expect(migrated.gameState.prologue.completed).toBe(true);
    expect(migrated.gameState.prologue.startingFundsGranted).toBe(true);
    expect(migrated.gameState.tutorialStep).toBe(5);
  });

  it("버전 2의 레거시 직원 ID·능력치와 모든 공연 참조를 공식 로스터로 변환한다", async () => {
    const initial = createInitialGameState();
    const { saveStatus: _saveStatus, hydrated: _hydrated, ...gameState } = initial;
    void _saveStatus;
    void _hydrated;
    const legacyStaff = (id: string, physicalComedy: number, seriousness: number, intelligence: number, experience: number, fatigue = 8) => ({
      id,
      baseStats: { physicalComedy, seriousness, intelligence },
      condition: { mood: 44, fatigue, confidence: 56, relationship: 22, focus: 2 },
      experience,
    });
    const migrated = migrateSaveEnvelope({
      version: 2,
      slotId: "autosave_tutorial",
      createdAt: "2026-08-08T00:00:00.000Z",
      savedAt: "2026-08-08T00:00:00.000Z",
      playTimeSeconds: 0,
      buildVersion: "legacy",
      gameState: {
        ...gameState,
        staffCandidateIds: ["staff_glim_001", "staff_moru_001", "staff_podo_001"],
        staffRosterIds: ["staff_glim_001", "character_01", "custom_unknown"],
        staffById: {
          staff_glim_001: legacyStaff("staff_glim_001", 60, 40, 50, 12),
          character_01: legacyStaff("character_01", 55, 34, 43, 3),
          custom_unknown: legacyStaff("custom_unknown", 33, 44, 55, 7),
        },
        selectedStaffId: "staff_glim_001",
        meeting: { activityId: "idea_exchange", growthStat: "intelligence", result: { targetStaffId: "staff_glim_001", growthStat: "intelligence" } },
        performanceDraft: { performerId: "staff_moru_001", actId: "act_badge_confusion_01" },
        performancePlan: { id: "legacy_plan", type: "internet_video", theme: "legacy", performerIds: ["staff_podo_001"], actIds: [], seed: 1, expectedRange: { min: 1, max: 2 }, trendEffectIds: [] },
      },
    });

    expect(migrated.version).toBe(5);
    expect(migrated.gameState.staffCandidateIds).toEqual(["character_01", "character_04", "character_05"]);
    expect(migrated.gameState.staffRosterIds).toEqual(["character_01", "custom_unknown"]);
    expect(migrated.gameState.selectedStaffId).toBe("character_01");
    expect(migrated.gameState.staffById.character_01).toMatchObject({
      id: "character_01",
      baseStats: { popularity: 45, humor: 60, charisma: 40 },
      maxStamina: 100,
      experience: 12,
    });
    expect(getStaffStamina(migrated.gameState.staffById.character_01)).toEqual({ current: 92, max: 100 });
    expect(migrated.gameState.staffById.custom_unknown.baseStats).toEqual({ popularity: 50, humor: 33, charisma: 44 });
    expect(migrated.gameState.meeting.growthStat).toBe("popularity");
    expect(migrated.gameState.performanceDraft.performerId).toBe("character_04");
    expect((migrated.gameState.performancePlan as { performerIds: string[] }).performerIds).toEqual(["character_05"]);
    expect((migrated.gameState.meeting.result as { targetStaffId: string }).targetStaffId).toBe("character_01");

    await saveAutosave({
      ...initial,
      ...migrated.gameState,
      hub: initial.hub,
      saveStatus: "idle",
      hydrated: true,
    } as GameState);
    const reloaded = await loadAutosave();
    expect(reloaded?.staffRosterIds).toEqual(["character_01", "custom_unknown"]);
    expect(reloaded?.selectedStaffId).toBe("character_01");
    expect(reloaded?.staffById.character_01.baseStats).toEqual({ popularity: 45, humor: 60, charisma: 40 });
    const migratedRuntime = {
      ...initial,
      ...migrated.gameState,
      hub: initial.hub,
      saveStatus: "idle" as const,
      hydrated: true,
      tutorialStep: 9,
      unlocks: { ...migrated.gameState.unlocks, generalScouting: true },
      company: { ...migrated.gameState.company, money: 100_000 },
    } as GameState;
    expect(checkRecruitment(migratedRuntime, "character_01", "standard", {
      staffDefinitions,
      unlockDefinitions: scoutUnlockDefinitions,
      contractDefinitions: scoutContractDefinitions,
    }).reasons[0]).toBe("already_hired");
  });

  it("일반 계약 후에도 세이브 v5로 자금·공식 ID·직원 상태를 재로드한다", async () => {
    const initial = createInitialGameState();
    const runtime: GameState = {
      ...initial,
      screen: "game",
      status: "running",
      tutorialStep: 9,
      completedPerformanceCount: 1,
      company: { ...initial.company, money: 10_000 },
      unlocks: { ...initial.unlocks, generalScouting: true },
      hydrated: true,
    };
    const recruited = recruitCharacter(runtime, "character_02", "standard", {
      staffDefinitions,
      unlockDefinitions: scoutUnlockDefinitions,
      contractDefinitions: scoutContractDefinitions,
    });
    expect(recruited.result.success).toBe(true);
    await saveAutosave(recruited.nextState);
    const loaded = await loadAutosave();
    expect(loaded?.company.money).toBe(5_000);
    expect(loaded?.staffRosterIds).toEqual(["character_02"]);
    expect(loaded?.selectedStaffId).toBe("character_02");
    expect(loaded?.staffById.character_02.id).toBe("character_02");
  });

  it("튜토리얼 9단계에 character_02가 이미 고용된 v4 세이브는 계약 완료로 복구한다", async () => {
    const initial = createInitialGameState();
    await saveAutosave({
      ...initial,
      screen: "game",
      status: "running",
      tutorialStep: 9,
      activeView: "office",
      staffRosterIds: ["character_02"],
      staffById: {
        character_02: {
          id: "character_02",
          baseStats: { ...staffDefinitions[1].initialStats },
          maxStamina: staffDefinitions[1].maxStamina,
          condition: { mood: 50, fatigue: 0, confidence: 50, relationship: 10, focus: 3 },
          experience: 0,
        },
      },
      selectedStaffId: "character_02",
      unlocks: { ...initial.unlocks, generalScouting: true },
      hydrated: true,
    });
    useGameStore.setState(createInitialGameState());
    await useGameStore.getState().hydrateFromAutosave();
    expect(useGameStore.getState().tutorialStep).toBe(10);
    expect(useGameStore.getState().unlocks.facilities).toBe(true);
  });

  it("버전 3 세이브의 정산 상태에서 업로드 누적 횟수를 복구한다", () => {
    const initial = createInitialGameState();
    const { completedPerformanceCount: _count, saveStatus: _saveStatus, hydrated: _hydrated, ...gameState } = initial;
    void _count;
    void _saveStatus;
    void _hydrated;
    const migrated = migrateSaveEnvelope({
      version: 3,
      slotId: "autosave_tutorial",
      createdAt: "2026-08-09T00:00:00.000Z",
      savedAt: "2026-08-09T00:00:00.000Z",
      playTimeSeconds: 0,
      buildVersion: "official-roster",
      gameState: { ...gameState, tutorialStep: 9 },
    });
    expect(migrated.version).toBe(5);
    expect(migrated.gameState.completedPerformanceCount).toBe(1);
    const context = createScoutUnlockContext(migrated.gameState);
    const firstGeneralScout = getGeneralScoutingRoster(
      staffDefinitions,
      scoutUnlockDefinitions,
      context,
      migrated.gameState.staffRosterIds,
    ).find((entry) => entry.definition.id === "character_02");
    expect(firstGeneralScout?.evaluation.unlocked).toBe(true);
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

  it("세이브 v4에 회사 에너지 기본값을 추가하고 v5 round-trip에서 유지한다", async () => {
    const initial = createInitialGameState();
    const { energy: _energy, ...legacyCompany } = initial.company;
    const { saveStatus: _saveStatus, hydrated: _hydrated, ...gameState } = initial;
    void _energy;
    void _saveStatus;
    void _hydrated;
    const migrated = migrateSaveEnvelope({
      version: 4,
      slotId: "autosave_tutorial",
      createdAt: "2026-08-09T00:00:00.000Z",
      savedAt: "2026-08-09T00:00:00.000Z",
      playTimeSeconds: 0,
      buildVersion: "scouting-contract",
      gameState: { ...gameState, company: legacyCompany },
    });
    expect(migrated.version).toBe(5);
    expect(migrated.gameState.company.energy).toEqual({ current: 10, max: 10 });

    await saveAutosave({ ...initial, ...migrated.gameState, saveStatus: "idle", hydrated: true } as GameState);
    const loaded = await loadAutosave();
    expect(loaded?.company.energy).toEqual({ current: 10, max: 10 });
  });

  it("휴식 후 감소한 회사 에너지와 fatigue를 v5에서 재로드한다", async () => {
    const initial = createInitialGameState();
    const definition = staffDefinitions.find((staff) => staff.id === "character_05")!;
    const state: GameState = {
      ...initial,
      company: { ...initial.company, energy: { current: 10, max: 10 } },
      staffRosterIds: [definition.id],
      selectedStaffId: definition.id,
      staffById: {
        [definition.id]: {
          id: definition.id,
          baseStats: { ...definition.initialStats },
          maxStamina: definition.maxStamina,
          condition: { mood: 50, fatigue: 30, confidence: 50, relationship: 10, focus: 3 },
          experience: 0,
        },
      },
      hydrated: true,
    };
    const rested = performStaffRest(state, definition.id, {
      actionDefinition: staffActionDefinitions[0],
      staffDefinitions,
      traitDefinitions,
    });
    expect(rested.result.success).toBe(true);
    await saveAutosave(rested.nextState);
    const loaded = await loadAutosave();
    expect(loaded?.company.energy.current).toBe(5);
    expect(loaded?.staffById[definition.id].condition.fatigue).toBe(10);
    expect(loaded?.staffById[definition.id]).not.toHaveProperty("currentStamina");
  });
});
