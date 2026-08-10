import { z } from "zod";
import { contentIdSchema } from "./staffSchema";

export const prologueCutSchema = z.object({
  id: contentIdSchema,
  cutNumber: z.number().int().min(1).max(13),
  backgroundKey: contentIdSchema,
  characters: z.array(contentIdSchema).max(4),
  speaker: z.string().min(1),
  text: z.string().min(1),
  mood: z.enum(["hopeful", "curious", "somber", "weary", "awkward", "comic", "determined", "focused", "triumphant"]),
  colorKey: contentIdSchema,
  transition: z.enum(["fade", "cut", "slide"]),
  nextCutId: contentIdSchema.nullable(),
  startPrompt: z.boolean().optional(),
});

export const cutsceneDefinitionSchema = z.object({
  id: contentIdSchema,
  firstCutId: contentIdSchema,
  startingFunds: z.number().int().nonnegative(),
  finalMessage: z.string().min(1),
  cuts: z.array(prologueCutSchema).length(13),
}).superRefine((definition, context) => {
  const ids = new Set(definition.cuts.map((cut) => cut.id));
  if (!ids.has(definition.firstCutId)) {
    context.addIssue({ code: "custom", path: ["firstCutId"], message: "첫 프롤로그 컷이 존재하지 않습니다." });
  }
  definition.cuts.forEach((cut, index) => {
    if (cut.cutNumber !== index + 1) {
      context.addIssue({ code: "custom", path: ["cuts", index, "cutNumber"], message: "프롤로그 컷 번호는 1~13 순서여야 합니다." });
    }
    if (cut.nextCutId && !ids.has(cut.nextCutId)) {
      context.addIssue({ code: "custom", path: ["cuts", index, "nextCutId"], message: "다음 프롤로그 컷이 존재하지 않습니다." });
    }
    if (index < definition.cuts.length - 1 && !cut.nextCutId) {
      context.addIssue({ code: "custom", path: ["cuts", index, "nextCutId"], message: "마지막 컷 전에는 다음 컷이 필요합니다." });
    }
    if (index === definition.cuts.length - 1 && (!cut.startPrompt || cut.nextCutId !== null)) {
      context.addIssue({ code: "custom", path: ["cuts", index], message: "마지막 컷은 시작 입력으로 종료되어야 합니다." });
    }
  });
});

export type PrologueCut = z.infer<typeof prologueCutSchema>;
export type CutsceneDefinition = z.infer<typeof cutsceneDefinitionSchema>;
