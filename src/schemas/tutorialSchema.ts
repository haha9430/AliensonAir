import { z } from "zod";
import { contentIdSchema } from "./staffSchema";

export const tutorialStepSchema = z.object({
  order: z.number().int().min(1).max(10),
  id: contentIdSchema,
  title: z.string().min(1),
  description: z.string().min(1),
  unlocks: z.array(contentIdSchema),
});

export const tutorialDefinitionSchema = z
  .object({
    id: contentIdSchema,
    steps: z.array(tutorialStepSchema).length(10),
  })
  .superRefine((tutorial, context) => {
    tutorial.steps.forEach((step, index) => {
      if (step.order !== index + 1) {
        context.addIssue({
          code: "custom",
          path: ["steps", index, "order"],
          message: "튜토리얼 단계는 1부터 10까지 순서대로 작성해야 합니다.",
        });
      }
    });
  });

export type TutorialDefinition = z.infer<typeof tutorialDefinitionSchema>;
