import { z } from "zod";

export const staffActionDefinitionSchema = z.object({
  id: z.literal("rest"),
  status: z.enum(["provisional", "final"]),
  companyEnergyCost: z.number().int().positive(),
  baseStaminaRecovery: z.number().int().positive(),
  target: z.literal("selected_staff"),
});

export const staffActionDefinitionsSchema = z.array(staffActionDefinitionSchema).length(1);
export type StaffActionDefinition = z.infer<typeof staffActionDefinitionSchema>;
