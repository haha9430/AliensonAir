import { z } from "zod";
import { staffStatsSchema } from "./staffSchema";

const legacyStaffStatsSchema = z.object({
  physicalComedy: z.number().min(0).max(100),
  seriousness: z.number().min(0).max(100),
  intelligence: z.number().min(0).max(100),
});

const conditionSchema = z.object({
  mood: z.number().min(0).max(100),
  fatigue: z.number().min(0).max(100),
  confidence: z.number().min(0).max(100),
  relationship: z.number().min(0).max(100),
  focus: z.number().min(0),
});

const legacyStaffStateSchema = z.object({
  id: z.string(),
  baseStats: legacyStaffStatsSchema,
  condition: conditionSchema,
  experience: z.number().nonnegative(),
});

const staffStateSchema = z.object({
  id: z.string(),
  baseStats: staffStatsSchema,
  maxStamina: z.number().positive().max(100),
  condition: conditionSchema,
  experience: z.number().nonnegative(),
});

const companyEnergySchema = z.object({
  current: z.number().int().nonnegative(),
  max: z.number().int().positive(),
}).refine((energy) => energy.current <= energy.max, "회사 에너지는 최대값을 넘을 수 없습니다.");

const commonGameStateSchema = z.object({
  screen: z.enum(["title", "game"]),
  status: z.enum(["not_started", "running", "paused"]),
  company: z.object({
    name: z.string(), money: z.number(), reputation: z.number(), fans: z.number(), level: z.number(), experience: z.number(),
    energy: companyEnergySchema.optional(),
  }),
  calendar: z.object({ year: z.number(), month: z.number(), day: z.number(), season: z.number() }),
  currentTrendId: z.string(),
  tutorialStep: z.number().int().min(1).max(10),
  activeView: z.enum(["prologue", "scouting", "staff", "meeting", "trends", "scheduling", "performance", "settlement", "general_scouting", "facilities", "office"]),
  staffCandidateIds: z.array(z.string()),
  staffRosterIds: z.array(z.string()),
  selectedStaffId: z.string().nullable(),
  performanceDraft: z.object({ performerId: z.string().nullable(), actId: z.string().nullable() }),
  performancePlan: z.unknown().nullable(),
  performanceResult: z.unknown().nullable(),
  unlocks: z.object({
    scouting: z.boolean(), staff: z.boolean(), meetings: z.boolean(), trends: z.boolean(), scheduling: z.boolean(), performance: z.boolean(), settlement: z.boolean(), generalScouting: z.boolean(), facilities: z.boolean(),
  }),
  facilityGoal: z.unknown().nullable(),
});

export const persistedGameStateV1Schema = commonGameStateSchema.extend({
  staffById: z.record(z.string(), legacyStaffStateSchema),
  meeting: z.object({ activityId: z.string().nullable(), growthStat: z.enum(["physicalComedy", "seriousness", "intelligence"]).nullable(), result: z.unknown().nullable() }),
});

const prologueStateSchema = z.object({
  currentScene: z.number().int().min(1).max(6),
  currentNodeId: z.string().nullable(),
  completed: z.boolean(),
  skipped: z.boolean(),
  companyFounded: z.boolean(),
  startingFundsGranted: z.boolean(),
});

const hubNavigationStateSchema = z.object({
  selectedSystem: z.enum(["planning", "filming", "staff", "actions", "shop"]).nullable(),
  openPanel: z.enum([
    "scouting", "staff-detail", "personal-meeting", "trend", "performance-planning", "filming", "settlement",
    "general-scouting", "facility", "company-summary", "shop",
  ]).nullable(),
  objectiveCollapsed: z.boolean(),
  notice: z.string().nullable(),
});

export const persistedGameStateV2Schema = persistedGameStateV1Schema.extend({
  prologue: prologueStateSchema,
  hub: hubNavigationStateSchema.optional(),
});

export const persistedGameStateV3Schema = commonGameStateSchema.extend({
  staffById: z.record(z.string(), staffStateSchema),
  meeting: z.object({ activityId: z.string().nullable(), growthStat: z.enum(["popularity", "humor", "charisma"]).nullable(), result: z.unknown().nullable() }),
  prologue: prologueStateSchema,
  hub: hubNavigationStateSchema.optional(),
});

export const persistedGameStateV4Schema = persistedGameStateV3Schema.extend({
  completedPerformanceCount: z.number().int().nonnegative(),
});

export const persistedGameStateV5Schema = persistedGameStateV4Schema.extend({
  company: commonGameStateSchema.shape.company.extend({ energy: companyEnergySchema }),
});

const prologueStateV6Schema = z.object({
  completed: z.boolean(),
  skipped: z.boolean(),
  replaying: z.boolean(),
});

export const persistedGameStateSchema = persistedGameStateV5Schema
  .omit({ tutorialStep: true, unlocks: true, activeView: true, prologue: true })
  .extend({
    activeView: z.enum(["prologue", "office", "performance"]),
    prologue: prologueStateV6Schema,
    filmedStaffIdsToday: z.array(z.string()).default([]),
  });

const envelopeMetadataSchema = z.object({
  slotId: z.string(),
  createdAt: z.string(),
  savedAt: z.string(),
  playTimeSeconds: z.number().nonnegative(),
  buildVersion: z.string(),
});

export const saveEnvelopeV1Schema = envelopeMetadataSchema.extend({
  version: z.literal(1),
  gameState: persistedGameStateV1Schema,
});

export const saveEnvelopeV2Schema = envelopeMetadataSchema.extend({
  version: z.literal(2),
  gameState: persistedGameStateV2Schema,
});

export const saveEnvelopeV3Schema = envelopeMetadataSchema.extend({
  version: z.literal(3),
  gameState: persistedGameStateV3Schema,
});

export const saveEnvelopeV4Schema = envelopeMetadataSchema.extend({
  version: z.literal(4),
  gameState: persistedGameStateV4Schema,
});

export const saveEnvelopeV5Schema = envelopeMetadataSchema.extend({
  version: z.literal(5),
  gameState: persistedGameStateV5Schema,
});

export const saveEnvelopeSchema = envelopeMetadataSchema.extend({
  version: z.literal(6),
  gameState: persistedGameStateSchema,
});
