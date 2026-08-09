import type { GameStore } from "./gameStore";
import type { GameState } from "@/domain/models/GameState";
import { staffDefinitions } from "@/content";
import { OFFICE_STAFF_DEFAULT_VISIBLE_LIMIT } from "@/content/officeAnchors";
import type { OfficeStaffActivity } from "@/domain/models/OfficeStaff";
import { assignOfficeStaffAnchors } from "@/domain/services/officeStaffLayout";
import { getStaffStamina } from "@/domain/models/Staff";

export const selectScreen = (state: GameStore) => state.screen;
export const selectCompany = (state: GameStore) => state.company;
export const selectCalendar = (state: GameStore) => state.calendar;
export const selectCurrentTrendId = (state: GameStore) => state.currentTrendId;
export const selectStaffCandidateIds = (state: GameStore) => state.staffCandidateIds;
export const selectStartNewGame = (state: GameStore) => state.startNewGame;
export const selectTutorialStep = (state: GameStore) => state.tutorialStep;
export const selectActiveView = (state: GameStore) => state.activeView;
export const selectSelectedStaffId = (state: GameStore) => state.selectedStaffId;
export const selectUnlocks = (state: GameStore) => state.unlocks;

export const resolveOfficeStaffActivity = (state: GameState, staffId: string): OfficeStaffActivity => {
  if (state.activeView === "performance" && state.performancePlan?.performerIds.includes(staffId)) return "shooting";
  if (state.hub.openPanel === "personal-meeting" && state.selectedStaffId === staffId) return "meeting";
  if (state.performanceDraft.performerId === staffId && (state.hub.openPanel === "performance-planning" || state.tutorialStep === 6)) return "planning";
  if (state.hub.openPanel === "facility" && state.selectedStaffId === staffId) return "managing";
  return "idle";
};

export function selectOfficeStaffLayout(
  state: GameState,
  activityOverrides: Readonly<Partial<Record<string, OfficeStaffActivity>>> = {},
  visibleLimit = OFFICE_STAFF_DEFAULT_VISIBLE_LIMIT,
) {
  const definitions = new Map(staffDefinitions.map((staff) => [staff.id, staff]));
  const presentations = state.staffRosterIds.flatMap((staffId) => {
    const runtime = state.staffById[staffId];
    const definition = definitions.get(staffId);
    if (!runtime || !definition) return [];
    const stamina = getStaffStamina(runtime);
    return [{
      staffId,
      name: definition.name,
      activity: activityOverrides[staffId] ?? resolveOfficeStaffActivity(state, staffId),
      mood: runtime.condition.mood,
      staminaCurrent: stamina.current,
      staminaMax: stamina.max,
      selected: state.selectedStaffId === staffId,
    }];
  });
  return assignOfficeStaffAnchors(presentations, visibleLimit);
}
