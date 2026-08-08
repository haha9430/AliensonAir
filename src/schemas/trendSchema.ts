import { z } from "zod";
import { contentIdSchema, staffStatsSchema } from "./staffSchema";

const statKeySchema = z.enum(["physicalComedy", "seriousness", "intelligence"]);

export const trendDefinitionSchema = z.object({
  id: contentIdSchema,
  name: z.string().min(1),
  theme: z.string().min(1),
  durationSeasons: z.number().int().positive(),
  statWeights: staffStatsSchema.extend({
    physicalComedy: z.number().positive(),
    seriousness: z.number().positive(),
    intelligence: z.number().positive(),
  }),
  actTagWeights: z.record(contentIdSchema, z.number().positive()),
  conditionalBonus: z.object({
    stat: statKeySchema,
    threshold: z.number().min(0).max(100),
    bonus: z.number(),
    description: z.string().min(1),
  }),
  repeatFatigue: z.number().min(0),
  risk: z.number().min(0),
  primaryAudience: z.string().min(1),
  alternativeStrategy: z.string().min(1),
  effectDescriptions: z.array(z.string().min(1)).min(1),
});

export const trendDefinitionsSchema = z.array(trendDefinitionSchema).min(1);

export type TrendDefinition = z.infer<typeof trendDefinitionSchema>;
