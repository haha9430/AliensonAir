
import type { StaffDefinition } from "../../schemas/staffSchema";
import type {
  ScoutMetric,
  ScoutOperator,
  ScoutProgressItem,
  ScoutUnlockCondition,
  ScoutUnlockContext,
  ScoutUnlockDefinition,
  ScoutUnlockEvaluation,
} from "../models/ScoutUnlock";
import type { CalendarState, CompanyState } from "../models/GameState";

export const INITIAL_CANDIDATE_IDS = ["character_01", "character_04", "character_05"] as const;
export const FIRST_GENERAL_SCOUT_ID = "character_02" as const;

export const createScoutUnlockContext = (
  state: {
    calendar: Pick<CalendarState, "day">;
    company: Pick<CompanyState, "fans">;
    completedPerformanceCount: number;
    staffRosterIds: readonly string[];
    tutorialStep: number;
  },
): ScoutUnlockContext => ({
  day: state.calendar.day,
  fans: state.company.fans,
  uploads: state.completedPerformanceCount,
  hiredStaff: state.staffRosterIds.length,
  tutorialStep: state.tutorialStep,
});

const METRIC_LABELS: Record<ScoutMetric, string> = {
  day: "Day",
  fans: "팬",
  uploads: "업로드",
  hired_staff: "고용 직원",
  tutorial_step: "튜토리얼 단계",
};

const metricValue = (type: ScoutMetric, context: ScoutUnlockContext) => ({
  day: context.day,
  fans: context.fans,
  uploads: context.uploads,
  hired_staff: context.hiredStaff,
  tutorial_step: context.tutorialStep,
})[type];

const compare = (current: number, operator: ScoutOperator, required: number) => {
  if (operator === ">=") return current >= required;
  if (operator === ">") return current > required;
  if (operator === "<=") return current <= required;
  if (operator === "<") return current < required;
  return current === required;
};

const isLeaf = (value: unknown): value is Extract<ScoutUnlockCondition, { type: ScoutMetric }> => {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return ["day", "fans", "uploads", "hired_staff", "tutorial_step"].includes(String(candidate.type))
    && [">=", ">", "<=", "<", "=="].includes(String(candidate.operator))
    && typeof candidate.value === "number";
};

export const evaluateScoutUnlock = (
  condition: unknown,
  context: ScoutUnlockContext,
): ScoutUnlockEvaluation => {
  if (isLeaf(condition)) {
    const current = metricValue(condition.type, context);
    const satisfied = compare(current, condition.operator, condition.value);
    const progress: ScoutProgressItem = {
      type: condition.type,
      label: METRIC_LABELS[condition.type],
      current,
      required: condition.value,
      operator: condition.operator,
      satisfied,
    };
    return {
      unlocked: satisfied,
      mode: "leaf",
      progress: [progress],
      description: `${progress.label} ${current}/${condition.value}`,
    };
  }

  if (typeof condition === "object" && condition !== null) {
    const record = condition as Record<string, unknown>;
    const key = Array.isArray(record.all) ? "all" : Array.isArray(record.any) ? "any" : null;
    if (key) {
      const children = (record[key] as unknown[]).map((child) => evaluateScoutUnlock(child, context));
      const valid = children.length > 0 && children.every((child) => child.mode !== "invalid");
      const unlocked = valid && (key === "all" ? children.every((child) => child.unlocked) : children.some((child) => child.unlocked));
      return {
        unlocked,
        mode: key,
        progress: children.flatMap((child) => child.progress),
        description: children.map((child) => child.mode === "leaf" ? child.description : `(${child.description})`).join(key === "all" ? " 그리고 " : " 또는 "),
      };
    }
  }

  return {
    unlocked: false,
    mode: "invalid",
    progress: [{ type: "unknown", label: "알 수 없는 조건", current: 0, required: 0, operator: "unknown", satisfied: false }],
    description: "지원하지 않는 해금 조건",
  };
};

export const getInitialCandidateDefinitions = (definitions: readonly StaffDefinition[]) => {
  const byId = new Map(definitions.map((definition) => [definition.id, definition]));
  return INITIAL_CANDIDATE_IDS.flatMap((id) => {
    const definition = byId.get(id);
    return definition ? [definition] : [];
  });
};

export const getFirstGeneralScoutCandidates = (
  definitions: readonly StaffDefinition[],
  hiredIds: readonly string[],
) => definitions.filter((definition) =>
  definition.id === FIRST_GENERAL_SCOUT_ID &&
  definition.availability === "first_scout" &&
  !hiredIds.includes(definition.id),
);

export interface ScoutingRosterEntry {
  definition: StaffDefinition;
  evaluation: ScoutUnlockEvaluation;
  hired: boolean;
}

export const getGeneralScoutingRoster = (
  definitions: readonly StaffDefinition[],
  unlockDefinitions: readonly ScoutUnlockDefinition[],
  context: ScoutUnlockContext,
  hiredIds: readonly string[],
): ScoutingRosterEntry[] => {
  const rules = new Map(unlockDefinitions.map((definition) => [definition.characterId, definition]));
  return definitions
    .filter((definition) => definition.availability !== "initial_candidate")
    .map((definition) => ({
      definition,
      evaluation: evaluateScoutUnlock(rules.get(definition.id)?.condition, context),
      hired: hiredIds.includes(definition.id),
    }))
    .sort((left, right) => {
      const order = { first_scout: 0, mid_game: 1, late_game: 2, initial_candidate: 3 } as const;
      return order[left.definition.availability] - order[right.definition.availability]
        || left.definition.id.localeCompare(right.definition.id);
    });
};
