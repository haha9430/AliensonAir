import { z } from "zod";
import { contentIdSchema } from "./staffSchema";

export const comedyActSchema = z.object({
  id: contentIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  tags: z.array(contentIdSchema).min(1),
  performerCount: z.object({ min: z.number().int().positive(), max: z.number().int().positive() }),
  durationSeconds: z.number().positive(),
  baseCost: z.number().nonnegative(),
  statWeights: z.object({
    physicalComedy: z.number().nonnegative(),
    seriousness: z.number().nonnegative(),
    intelligence: z.number().nonnegative(),
  }),
  baseQuality: z.number(),
  baseRisk: z.number().nonnegative(),
});

export const comedyActsSchema = z.array(comedyActSchema).min(1);
export type ComedyActDefinition = z.infer<typeof comedyActSchema>;
