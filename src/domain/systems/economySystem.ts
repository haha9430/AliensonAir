import type { CompanyState } from "../models/GameState";
import type { PerformanceResult } from "../models/Performance";
import type { StaffState } from "../models/Staff";

const clamp = (value: number) => Math.max(0, Math.min(100, value));

export const applySettlement = (
  company: CompanyState,
  staff: StaffState,
  result: PerformanceResult,
) => {
  if (result.settlementApplied) return { company, staff, result };

  return {
    company: {
      ...company,
      money: company.money + result.revenue,
      fans: company.fans + result.fansGained,
      reputation: company.reputation + result.reputationGained,
      experience: company.experience + result.companyExperienceGained,
    },
    staff: {
      ...staff,
      experience: staff.experience + result.staffExperienceGained,
      condition: {
        ...staff.condition,
        fatigue: clamp(staff.condition.fatigue + result.fatigueChange),
        mood: clamp(staff.condition.mood + result.moodChange),
      },
    },
    result: { ...result, settlementApplied: true },
  };
};
