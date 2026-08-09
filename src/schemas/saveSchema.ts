import { z } from "zod";
import { staffStatsSchema } from "./staffSchema";

const conditionSchema = z.object({
  mood: z.number().min(0).max(100),
  fatigue: z.number().min(0).max(100),
  confidence: z.number().min(0).max(100),
  relationship: z.number().min(0).max(100),
  focus: z.number().min(0),
});

const staffStateSchema = z.object({
  id: z.string(),
  baseStats: staffStatsSchema,
  condition: conditionSchema,
  experience: z.number().nonnegative(),
});

export const persistedGameStateV1Schema = z.object({
  screen: z.enum(["title", "game"]),
  status: z.enum(["not_started", "running", "paused"]),
  company: z.object({
    name: z.string(), money: z.number(), reputation: z.number(), fans: z.number(), level: z.number(), experience: z.number(),
  }),
  calendar: z.object({ year: z.number(), month: z.number(), day: z.number(), season: z.number() }),
  currentTrendId: z.string(),
  tutorialStep: z.number().int().min(1).max(10),
  activeView: z.enum(["prologue", "scouting", "staff", "meeting", "trends", "scheduling", "performance", "settlement", "general_scouting", "facilities", "office"]),
  staffCandidateIds: z.array(z.string()),
  staffRosterIds: z.array(z.string()),
  staffById: z.record(z.string(), staffStateSchema),
  selectedStaffId: z.string().nullable(),
  meeting: z.object({ activityId: z.string().nullable(), growthStat: z.enum(["physicalComedy", "seriousness", "intelligence"]).nullable(), result: z.unknown().nullable() }),
  performanceDraft: z.object({ performerId: z.string().nullable(), actId: z.string().nullable() }),
  performancePlan: z.unknown().nullable(),
  performanceResult: z.unknown().nullable(),
  unlocks: z.object({
    scouting: z.boolean(), staff: z.boolean(), meetings: z.boolean(), trends: z.boolean(), scheduling: z.boolean(), performance: z.boolean(), settlement: z.boolean(), generalScouting: z.boolean(), facilities: z.boolean(),
  }),
  facilityGoal: z.unknown().nullable(),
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
    "scouting",
    "staff-detail",
    "personal-meeting",
    "trend",
    "performance-planning",
    "filming",
    "settlement",
    "general-scouting",
    "facility",
    "company-summary",
    "shop",
  ]).nullable(),
  objectiveCollapsed: z.boolean(),
  notice: z.string().nullable(),
});

export const persistedGameStateSchema = persistedGameStateV1Schema.extend({
  prologue: prologueStateSchema,
  hub: hubNavigationStateSchema.optional(),
});

export const saveEnvelopeV1Schema = z.object({
  version: z.literal(1),
  slotId: z.string(),
  createdAt: z.string(),
  savedAt: z.string(),
  playTimeSeconds: z.number().nonnegative(),
  buildVersion: z.string(),
  gameState: persistedGameStateV1Schema,
});

export const saveEnvelopeSchema = z.object({
  version: z.literal(2),
  slotId: z.string(),
  createdAt: z.string(),
  savedAt: z.string(),
  playTimeSeconds: z.number().nonnegative(),
  buildVersion: z.string(),
  gameState: persistedGameStateSchema,
});
