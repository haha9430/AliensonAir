import { z } from "zod";
import type { ScoutUnlockCondition } from "../domain/models/ScoutUnlock";

const leafSchema = z.object({
  type: z.enum(["day", "fans", "uploads", "hired_staff", "tutorial_step"]),
  operator: z.enum([">=", ">", "<=", "<", "=="]),
  value: z.number().int().nonnegative(),
});

export const scoutUnlockConditionSchema: z.ZodType<ScoutUnlockCondition> = z.lazy(() => z.union([
  leafSchema,
  z.object({ all: z.array(scoutUnlockConditionSchema).min(1) }),
  z.object({ any: z.array(scoutUnlockConditionSchema).min(1) }),
]));

export const scoutUnlockDefinitionSchema = z.object({
  characterId: z.string().regex(/^character_0[1-7]$/),
  status: z.enum(["provisional", "final"]),
  condition: scoutUnlockConditionSchema,
});

export const scoutUnlockDefinitionsSchema = z.array(scoutUnlockDefinitionSchema).length(7);
