import type { StaffCondition } from "../models/Staff";
import type { StaffStats } from "../models/StaffStats";
import type { TrendRule } from "../models/Trend";
import type { ModifierBreakdown, TraitCalculationContext, TraitDefinition } from "../models/Trait";
import { applyTraitStatModifiers } from "../services/traitSystem";

export interface EffectiveStatsResult {
  base: StaffStats;
  effective: StaffStats;
  reasons: string[];
  modifiers: ModifierBreakdown[];
}

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export const calculateEffectiveStats = (
  base: StaffStats,
  condition: StaffCondition,
  trend: TrendRule,
  traits: readonly TraitDefinition[] = [],
  traitContext: TraitCalculationContext = { contentTags: [], performerCount: 1 },
): EffectiveStatsResult => {
  const traitAdjusted = applyTraitStatModifiers(base, traits, traitContext);
  const conditionModifier = (condition.mood - 50) * 0.04 + (condition.confidence - 50) * 0.05 - condition.fatigue * 0.06;
  const effective = {
    popularity: clamp(traitAdjusted.stats.popularity * trend.statWeights.popularity + conditionModifier),
    humor: clamp(traitAdjusted.stats.humor * trend.statWeights.humor + conditionModifier),
    charisma: clamp(traitAdjusted.stats.charisma * trend.statWeights.charisma + conditionModifier),
  };

  if (base[trend.conditionalBonus.stat] >= trend.conditionalBonus.threshold) {
    effective[trend.conditionalBonus.stat] = clamp(
      effective[trend.conditionalBonus.stat] + trend.conditionalBonus.bonus,
    );
  }

  return {
    base: { ...base },
    effective,
    modifiers: traitAdjusted.modifiers,
    reasons: [
      ...traitAdjusted.modifiers.map((modifier) => `${modifier.label}: ${modifier.before} → ${modifier.after}`),
      ...trend.effectDescriptions,
      `기분·자신감·피로 보정 ${conditionModifier >= 0 ? "+" : ""}${conditionModifier.toFixed(1)}`,
    ],
  };
};
