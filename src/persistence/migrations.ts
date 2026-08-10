import { saveEnvelopeSchema, saveEnvelopeV1Schema, saveEnvelopeV2Schema, saveEnvelopeV3Schema, saveEnvelopeV4Schema, saveEnvelopeV5Schema } from "@/schemas/saveSchema";
import { staffDefinitions } from "@/content";
import { ensureFounderRoster } from "@/domain/services/founderBootstrap";
import type { GameState } from "@/domain/models/GameState";

export const LEGACY_CHARACTER_ID_MAP = {
  staff_glim_001: "character_01",
  staff_moru_001: "character_04",
  staff_podo_001: "character_05",
} as const;

const LEGACY_STAT_KEY_MAP = {
  physicalComedy: "humor",
  seriousness: "charisma",
  intelligence: "popularity",
} as const;

const hubPanels = new Set([
  "scouting", "staff-detail", "personal-meeting", "trend", "performance-planning", "filming", "settlement",
  "general-scouting", "facility", "company-summary", "shop",
]);

const mapLegacyId = (value: unknown) => typeof value === "string"
  ? LEGACY_CHARACTER_ID_MAP[value as keyof typeof LEGACY_CHARACTER_ID_MAP] ?? value
  : value;

const mapLegacyStatKey = (value: unknown) => typeof value === "string"
  ? LEGACY_STAT_KEY_MAP[value as keyof typeof LEGACY_STAT_KEY_MAP] ?? value
  : value;

const remapLegacyValues = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(remapLegacyValues);
  if (typeof value !== "object" || value === null) return mapLegacyId(mapLegacyStatKey(value));
  return Object.fromEntries(Object.entries(value).map(([key, nested]) => [key, remapLegacyValues(nested)]));
};

const convertLegacyStats = (value: unknown) => {
  const stats = typeof value === "object" && value !== null ? value as Record<string, unknown> : {};
  if (["popularity", "humor", "charisma"].every((key) => typeof stats[key] === "number")) {
    return { popularity: Number(stats.popularity), humor: Number(stats.humor), charisma: Number(stats.charisma) };
  }
  const physicalComedy = Number(stats.physicalComedy ?? 0);
  const seriousness = Number(stats.seriousness ?? 0);
  const intelligence = Number(stats.intelligence ?? 0);
  return {
    popularity: Math.round((seriousness + intelligence) / 2),
    humor: physicalComedy,
    charisma: seriousness,
  };
};

const mergeStaffStates = (existing: Record<string, unknown> | undefined, incoming: Record<string, unknown>) => {
  if (!existing) return incoming;
  const existingExperience = Number(existing.experience ?? 0);
  const incomingExperience = Number(incoming.experience ?? 0);
  const preferred = incomingExperience > existingExperience ? incoming : existing;
  const existingStats = convertLegacyStats(existing.baseStats);
  const incomingStats = convertLegacyStats(incoming.baseStats);
  return {
    ...preferred,
    baseStats: {
      popularity: Math.max(existingStats.popularity, incomingStats.popularity),
      humor: Math.max(existingStats.humor, incomingStats.humor),
      charisma: Math.max(existingStats.charisma, incomingStats.charisma),
    },
    maxStamina: Math.max(Number(existing.maxStamina ?? 100), Number(incoming.maxStamina ?? 100)),
    experience: Math.max(existingExperience, incomingExperience),
  };
};

