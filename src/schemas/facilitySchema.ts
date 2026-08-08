import { z } from "zod";
import { contentIdSchema } from "./staffSchema";

export const facilitySchema = z.object({
  id: contentIdSchema,
  name: z.string().min(1),
  category: z.enum(["office", "training", "stage", "production"]),
  description: z.string().min(1),
  levels: z.array(z.object({
    level: z.number().int().positive(),
    price: z.number().nonnegative(),
    effectIds: z.array(contentIdSchema),
    assetKey: contentIdSchema,
  })).min(1),
  unlockCondition: z.string().min(1),
});

export const facilitiesSchema = z.array(facilitySchema).min(1);
export type FacilityDefinition = z.infer<typeof facilitySchema>;
