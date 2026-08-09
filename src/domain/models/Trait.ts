import type { StaffStats, StatKey } from "./StaffStats";

export type ModifierOperation = "add" | "multiply";
export type TraitTrigger = "effective_stats" | "meeting_result" | "performance_result" | "rest_recovery";
export type TraitEffectScope = "self" | "team";
export type TraitEffectTarget =
  | `stat.${StatKey}`
  | "stat.lowest"
  | "meeting.moodChange"
  | "meeting.confidenceChange"
  | "meeting.relationshipChange"
  | "performance.fansGained"
  | "performance.fatigueChange"
  | "performance.stability"
  | "performance.staffExperienceGained"
  | "rest.staminaRecovery";

export type TraitCondition =
  | { type: "always" }
  | { type: "content_tag_any"; values: string[] }
  | { type: "performer_count"; operator: ">=" | "<="; value: number }
  | { type: "expected_max"; operator: ">=" | "<="; value: number }
  | { type: "target_value"; operator: ">" | ">=" | "<" | "<="; value: number };

export interface TraitEffectDefinition {
  id: string;
  trigger: TraitTrigger;
  condition: TraitCondition;
  target: TraitEffectTarget;
  scope: TraitEffectScope;
  operation: ModifierOperation;
  value: number;
  priority: number;
  uiDescription: string;
  implementationStatus: "active" | "deferred";
}

export interface TraitDefinition {
  id: string;
  name: string;
  description: string;
  effectStatus: "provisional" | "final";
  effects: TraitEffectDefinition[];
  deferredEffectDescriptions: string[];
}

export interface ModifierBreakdown {
  sourceType: "trait" | "trend" | "condition";
  sourceId: string;
  label: string;
  target: string;
  operation: ModifierOperation;
  value: number;
  before: number;
  after: number;
}

export interface TraitCalculationContext {
  contentTags: readonly string[];
  performerCount: number;
  expectedRange?: { min: number; max: number };
}

export interface TraitAdjustedStats {
  stats: StaffStats;
  modifiers: ModifierBreakdown[];
}
