export type ScoutMetric = "day" | "fans" | "uploads" | "hired_staff" | "tutorial_step";
export type ScoutOperator = ">=" | ">" | "<=" | "<" | "==";

export type ScoutUnlockCondition =
  | { type: ScoutMetric; operator: ScoutOperator; value: number }
  | { all: ScoutUnlockCondition[] }
  | { any: ScoutUnlockCondition[] };

export interface ScoutUnlockDefinition {
  characterId: string;
  status: "provisional" | "final";
  condition: ScoutUnlockCondition;
}

export interface ScoutUnlockContext {
  day: number;
  fans: number;
  uploads: number;
  hiredStaff: number;
  tutorialStep: number;
}

export interface ScoutProgressItem {
  type: ScoutMetric | "unknown";
  label: string;
  current: number;
  required: number;
  operator: ScoutOperator | "unknown";
  satisfied: boolean;
}

export interface ScoutUnlockEvaluation {
  unlocked: boolean;
  mode: "all" | "any" | "leaf" | "invalid";
  progress: ScoutProgressItem[];
  description: string;
}
