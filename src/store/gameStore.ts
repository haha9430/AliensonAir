import { create } from "zustand";
import { comedyActDefinitions, prologueCutsceneDefinition, scoutContractDefinitions, scoutUnlockDefinitions, staffActionDefinitions, staffDefinitions, traitDefinitions, trendDefinitions } from "@/content";
import { createInitialGameState, type GameState, type HubPanel, type HubSystem, type TutorialView } from "@/domain/models/GameState";
import type { StatKey } from "@/domain/models/StaffStats";
import { calculateExpectedRange, simulatePerformance } from "@/domain/services/performanceSimulator";
import { createFirstFacilityGoal } from "@/domain/services/tutorialProgression";
import { applySettlement } from "@/domain/systems/economySystem";
import { conductMeeting, type MeetingActivityId } from "@/domain/systems/meetingSystem";
import { calculateEffectiveStats } from "@/domain/systems/trendSystem";
import { applyMeetingTraitModifiers, applyPerformanceTraitModifiers, getTraitsByIds } from "@/domain/services/traitSystem";
import { clearAutosave, loadAutosave, saveAutosave } from "@/persistence/saveRepository";
import { getDefaultPanelForSystem, getHubSystemAccess, getSystemForPanel } from "./hubNavigation";
import type { RecruitmentResult, ScoutContractType } from "@/domain/models/Recruitment";
import { recruitCharacter } from "@/domain/services/recruitmentService";
import type { RestResult } from "@/domain/models/Rest";
import { performStaffRest } from "@/domain/services/restService";
import { gameEvents } from "@/game/bridge/gameEvents";

