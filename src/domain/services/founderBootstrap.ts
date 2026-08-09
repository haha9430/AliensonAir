import type { GameState } from "../models/GameState";
import { createInitialStaffCondition, type StaffState } from "../models/Staff";
import type { StaffDefinition } from "../../schemas/staffSchema";

export const FOUNDER_STAFF_IDS = ["character_01", "character_04", "character_05"] as const;

const createFounderState = (definition: StaffDefinition): StaffState => ({
  id: definition.id,
  baseStats: { ...definition.initialStats },
  maxStamina: definition.maxStamina,
  condition: createInitialStaffCondition(),
  experience: 0,
});

export function ensureFounderRoster(
  state: GameState,
  definitions: readonly StaffDefinition[],
): GameState {
  const byId = new Map(definitions.map((definition) => [definition.id, definition]));
  const staffById = { ...state.staffById };
  const roster = [...state.staffRosterIds];

  for (const founderId of FOUNDER_STAFF_IDS) {
    const definition = byId.get(founderId);
    if (!definition) continue;
    if (!staffById[founderId]) staffById[founderId] = createFounderState(definition);
    if (!roster.includes(founderId)) roster.push(founderId);
  }

  const stableRoster = [
    ...FOUNDER_STAFF_IDS.filter((id) => roster.includes(id)),
    ...roster.filter((id) => !FOUNDER_STAFF_IDS.includes(id as (typeof FOUNDER_STAFF_IDS)[number])),
  ];

  return {
    ...state,
    staffCandidateIds: state.staffCandidateIds.filter((id) => !FOUNDER_STAFF_IDS.includes(id as (typeof FOUNDER_STAFF_IDS)[number])),
    staffRosterIds: [...new Set(stableRoster)],
    staffById,
    selectedStaffId: state.selectedStaffId && staffById[state.selectedStaffId]
      ? state.selectedStaffId
      : FOUNDER_STAFF_IDS.find((id) => Boolean(staffById[id])) ?? null,
  };
}

export function createFounderDayOneState(
  state: GameState,
  definitions: readonly StaffDefinition[],
  startingFunds: number,
  skipped: boolean,
): GameState {
  const withFounders = ensureFounderRoster(state, definitions);
  return {
    ...withFounders,
    screen: "game",
    status: "running",
    company: {
      ...withFounders.company,
      money: withFounders.prologue.completed
        ? withFounders.company.money
        : withFounders.company.money + startingFunds,
    },
    prologue: { completed: true, skipped, replaying: false },
    activeView: "office",
    hub: { ...withFounders.hub, selectedSystem: null, openPanel: null, notice: null },
    performanceDraft: { performerId: null, actId: null },
  };
}

export const isGeneralScoutingUnlocked = (
  state: Pick<GameState, "completedPerformanceCount">,
) => state.completedPerformanceCount >= 1;
