import type { MeetingResult } from "../models/GameState";
import type { PerformanceResult } from "../models/Performance";
import { STAT_KEYS, type StaffStats, type StatKey } from "../models/StaffStats";
import type {
  ModifierBreakdown,
  TraitAdjustedStats,
  TraitCalculationContext,
  TraitCondition,
  TraitDefinition,
  TraitEffectDefinition,
  TraitTrigger,
} from "../models/Trait";

const compare = (left: number, operator: string, right: number) => {
  if (operator === ">=") return left >= right;
  if (operator === "<=") return left <= right;
  if (operator === ">") return left > right;
  if (operator === "<") return left < right;
  return false;
};

const conditionMatches = (condition: TraitCondition, context: TraitCalculationContext, targetValue: number) => {
  if (condition.type === "always") return true;
  if (condition.type === "content_tag_any") return condition.values.some((tag) => context.contentTags.includes(tag));
  if (condition.type === "performer_count") return compare(context.performerCount, condition.operator, condition.value);
  if (condition.type === "expected_max") return context.expectedRange
    ? compare(context.expectedRange.max, condition.operator, condition.value)
    : false;
  if (condition.type === "target_value") return compare(targetValue, condition.operator, condition.value);
  return false;
};

const orderedEffects = (traits: readonly TraitDefinition[], trigger: TraitTrigger) => traits
  .flatMap((trait) => trait.effects.map((effect) => ({ trait, effect })))
  .filter(({ effect }) => effect.trigger === trigger && effect.implementationStatus === "active")
  .sort((left, right) => left.effect.priority - right.effect.priority
    || left.trait.id.localeCompare(right.trait.id)
    || left.effect.id.localeCompare(right.effect.id));

const modify = (before: number, effect: TraitEffectDefinition) => effect.operation === "multiply"
  ? before * effect.value
  : before + effect.value;

const record = (
  before: number,
  after: number,
  trait: TraitDefinition,
  effect: TraitEffectDefinition,
): ModifierBreakdown => ({
  sourceType: "trait",
  sourceId: trait.id,
  label: trait.name,
  target: effect.target,
  operation: effect.operation,
  value: effect.value,
  before,
  after,
});

const roundClamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(value)));

export const getTraitsByIds = (
  traitIds: readonly string[],
  definitions: readonly TraitDefinition[],
) => {
  const byId = new Map(definitions.map((definition) => [definition.id, definition]));
  return traitIds.flatMap((id) => {
    const definition = byId.get(id);
    return definition ? [definition] : [];
  });
};

export const applyTraitStatModifiers = (
  base: StaffStats,
  traits: readonly TraitDefinition[],
  context: TraitCalculationContext,
): TraitAdjustedStats => {
  const stats = { ...base };
  const modifiers: ModifierBreakdown[] = [];

  for (const { trait, effect } of orderedEffects(traits, "effective_stats")) {
    let key: StatKey | null = effect.target.startsWith("stat.")
      ? effect.target.slice(5) as StatKey
      : null;
    if (effect.target === "stat.lowest") {
      key = [...STAT_KEYS].sort((left, right) => stats[left] - stats[right] || STAT_KEYS.indexOf(left) - STAT_KEYS.indexOf(right))[0];
    }
    if (!key || !STAT_KEYS.includes(key)) continue;
    const before = stats[key];
    if (!conditionMatches(effect.condition, context, before)) continue;
    const after = modify(before, effect);
    stats[key] = after;
    modifiers.push(record(before, after, trait, { ...effect, target: `stat.${key}` }));
  }
  for (const key of STAT_KEYS) {
    const finalValue = roundClamp(stats[key]);
    stats[key] = finalValue;
    for (let index = modifiers.length - 1; index >= 0; index -= 1) {
      if (modifiers[index].target !== `stat.${key}`) continue;
      modifiers[index].after = finalValue;
      break;
    }
  }
  return { stats, modifiers };
};

const meetingTargetKeys = {
  "meeting.moodChange": "moodChange",
  "meeting.confidenceChange": "confidenceChange",
  "meeting.relationshipChange": "relationshipChange",
} as const;

export const applyMeetingTraitModifiers = (
  result: MeetingResult,
  traits: readonly TraitDefinition[],
  context: TraitCalculationContext,
) => {
  const modified = { ...result, modifiers: [...result.modifiers] };
  for (const { trait, effect } of orderedEffects(traits, "meeting_result")) {
    const key = meetingTargetKeys[effect.target as keyof typeof meetingTargetKeys];
    if (!key) continue;
    const before = modified[key];
    if (!conditionMatches(effect.condition, context, before)) continue;
    const after = Math.round(modify(before, effect));
    modified[key] = after;
    modified.modifiers.push(record(before, after, trait, effect));
  }
  return modified;
};

const performanceTargetKeys = {
  "performance.fansGained": "fansGained",
  "performance.fatigueChange": "fatigueChange",
  "performance.stability": "stability",
  "performance.staffExperienceGained": "staffExperienceGained",
} as const;

export interface PerformerTraitSet {
  staffId: string;
  traits: readonly TraitDefinition[];
}

export const applyPerformanceTraitModifiers = (
  result: PerformanceResult,
  performers: readonly PerformerTraitSet[],
  context: TraitCalculationContext,
) => {
  const modified = { ...result, modifiers: [...result.modifiers] };
  const effects = performers.flatMap(({ staffId, traits }) => orderedEffects(traits, "performance_result")
    .map(({ trait, effect }) => ({ staffId, trait, effect })))
    .sort((left, right) => left.effect.priority - right.effect.priority
      || left.trait.id.localeCompare(right.trait.id)
      || left.staffId.localeCompare(right.staffId)
      || left.effect.id.localeCompare(right.effect.id));

  for (const { trait, effect } of effects) {
    const key = performanceTargetKeys[effect.target as keyof typeof performanceTargetKeys];
    if (!key) continue;
    const before = modified[key];
    if (!conditionMatches(effect.condition, context, before)) continue;
    const raw = modify(before, effect);
    const after = key === "stability" ? roundClamp(raw) : Math.max(0, Math.round(raw));
    modified[key] = after;
    modified.modifiers.push(record(before, after, trait, effect));
  }
  return modified;
};

export const applyRestTraitModifiers = (
  baseRecovery: number,
  traits: readonly TraitDefinition[],
) => {
  let value = baseRecovery;
  const modifiers: ModifierBreakdown[] = [];
  const context: TraitCalculationContext = { contentTags: [], performerCount: 1 };
  for (const { trait, effect } of orderedEffects(traits, "rest_recovery")) {
    if (effect.target !== "rest.staminaRecovery" || !conditionMatches(effect.condition, context, value)) continue;
    const before = value;
    value = modify(before, effect);
    modifiers.push(record(before, value, trait, effect));
  }
  const finalValue = Math.max(0, Math.round(value));
  if (modifiers.length > 0) modifiers[modifiers.length - 1].after = finalValue;
  return { value: finalValue, modifiers };
};
