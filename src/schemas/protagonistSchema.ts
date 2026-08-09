import { z } from "zod";

export const protagonistDefinitionSchema = z.object({
  id: z.literal("character_main"),
  displayName: z.string().min(1),
  role: z.literal("player_producer"),
  referenceAssetPath: z.string().min(1),
  runtimeAssetKey: z.string().min(1),
  fallbackLabel: z.string().min(1),
  defaultAnchorId: z.string().min(1),
  planningAnchorId: z.string().min(1),
  shootingAnchorId: z.string().min(1),
});

export type ProtagonistDefinition = z.infer<typeof protagonistDefinitionSchema>;
