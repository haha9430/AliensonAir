import { z } from "zod";
import { contentIdSchema } from "./staffSchema";

const conditionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("always") }),
  z.object({ type: z.literal("content_tag_any"), values: z.array(contentIdSchema).min(1) }),
  z.object({ type: z.literal("performer_count"), operator: z.enum([">=", "<="]), value: z.number().int().nonnegative() }),
  z.object({ type: z.literal("expected_max"), operator: z.enum([">=", "<="]), value: z.number().min(0).max(100) }),
  z.object({ type: z.literal("target_value"), operator: z.enum([">", ">=", "<", "<="]), value: z.number() }),
]);

export const traitEffectSchema = z.object({
  id: contentIdSchema,
  trigger: z.enum(["effective_stats", "meeting_result", "performance_result", "rest_recovery"]),
  condition: conditionSchema,
  target: z.enum([
    "stat.popularity", "stat.humor", "stat.charisma", "stat.lowest",
    "meeting.moodChange", "meeting.confidenceChange", "meeting.relationshipChange",
    "performance.fansGained", "performance.fatigueChange", "performance.stability", "performance.staffExperienceGained",
    "rest.staminaRecovery",
  ]),
  scope: z.enum(["self", "team"]),
  operation: z.enum(["add", "multiply"]),
  value: z.number(),
  priority: z.number().int().nonnegative(),
  uiDescription: z.string().min(1),
  implementationStatus: z.enum(["active", "deferred"]),
});

export const traitDefinitionSchema = z.object({
  id: contentIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  effectStatus: z.enum(["provisional", "final"]),
  effects: z.array(traitEffectSchema).min(1),
  deferredEffectDescriptions: z.array(z.string().min(1)),
});

export const traitDefinitionsSchema = z.array(traitDefinitionSchema).length(7);
export type TraitDefinition = z.infer<typeof traitDefinitionSchema>;
