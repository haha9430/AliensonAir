import { z } from "zod";
import { scoutUnlockConditionSchema } from "./scoutUnlockSchema";

export const scoutContractDefinitionSchema = z.object({
  id: z.string().regex(/^(initial|standard)_character_0[1-7](_return)?$/),
  characterId: z.string().regex(/^character_0[1-7]$/),
  contractCost: z.number().int().nonnegative(),
  costStatus: z.enum(["provisional", "final"]),
  contractType: z.enum(["initial", "standard"]),
  condition: scoutUnlockConditionSchema.optional(),
});

export const scoutContractDefinitionsSchema = z.array(scoutContractDefinitionSchema).length(10);

export type ScoutContractDefinitionData = z.infer<typeof scoutContractDefinitionSchema>;

