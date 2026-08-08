import { create } from "zustand";
import { comedyActDefinitions, prologueCutsceneDefinition, staffDefinitions, trendDefinitions } from "@/content";
import { createInitialGameState, type GameState, type TutorialView } from "@/domain/models/GameState";
import type { StatKey } from "@/domain/models/StaffStats";
import { calculateExpectedRange, simulatePerformance } from "@/domain/services/performanceSimulator";
import { createFirstFacilityGoal } from "@/domain/services/tutorialProgression";
import { applySettlement } from "@/domain/systems/economySystem";
import { conductMeeting, type MeetingActivityId } from "@/domain/systems/meetingSystem";
import { calculateEffectiveStats } from "@/domain/systems/trendSystem";
import { clearAutosave, loadAutosave, saveAutosave } from "@/persistence/saveRepository";

interface GameActions {
  hydrateFromAutosave: () => Promise<void>;
  startNewGame: () => void;
  advancePrologue: () => void;
  skipPrologue: () => void;
  completePrologue: () => void;
  hireStaff: (staffId: string) => void;
  confirmStaffInfo: () => void;
  runMeeting: (activityId: MeetingActivityId, growthStat: StatKey) => void;
  confirmMeetingResult: () => void;
  confirmTrend: () => void;
  selectScheduleStaff: (staffId: string) => void;
  selectScheduleAct: (actId: string) => void;
  confirmSchedule: () => void;
  finishPerformance: () => void;
  applyPerformanceSettlement: () => void;
  confirmGeneralScoutingUnlock: () => void;
  returnToOffice: () => void;
  openView: (view: TutorialView) => void;
  pauseGame: () => void;
  resumeGame: () => void;
  returnToTitle: () => void;
}

export type GameStore = GameState & GameActions;

const persist = async (get: () => GameStore, set: (partial: Partial<GameStore>) => void) => {
  set({ saveStatus: "saving" });
  try {
    await saveAutosave(get());
    set({ saveStatus: "saved" });
  } catch (error) {
    console.error("Autosave failed", error);
    set({ saveStatus: "error" });
  }
};

const canOpenView = (state: GameStore, view: TutorialView) => {
  if (view === "office") return state.tutorialStep === 10;
  const map: Partial<Record<TutorialView, keyof GameState["unlocks"]>> = {
    scouting: "scouting",
    staff: "staff",
    meeting: "meetings",
    trends: "trends",
    scheduling: "scheduling",
    settlement: "settlement",
    general_scouting: "generalScouting",
    facilities: "facilities",
  };
  const key = map[view];
  return key ? state.unlocks[key] : false;
};

