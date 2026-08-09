import { describe, expect, it } from "vitest";
import { createInitialGameState } from "@/domain/models/GameState";
import { FOUNDER_STAFF_IDS } from "@/domain/services/founderBootstrap";
import { migrateSaveEnvelope } from "@/persistence/migrations";
import { toPersistedGameState } from "@/persistence/saveRepository";
import { saveEnvelopeSchema } from "@/schemas/saveSchema";

const metadata = {
  slotId: "autosave_tutorial",
  createdAt: "2026-08-09T00:00:00.000Z",
  savedAt: "2026-08-09T00:00:00.000Z",
  playTimeSeconds: 10,
  buildVersion: "test",
};

const legacyUnlocks = {
  scouting: true, staff: true, meetings: true, trends: true, scheduling: true,
  performance: true, settlement: true, generalScouting: true, facilities: true,
};

function baseLegacyState() {
  const initial = createInitialGameState();
  return {
    screen: "game" as const,
    status: "running" as const,
    company: initial.company,
    calendar: initial.calendar,
    completedPerformanceCount: 1,
    currentTrendId: initial.currentTrendId,
    tutorialStep: 10,
    activeView: "office" as const,
    staffCandidateIds: ["character_01", "character_04", "character_05"],
    staffRosterIds: [] as string[],
    staffById: {},
    selectedStaffId: null,
    meeting: { activityId: null, growthStat: null, result: null },
    performanceDraft: initial.performanceDraft,
    performancePlan: null,
    performanceResult: null,
    unlocks: legacyUnlocks,
    facilityGoal: null,
    prologue: { currentScene: 6, currentNodeId: null, completed: true, skipped: false, companyFounded: true, startingFundsGranted: true },
  };
}

describe("세이브 v6 마이그레이션", () => {
  it.each([1, 2, 3, 4, 5])("v%s 세이브를 v6으로 올리고 창립 멤버를 한 번만 보정한다", (version) => {
    const base = baseLegacyState();
    const gameState = version === 1
      ? { ...base, staffById: {}, meeting: { activityId: null, growthStat: null, result: null } }
      : version === 2
        ? { ...base, staffById: {}, meeting: { activityId: null, growthStat: null, result: null } }
        : version === 3
          ? (() => { const { completedPerformanceCount: _, ...v3 } = base; void _; return v3; })()
          : version === 4
            ? { ...base, company: { ...base.company, energy: undefined } }
            : base;
    if (version === 1) {
      const record = gameState as Record<string, unknown>;
      Reflect.deleteProperty(record, "prologue");
      Reflect.deleteProperty(record, "completedPerformanceCount");
    }
    if (version === 2) Reflect.deleteProperty(gameState as Record<string, unknown>, "completedPerformanceCount");
    const migrated = migrateSaveEnvelope({ ...metadata, version, gameState });
    expect(migrated.version).toBe(6);
    expect(migrated.gameState.staffRosterIds.slice(0, 3)).toEqual([...FOUNDER_STAFF_IDS]);
    expect(new Set(migrated.gameState.staffRosterIds).size).toBe(migrated.gameState.staffRosterIds.length);
    expect(migrated.gameState.prologue.completed).toBe(true);
    expect("tutorialStep" in migrated.gameState).toBe(false);
    expect("unlocks" in migrated.gameState).toBe(false);
  });

  it("기존 성장 직원과 알 수 없는 ID를 보존하면서 누락 창립 멤버만 추가한다", () => {
    const base = baseLegacyState();
    const unknown = {
      id: "unknown_staff",
      baseStats: { popularity: 9, humor: 8, charisma: 7 },
      maxStamina: 60,
      condition: { mood: 40, fatigue: 5, confidence: 30, relationship: 20, focus: 2 },
      experience: 99,
    };
    const migrated = migrateSaveEnvelope({ ...metadata, version: 5, gameState: { ...base, staffRosterIds: ["unknown_staff", "character_01"], staffById: { unknown_staff: unknown, character_01: { ...unknown, id: "character_01", experience: 123 } }, selectedStaffId: "character_01" } });
    expect(migrated.gameState.staffById.character_01.experience).toBe(123);
    expect(migrated.gameState.staffById.unknown_staff.experience).toBe(99);
    expect(migrated.gameState.selectedStaffId).toBe("character_01");
    expect(migrated.gameState.staffRosterIds.filter((id) => id === "character_01")).toHaveLength(1);
  });

  it("v6 저장은 현재 컷·타이머·단계 상태 없이 round-trip 된다", () => {
    const initial = createInitialGameState();
    const gameState = { ...initial, screen: "game" as const, prologue: { completed: true, skipped: true, replaying: false }, activeView: "office" as const };
    const parsed = saveEnvelopeSchema.parse({ ...metadata, version: 6, gameState: toPersistedGameState(gameState) });
    expect(parsed.gameState).toEqual(toPersistedGameState(gameState));
    expect("currentCut" in parsed.gameState.prologue).toBe(false);
    expect("tutorialStep" in parsed.gameState).toBe(false);
  });
});
