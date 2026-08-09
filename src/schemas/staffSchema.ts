import { z } from "zod";

export const contentIdSchema = z.string().regex(/^[a-z0-9_]+$/);

export const staffStatsSchema = z.object({
  popularity: z.number().int().min(0).max(100),
  humor: z.number().int().min(0).max(100),
  charisma: z.number().int().min(0).max(100),
});

export const staffDefinitionSchema = z.object({
  id: z.string().regex(/^character_0[1-7]$/),
  name: z.string().min(1),
  nameStatus: z.enum(["provisional", "final"]),
  species: z.string().min(1),
  biography: z.string().min(1),
  availability: z.enum(["initial_candidate", "first_scout", "mid_game", "late_game"]),
  initialStats: staffStatsSchema,
  maxStamina: z.number().int().positive().max(100),
  balanceStatus: z.enum(["provisional", "final"]),
  traitName: z.string().min(1),
  traitDescription: z.string().min(1),
  preferredContentTags: z.array(contentIdSchema).min(1),
  traitIds: z.array(contentIdSchema),
  meetingEventIds: z.array(contentIdSchema),
  assetKey: contentIdSchema,
  scoutWeight: z.number().int().nonnegative(),
});

export const staffDefinitionsSchema = z.array(staffDefinitionSchema).length(7);

export type StaffDefinition = z.infer<typeof staffDefinitionSchema>;
export type StaffStats = z.infer<typeof staffStatsSchema>;
export type CharacterNameStatus = StaffDefinition["nameStatus"];
export type CharacterAvailability = StaffDefinition["availability"];
