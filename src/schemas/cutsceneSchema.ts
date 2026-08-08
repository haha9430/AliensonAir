import { z } from "zod";
import { contentIdSchema } from "./staffSchema";

const cutsceneCharacterSchema = z.object({
  id: contentIdSchema,
  poseKey: contentIdSchema,
  position: z.enum(["left", "center", "right"]),
});

export const cutsceneNodeSchema = z.object({
  id: contentIdSchema,
  sceneNumber: z.number().int().min(1).max(6),
  sceneTitle: z.string().min(1),
  backgroundKey: contentIdSchema,
  characters: z.array(cutsceneCharacterSchema).max(3),
  speaker: z.string().min(1).optional(),
  text: z.string().min(1),
  portraitKey: contentIdSchema.optional(),
  transition: z.enum(["fade", "cut", "slide"]),
  audioKey: contentIdSchema.optional(),
  nextNodeId: contentIdSchema.nullable(),
});

export const cutsceneDefinitionSchema = z
  .object({
    id: contentIdSchema,
    firstNodeId: contentIdSchema,
    startingFunds: z.number().int().nonnegative(),
    finalMessage: z.string().min(1),
    nodes: z.array(cutsceneNodeSchema).min(6),
  })
  .superRefine((cutscene, context) => {
    const nodeIds = new Set(cutscene.nodes.map((node) => node.id));
    if (!nodeIds.has(cutscene.firstNodeId)) {
      context.addIssue({ code: "custom", path: ["firstNodeId"], message: "첫 컷신 노드가 존재하지 않습니다." });
    }

    cutscene.nodes.forEach((node, index) => {
      if (node.nextNodeId && !nodeIds.has(node.nextNodeId)) {
        context.addIssue({ code: "custom", path: ["nodes", index, "nextNodeId"], message: "다음 컷신 노드가 존재하지 않습니다." });
      }
    });

    const scenes = new Set(cutscene.nodes.map((node) => node.sceneNumber));
    for (let scene = 1; scene <= 6; scene += 1) {
      if (!scenes.has(scene)) {
        context.addIssue({ code: "custom", path: ["nodes"], message: `프롤로그 장면 ${scene}이 누락되었습니다.` });
      }
    }
  });

export type CutsceneDefinition = z.infer<typeof cutsceneDefinitionSchema>;
export type CutsceneNode = z.infer<typeof cutsceneNodeSchema>;
