import { z } from "zod";

export const contentIdSchema = z.string().regex(/^[a-z0-9_]+$/);

export const staffStatsSchema = z.object({
  physicalComedy: z.number().int().min(0).max(100),
  seriousness: z.number().int().min(0).max(100),
  intelligence: z.number().int().min(0).max(100),
});

const conditionValue = z.number().int().min(0).max(100);

export const staffDefinitionSchema = z.object({
  id: contentIdSchema,
  name: z.string().min(1),
  species: z.string().min(1),
  biography: z.string().min(1),
  initialStats: staffStatsSchema,
  traitName: z.string().min(1),
  traitDescription: z.string().min(1),
  startingCondition: z.object({
    mood: conditionValue,
    fatigue: conditionValue,
    confidence: conditionValue,
    relationship: conditionValue,
    focus: z.number().int().min(0).max(10),
  }),
  traitIds: z.array(contentIdSchema),
  meetingEventIds: z.array(contentIdSchema),
  assetKey: contentIdSchema,
  scoutWeight: z.number().int().positive(),
});

export const staffDefinitionsSchema = z.array(staffDefinitionSchema).length(3);

export type StaffDefinition = z.infer<typeof staffDefinitionSchema>;
export type StaffStats = z.infer<typeof staffStatsSchema>;