interface GameActions {
  hydrateFromAutosave: () => Promise<void>;
  startNewGame: () => void;
  advancePrologue: () => void;
  skipPrologue: () => void;
  completePrologue: () => void;
  hireStaff: (staffId: string) => RecruitmentResult;
  recruitStaff: (staffId: string, contractType?: ScoutContractType) => RecruitmentResult;
  restStaff: (staffId: string) => RestResult;
  selectStaff: (staffId: string) => void;
  confirmStaffInfo: () => void;
  runMeeting: (activityId: MeetingActivityId, growthStat: StatKey) => void;
  confirmMeetingResult: () => void;
  confirmTrend: () => void;
  selectScheduleStaff: (staffId: string) => void;
  selectScheduleAct: (actId: string) => void;
  confirmSchedule: () => void;
  startPerformance: () => void;
  finishPerformance: () => void;
  applyPerformanceSettlement: () => void;
  confirmGeneralScoutingUnlock: () => void;
  returnToOffice: () => void;
  openView: (view: TutorialView) => void;
  openHubSystem: (system: HubSystem) => void;
  openHubPanel: (panel: Exclude<HubPanel, null>) => void;
  closeHubPanel: () => void;
  dismissHubNotice: () => void;
  toggleObjectivePanel: () => void;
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

const recruitmentDependencies = {
  staffDefinitions,
  unlockDefinitions: scoutUnlockDefinitions,
  contractDefinitions: scoutContractDefinitions,
  capacity: null,
} as const;

const restDependencies = {
  actionDefinition: staffActionDefinitions.find((action) => action.id === "rest"),
  staffDefinitions,
  traitDefinitions,
} as const;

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
    activeView: "office",
    hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null },
    unlocks: { ...state.unlocks, scouting: true },
  };
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...createInitialGameState(),

  hydrateFromAutosave: async () => {
    try {
      const saved = await loadAutosave();
      if (saved) {
        const generalScoutAlreadyCompleted = saved.tutorialStep === 9 && saved.staffRosterIds.includes("character_02");
        set({
          ...saved,
          tutorialStep: generalScoutAlreadyCompleted ? 10 : saved.tutorialStep,
          activeView: generalScoutAlreadyCompleted ? "office" : saved.activeView,
          unlocks: generalScoutAlreadyCompleted ? { ...saved.unlocks, facilities: true } : saved.unlocks,
          hub: saved.hub ? { ...saved.hub } : { ...createInitialGameState().hub },
          status: "running",
          hydrated: true,
          saveStatus: "saved",
        });
      }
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

  hireStaff: (staffId) => get().recruitStaff(staffId, "initial"),

  recruitStaff: (staffId, contractType = "standard") => {
    const execution = recruitCharacter(get(), staffId, contractType, recruitmentDependencies);
    if (execution.result.success) {
      set(execution.nextState);
      void persist(get, set);
    }
    return execution.result;
  },

  restStaff: (staffId) => {
    const execution = performStaffRest(get(), staffId, restDependencies);
    if (execution.result.success) {
      set(execution.nextState);
      gameEvents.emit("office-staff:rest", {
        staffId,
        staminaRecovered: execution.result.staminaRecovered,
      });
      void persist(get, set);
    }
    return execution.result;
  },

  selectStaff: (staffId) => {
    if (!get().staffRosterIds.includes(staffId)) return;
    set({ selectedStaffId: staffId });
  },

  confirmStaffInfo: () => {
    if (get().tutorialStep !== 3 || !get().selectedStaffId) return;
    set((state) => ({
      tutorialStep: 4,
      activeView: "office",
      hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null },
      unlocks: { ...state.unlocks, meetings: true },
    }));
  },

  runMeeting: (activityId, growthStat) => {
    const state = get();
    if (state.tutorialStep !== 4 || state.meeting.result || !state.selectedStaffId) return;
    const staff = state.staffById[state.selectedStaffId];
    const definition = staffDefinitions.find((item) => item.id === state.selectedStaffId);
    if (!staff || !definition) return;
    const traits = getTraitsByIds(definition.traitIds, traitDefinitions);
    const outcome = conductMeeting(staff, activityId, growthStat, (result) => applyMeetingTraitModifiers(
      result,
      traits,
      { contentTags: [], performerCount: 1 },
    ));
    set({
      staffById: { ...state.staffById, [staff.id]: outcome.staff },
      meeting: { activityId, growthStat, result: outcome.result },
    });
  },

  confirmMeetingResult: () => {
    if (get().tutorialStep !== 4 || !get().meeting.result) return;
    set((state) => ({
      tutorialStep: 5,
      activeView: "office",
      hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null },
      unlocks: { ...state.unlocks, trends: true },
    }));
    void persist(get, set);
  },

  confirmTrend: () => {
    if (get().tutorialStep !== 5) return;
    set((state) => ({
      tutorialStep: 6,
      activeView: "office",
      hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null },
      unlocks: { ...state.unlocks, scheduling: true },
    }));
  },

  selectScheduleStaff: (staffId) => {
    if ((get().tutorialStep !== 6 && get().tutorialStep < 10) || !get().staffRosterIds.includes(staffId)) return;
    set((state) => ({ performanceDraft: { ...state.performanceDraft, performerId: staffId } }));
  },

  selectScheduleAct: (actId) => {
    if ((get().tutorialStep !== 6 && get().tutorialStep < 10) || !comedyActDefinitions.some((act) => act.id === actId)) return;
    set((state) => ({ performanceDraft: { ...state.performanceDraft, actId } }));
  },

  confirmSchedule: () => {
    const state = get();
    const { performerId, actId } = state.performanceDraft;
    if ((state.tutorialStep !== 6 && state.tutorialStep < 10) || !performerId || !actId) return;
    const staff = state.staffById[performerId];
    const act = comedyActDefinitions.find((item) => item.id === actId);
    const trend = trendDefinitions.find((item) => item.id === state.currentTrendId);
    const definition = staffDefinitions.find((item) => item.id === performerId);
    if (!staff || !act || !trend || !definition) return;
    const traits = getTraitsByIds(definition.traitIds, traitDefinitions);
    const traitContext = { contentTags: act.tags, performerCount: 1 };
    const effective = calculateEffectiveStats(staff.baseStats, staff.condition, trend, traits, traitContext);
    const expectedRange = calculateExpectedRange(effective.effective, act, trend);
    const plan = {
      id: state.tutorialStep === 6 ? "performance_tutorial_internet_01" : `performance_general_${state.completedPerformanceCount + 1}`,
      type: "internet_video" as const,
      theme: "외계인의 지구 첫 출근!",
      performerIds: [performerId],
      actIds: [actId],
      seed: 20260808,
      expectedRange,
      trendEffectIds: trend.effectDescriptions.slice(0, 2),
    };
    const simulated = simulatePerformance({ plan, baseStats: staff.baseStats, effectiveStats: effective.effective, condition: staff.condition, act, trend });
    const result = applyPerformanceTraitModifiers(
      { ...simulated, modifiers: [...effective.modifiers, ...simulated.modifiers] },
      [{ staffId: performerId, traits }],
      { ...traitContext, expectedRange },
    );
    set((current) => ({
      tutorialStep: state.tutorialStep === 6 ? 7 : current.tutorialStep,
      activeView: "office",
      hub: { ...current.hub, selectedSystem: null, openPanel: null, notice: null },
      performancePlan: plan,
      performanceResult: result,
      unlocks: { ...current.unlocks, performance: true },
    }));
    void persist(get, set);
  },

  startPerformance: () => {
    const state = get();
    if (state.tutorialStep !== 7 || !state.performancePlan || !state.performanceResult) return;
    set({
      activeView: "performance",
      hub: { ...state.hub, selectedSystem: "filming", openPanel: null, notice: null },
    });
  },

  finishPerformance: () => {
    if (get().tutorialStep !== 7 || !get().performanceResult) return;
    set((state) => ({
      tutorialStep: 8,
      activeView: "settlement",
      hub: { ...state.hub, selectedSystem: "filming", openPanel: "settlement", notice: null },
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
      activeView: "office",
      hub: { ...current.hub, selectedSystem: null, openPanel: null, notice: null },
      company: settled.company,
      staffById: { ...current.staffById, [staffId]: settled.staff },
      performanceResult: settled.result,
      completedPerformanceCount: current.completedPerformanceCount + 1,
      facilityGoal: createFirstFacilityGoal(),
      unlocks: { ...current.unlocks, generalScouting: true },
    }));
    void persist(get, set);
  },

  confirmGeneralScoutingUnlock: () => {
    if (get().tutorialStep !== 9 || !get().unlocks.generalScouting || !get().staffRosterIds.includes("character_02")) return;
    set((state) => ({
      tutorialStep: 10,
      activeView: "facilities",
      hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null },
      unlocks: { ...state.unlocks, facilities: true },
    }));
    void persist(get, set);
  },

  returnToOffice: () => {
    const state = get();
    set({ activeView: "office", hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null } });
    if (state.tutorialStep === 10 && state.activeView === "facilities") void persist(get, set);
  },

  openView: (view) => {
    if (canOpenView(get(), view)) set({ activeView: view });
  },

  openHubSystem: (system) => {
    const state = get();
    const access = getHubSystemAccess(state, system);
    if (!access.unlocked) {
      set({ hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: access.reason } });
      return;
    }
    const panel = getDefaultPanelForSystem(state, system);
    const nextActiveView = panel === "settlement"
      ? "settlement"
      : panel === "facility" && state.tutorialStep === 10 && state.activeView === "facilities"
        ? "facilities"
        : "office";
    set({
      activeView: nextActiveView,
      hub: { ...state.hub, selectedSystem: system, openPanel: panel, notice: null },
    });
  },

  openHubPanel: (panel) => {
    const state = get();
    if (panel === "company-summary") {
      set({ activeView: "office", hub: { ...state.hub, selectedSystem: null, openPanel: panel, notice: null } });
      return;
    }
    const system = getSystemForPanel(panel);
    if (!system || !getHubSystemAccess(state, system).unlocked) return;
    set({ hub: { ...state.hub, selectedSystem: system, openPanel: panel, notice: null } });
  },

  closeHubPanel: () => {
    const state = get();
    if (state.activeView === "performance") return;
    set({
      activeView: state.activeView === "facilities" && state.tutorialStep === 10 ? "facilities" : "office",
      hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null },
    });
  },

  dismissHubNotice: () => set((state) => ({ hub: { ...state.hub, notice: null } })),
  toggleObjectivePanel: () => set((state) => ({ hub: { ...state.hub, objectiveCollapsed: !state.hub.objectiveCollapsed } })),

  pauseGame: () => set((state) => (state.status === "running" ? { status: "paused" } : state)),
  resumeGame: () => set((state) => (state.status === "paused" ? { status: "running" } : state)),
  returnToTitle: () => set({ screen: "title", status: "not_started" }),
}));