const createPostPrologueState = (state: GameStore, skipped: boolean): Partial<GameStore> => {
  const shouldGrantFunds = !state.prologue.startingFundsGranted;
  return {
    company: {
      ...state.company,
      money: state.company.money + (shouldGrantFunds ? prologueCutsceneDefinition.startingFunds : 0),
    },
    prologue: {
      currentScene: 6,
      currentNodeId: null,
      completed: true,
      skipped,
      companyFounded: true,
      startingFundsGranted: true,
    },
    tutorialStep: 2,
    activeView: "scouting",
    unlocks: { ...state.unlocks, scouting: true },
  };
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...createInitialGameState(),

  hydrateFromAutosave: async () => {
    try {
      const saved = await loadAutosave();
      if (saved) set({ ...saved, status: "running", hydrated: true, saveStatus: "saved" });
      else set({ hydrated: true });
    } catch (error) {
      console.warn("Autosave unavailable", error);
      set({ hydrated: true, saveStatus: "error" });
    }
  },

  startNewGame: () => {
    void clearAutosave().catch(() => undefined);
    set({ ...createInitialGameState(), screen: "game", status: "running", hydrated: true });
  },

  advancePrologue: () => {
    const state = get();
    if (state.tutorialStep !== 1 || state.prologue.completed || !state.prologue.currentNodeId) return;
    const node = prologueCutsceneDefinition.nodes.find((item) => item.id === state.prologue.currentNodeId);
    if (!node) return;

    if (!node.nextNodeId) {
      set(createPostPrologueState(state, false));
    } else {
      const nextNode = prologueCutsceneDefinition.nodes.find((item) => item.id === node.nextNodeId);
      if (!nextNode) return;
      set({
        prologue: {
          ...state.prologue,
          currentScene: nextNode.sceneNumber,
          currentNodeId: nextNode.id,
        },
      });
    }
    void persist(get, set);
  },

  skipPrologue: () => {
    const state = get();
    if (state.tutorialStep !== 1 || state.prologue.completed) return;
    set(createPostPrologueState(state, true));
    void persist(get, set);
  },

  completePrologue: () => {
    get().skipPrologue();
  },

  hireStaff: (staffId) => {
    const state = get();
    if (state.tutorialStep !== 2 || state.staffRosterIds.length > 0 || !state.staffCandidateIds.includes(staffId)) return;
    const definition = staffDefinitions.find((staff) => staff.id === staffId);
    if (!definition) return;
    set((current) => ({
      tutorialStep: 3,
      activeView: "staff",
      selectedStaffId: staffId,
      staffRosterIds: [staffId],
      staffById: {
        [staffId]: {
          id: staffId,
          baseStats: { ...definition.initialStats },
          condition: { ...definition.startingCondition },
          experience: 0,
        },
      },
      unlocks: { ...current.unlocks, staff: true },
    }));
    void persist(get, set);
  },

  confirmStaffInfo: () => {
    if (get().tutorialStep !== 3 || !get().selectedStaffId) return;
    set((state) => ({
      tutorialStep: 4,
      activeView: "meeting",
      unlocks: { ...state.unlocks, meetings: true },
    }));
  },

  runMeeting: (activityId, growthStat) => {
    const state = get();
    if (state.tutorialStep !== 4 || state.meeting.result || !state.selectedStaffId) return;
    const staff = state.staffById[state.selectedStaffId];
    if (!staff) return;
    const outcome = conductMeeting(staff, activityId, growthStat);
    set({
      staffById: { ...state.staffById, [staff.id]: outcome.staff },
      meeting: { activityId, growthStat, result: outcome.result },
    });
  },

  confirmMeetingResult: () => {
    if (get().tutorialStep !== 4 || !get().meeting.result) return;
    set((state) => ({
      tutorialStep: 5,
      activeView: "trends",
      unlocks: { ...state.unlocks, trends: true },
    }));
    void persist(get, set);
  },

  confirmTrend: () => {
    if (get().tutorialStep !== 5) return;
    set((state) => ({
      tutorialStep: 6,
      activeView: "scheduling",
      unlocks: { ...state.unlocks, scheduling: true },
    }));
  },

  selectScheduleStaff: (staffId) => {
    if (get().tutorialStep !== 6 || !get().staffRosterIds.includes(staffId)) return;
    set((state) => ({ performanceDraft: { ...state.performanceDraft, performerId: staffId } }));
  },

  selectScheduleAct: (actId) => {
    if (get().tutorialStep !== 6 || !comedyActDefinitions.some((act) => act.id === actId)) return;
    set((state) => ({ performanceDraft: { ...state.performanceDraft, actId } }));
  },

  confirmSchedule: () => {
    const state = get();
    const { performerId, actId } = state.performanceDraft;
    if (state.tutorialStep !== 6 || !performerId || !actId) return;
    const staff = state.staffById[performerId];
    const act = comedyActDefinitions.find((item) => item.id === actId);
    const trend = trendDefinitions.find((item) => item.id === state.currentTrendId);
    if (!staff || !act || !trend) return;
    const effective = calculateEffectiveStats(staff.baseStats, staff.condition, trend);
    const expectedRange = calculateExpectedRange(effective.effective, act, trend);
    const plan = {
      id: "performance_tutorial_internet_01",
      type: "internet_video" as const,
      theme: "외계인의 지구 첫 출근!",
      performerIds: [performerId],
      actIds: [actId],
      seed: 20260808,
      expectedRange,
      trendEffectIds: trend.effectDescriptions.slice(0, 2),
    };
    const result = simulatePerformance({ plan, baseStats: staff.baseStats, effectiveStats: effective.effective, condition: staff.condition, act, trend });
    set((current) => ({
      tutorialStep: 7,
      activeView: "performance",
      performancePlan: plan,
      performanceResult: result,
      unlocks: { ...current.unlocks, performance: true },
    }));
    void persist(get, set);
  },

  finishPerformance: () => {
    if (get().tutorialStep !== 7 || !get().performanceResult) return;
    set((state) => ({
      tutorialStep: 8,
      activeView: "settlement",
      unlocks: { ...state.unlocks, settlement: true },
    }));
  },

  applyPerformanceSettlement: () => {
    const state = get();
    const staffId = state.selectedStaffId;
    if (state.tutorialStep !== 8 || !staffId || !state.performanceResult) return;
    const settled = applySettlement(state.company, state.staffById[staffId], state.performanceResult);
    if (settled.result === state.performanceResult) return;
    set((current) => ({
      tutorialStep: 9,
      activeView: "general_scouting",
      company: settled.company,
      staffById: { ...current.staffById, [staffId]: settled.staff },
      performanceResult: settled.result,
      facilityGoal: createFirstFacilityGoal(),
      unlocks: { ...current.unlocks, generalScouting: true },
    }));
    void persist(get, set);
  },

  confirmGeneralScoutingUnlock: () => {
    if (get().tutorialStep !== 9 || !get().unlocks.generalScouting) return;
    set((state) => ({
      tutorialStep: 10,
      activeView: "facilities",
      unlocks: { ...state.unlocks, facilities: true },
    }));
    void persist(get, set);
  },

  returnToOffice: () => {
    if (get().tutorialStep !== 10) return;
    set({ activeView: "office" });
    void persist(get, set);
  },

  openView: (view) => {
    if (canOpenView(get(), view)) set({ activeView: view });
  },

  pauseGame: () => set((state) => (state.status === "running" ? { status: "paused" } : state)),
  resumeGame: () => set((state) => (state.status === "paused" ? { status: "running" } : state)),
  returnToTitle: () => set({ screen: "title", status: "not_started" }),
}));
