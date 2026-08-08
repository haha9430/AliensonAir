import type { GameStore } from "./gameStore";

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