export const migrateLegacyStaffReferences = (input: Record<string, unknown>) => {
  const remapped = remapLegacyValues(input) as Record<string, unknown>;
  const rawStaffById = typeof input.staffById === "object" && input.staffById !== null
    ? input.staffById as Record<string, unknown>
    : {};
  const staffById: Record<string, unknown> = {};

  for (const [legacyKey, rawStaff] of Object.entries(rawStaffById)) {
    if (typeof rawStaff !== "object" || rawStaff === null) continue;
    const mappedId = String(mapLegacyId(legacyKey));
    const state = rawStaff as Record<string, unknown>;
    const converted = {
      ...remapLegacyValues(state) as Record<string, unknown>,
      id: mappedId,
      baseStats: convertLegacyStats(state.baseStats),
      maxStamina: typeof state.maxStamina === "number" ? state.maxStamina : 100,
    };
    staffById[mappedId] = mergeStaffStates(staffById[mappedId] as Record<string, unknown> | undefined, converted);
  }

  const uniqueIds = (value: unknown) => [...new Set((Array.isArray(value) ? value : []).map(mapLegacyId).filter((id): id is string => typeof id === "string"))];
  const meeting = typeof remapped.meeting === "object" && remapped.meeting !== null
    ? remapped.meeting as Record<string, unknown>
    : {};

  return {
    ...remapped,
    staffCandidateIds: uniqueIds(input.staffCandidateIds),
    staffRosterIds: uniqueIds(input.staffRosterIds),
    staffById,
    selectedStaffId: mapLegacyId(input.selectedStaffId),
    meeting: { ...meeting, growthStat: mapLegacyStatKey(meeting.growthStat) },
  };
};

export const migrateLegacyHubNavigation = (value: unknown) => {
  if (typeof value !== "object" || value === null) return undefined;
  const legacy = value as Record<string, unknown>;
  const openPanel = typeof legacy.openPanel === "string" && hubPanels.has(legacy.openPanel) ? legacy.openPanel : null;
  const legacySystem = legacy.selectedSystem;
  const selectedSystem = legacySystem === "information"
    ? openPanel === "staff-detail" ? "staff" : null
    : ["planning", "filming", "staff", "actions", "shop"].includes(String(legacySystem)) ? legacySystem : null;
  return {
    selectedSystem,
    openPanel,
    objectiveCollapsed: legacy.objectiveCollapsed === true,
    notice: typeof legacy.notice === "string" ? legacy.notice : null,
  };
};

const migrateGameStateToV3 = (gameState: Record<string, unknown>) => {
  const migrated = migrateLegacyStaffReferences(gameState);
  const hub = migrateLegacyHubNavigation(gameState.hub);
  return { ...migrated, ...(hub ? { hub } : {}) };
};

const inferCompletedPerformanceCount = (gameState: Record<string, unknown>) => {
  if (typeof gameState.completedPerformanceCount === "number") return Math.max(0, Math.floor(gameState.completedPerformanceCount));
  const result = typeof gameState.performanceResult === "object" && gameState.performanceResult !== null
    ? gameState.performanceResult as Record<string, unknown>
    : null;
  return result?.settlementApplied === true || Number(gameState.tutorialStep ?? 0) >= 9 ? 1 : 0;
};

const migrateGameStateToV4 = (gameState: Record<string, unknown>) => {
  const migrated = migrateGameStateToV3(gameState) as Record<string, unknown>;
  const meeting = typeof migrated.meeting === "object" && migrated.meeting !== null
    ? migrated.meeting as Record<string, unknown>
    : {};
  const meetingResult = typeof meeting.result === "object" && meeting.result !== null
    ? meeting.result as Record<string, unknown>
    : null;
  const performanceResult = typeof migrated.performanceResult === "object" && migrated.performanceResult !== null
    ? migrated.performanceResult as Record<string, unknown>
    : null;
  return {
    ...migrated,
    completedPerformanceCount: inferCompletedPerformanceCount(gameState),
    meeting: {
      ...meeting,
      result: meetingResult ? { ...meetingResult, modifiers: Array.isArray(meetingResult.modifiers) ? meetingResult.modifiers : [] } : null,
    },
    performanceResult: performanceResult
      ? { ...performanceResult, modifiers: Array.isArray(performanceResult.modifiers) ? performanceResult.modifiers : [] }
      : null,
  };
};

