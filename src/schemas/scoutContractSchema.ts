import { z } from "zod";
import { scoutUnlockConditionSchema } from "./scoutUnlockSchema";

export const scoutContractDefinitionSchema = z.object({
  id: z.string().regex(/^standard_character_0[1-7]$/),
  characterId: z.string().regex(/^character_0[1-7]$/),
  contractCost: z.number().int().nonnegative(),
  costStatus: z.enum(["provisional", "final"]),
  contractType: z.literal("standard"),
  condition: scoutUnlockConditionSchema.optional(),
});

export const scoutContractDefinitionsSchema = z.array(scoutContractDefinitionSchema).length(4);

export type ScoutContractDefinitionData = z.infer<typeof scoutContractDefinitionSchema>;

