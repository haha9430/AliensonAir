import type { StaffCondition } from "../models/Staff";
import type { StaffStats } from "../models/StaffStats";
import type { TrendRule } from "../models/Trend";

export interface EffectiveStatsResult {
  base: StaffStats;
  effective: StaffStats;
  reasons: string[];
}

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export const calculateEffectiveStats = (
  base: StaffStats,
  condition: StaffCondition,
  trend: TrendRule,
): EffectiveStatsResult => {
  const conditionModifier = (condition.mood - 50) * 0.04 + (condition.confidence - 50) * 0.05 - condition.fatigue * 0.06;
  const effective = {
    physicalComedy: clamp(base.physicalComedy * trend.statWeights.physicalComedy + conditionModifier),
    seriousness: clamp(base.seriousness * trend.statWeights.seriousness + conditionModifier),
    intelligence: clamp(base.intelligence * trend.statWeights.intelligence + conditionModifier),
  };

  if (base[trend.conditionalBonus.stat] >= trend.conditionalBonus.threshold) {
    effective[trend.conditionalBonus.stat] = clamp(
      effective[trend.conditionalBonus.stat] + trend.conditionalBonus.bonus,
    );
  }

  return {
    base: { ...base },
    effective,
    reasons: [
      ...trend.effectDescriptions,
      `기분·자신감·피로 보정 ${conditionModifier >= 0 ? "+" : ""}${conditionModifier.toFixed(1)}`,
    ],
  };
};