const migrateGameStateToV5 = (gameState: Record<string, unknown>) => {
  const migrated = migrateGameStateToV4(gameState) as Record<string, unknown>;
  const company = typeof migrated.company === "object" && migrated.company !== null
    ? migrated.company as Record<string, unknown>
    : {};
  const rawEnergy = typeof company.energy === "object" && company.energy !== null
    ? company.energy as Record<string, unknown>
    : null;
  const max = Math.max(1, Math.floor(Number(rawEnergy?.max ?? 10)) || 10);
  const current = Math.max(0, Math.min(max, Math.floor(Number(rawEnergy?.current ?? max)) || 0));
  return { ...migrated, company: { ...company, energy: { current, max } } };
};

const migrateGameStateToV6 = (gameState: Record<string, unknown>) => {
  const migrated = migrateGameStateToV5(gameState) as Record<string, unknown>;
  const legacyPrologue = typeof migrated.prologue === "object" && migrated.prologue !== null
    ? migrated.prologue as Record<string, unknown>
    : {};
  const tutorialStep = Number(migrated.tutorialStep ?? 1);
  const completed = legacyPrologue.completed === true || tutorialStep >= 2;
  const legacyView = String(migrated.activeView ?? "office");
  const activeView = completed ? legacyView === "performance" ? "performance" : "office" : "prologue";
  const { tutorialStep: _tutorialStep, unlocks: _unlocks, ...withoutTutorial } = migrated;
  void _tutorialStep;
  void _unlocks;
  const v6 = {
    ...withoutTutorial,
    filmedStaffIdsToday: Array.isArray(migrated.filmedStaffIdsToday)
      ? [...new Set(migrated.filmedStaffIdsToday.filter((id): id is string => typeof id === "string"))]
      : [],
    activeView,
    prologue: {
      completed,
      skipped: legacyPrologue.skipped === true,
      replaying: false,
    },
  } as GameState;
  return completed ? ensureFounderRoster(v6, staffDefinitions) : v6;
};

export const migrateSaveEnvelope = (input: unknown) => {
  const version = typeof input === "object" && input !== null && "version" in input ? input.version : undefined;

  if (version === 6) {
    const envelope = input as Record<string, unknown>;
    const gameState = envelope.gameState as Record<string, unknown>;
    return saveEnvelopeSchema.parse({ ...envelope, gameState: migrateGameStateToV6(gameState) });
  }

  if (version === 5) {
    const legacy = saveEnvelopeV5Schema.parse(input);
    return saveEnvelopeSchema.parse({
      ...legacy,
      version: 6,
      gameState: migrateGameStateToV6(legacy.gameState),
    });
  }

  if (version === 4) {
    const legacy = saveEnvelopeV4Schema.parse(input);
    return saveEnvelopeSchema.parse({
      ...legacy,
      version: 6,
      gameState: migrateGameStateToV6(legacy.gameState),
    });
  }

  if (version === 3) {
    const legacy = saveEnvelopeV3Schema.parse(input);
    return saveEnvelopeSchema.parse({
      ...legacy,
      version: 6,
      gameState: migrateGameStateToV6(legacy.gameState),
    });
  }

  if (version === 2) {
    const legacy = saveEnvelopeV2Schema.parse(input);
    return saveEnvelopeSchema.parse({
      ...legacy,
      version: 6,
      gameState: migrateGameStateToV6(legacy.gameState),
    });
  }

  if (version !== 1) throw new Error(`지원하지 않는 세이브 버전입니다: ${String(version)}`);
  const legacy = saveEnvelopeV1Schema.parse(input);
  const tutorialStarted = legacy.gameState.tutorialStep >= 2;
  return saveEnvelopeSchema.parse({
    ...legacy,
    version: 6,
    gameState: migrateGameStateToV6({
      ...legacy.gameState,
      prologue: tutorialStarted
        ? { currentScene: 6, currentNodeId: null, completed: true, skipped: false, companyFounded: true, startingFundsGranted: true }
        : { currentScene: 1, currentNodeId: "prologue_01_city_news", completed: false, skipped: false, companyFounded: false, startingFundsGranted: legacy.gameState.company.money > 0 },
    }),
  });
};
