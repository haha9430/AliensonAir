import { create } from "zustand";
import {
  comedyActDefinitions,
  prologueCutsceneDefinition,
  scoutContractDefinitions,
  scoutUnlockDefinitions,
  staffActionDefinitions,
  staffDefinitions,
  traitDefinitions,
  trendDefinitions,
} from "@/content";
import { createInitialGameState, type GameState, type HubPanel, type HubSystem } from "@/domain/models/GameState";
import type { StatKey } from "@/domain/models/StaffStats";
import type { RecruitmentResult } from "@/domain/models/Recruitment";
import type { RestResult } from "@/domain/models/Rest";
import { createFounderDayOneState, isGeneralScoutingUnlocked } from "@/domain/services/founderBootstrap";
import { calculateExpectedRange, simulatePerformance } from "@/domain/services/performanceSimulator";
import { recruitCharacter } from "@/domain/services/recruitmentService";
import { performStaffRest } from "@/domain/services/restService";
import { applyMeetingTraitModifiers, applyPerformanceTraitModifiers, getTraitsByIds } from "@/domain/services/traitSystem";
import { applySettlement } from "@/domain/systems/economySystem";
import { conductMeeting, type MeetingActivityId } from "@/domain/systems/meetingSystem";
import { calculateEffectiveStats } from "@/domain/systems/trendSystem";
import { gameEvents } from "@/game/bridge/gameEvents";
import { clearAutosave, loadAutosave, saveAutosave } from "@/persistence/saveRepository";
import { getDefaultPanelForSystem, getHubSystemAccess, getSystemForPanel } from "./hubNavigation";

interface GameActions {
  hydrateFromAutosave: () => Promise<void>;
  startNewGame: () => void;
  continueGame: () => void;
  completePrologue: (skipped?: boolean) => void;
  skipPrologue: () => void;
  replayPrologue: () => void;
  exitPrologueReplay: () => void;
  recruitStaff: (staffId: string) => RecruitmentResult;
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
  advanceDay: () => boolean;
  upgradeFacilityGoal: () => boolean;
  returnToOffice: () => void;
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

const advanceCalendar = (calendar: GameState["calendar"]): GameState["calendar"] => {
  if (calendar.day < 30) return { ...calendar, day: calendar.day + 1 };
  if (calendar.month < 12) {
    const month = calendar.month + 1;
    return { ...calendar, month, day: 1, season: Math.floor((month - 1) / 3) + 1 };
  }
  return { year: calendar.year + 1, month: 1, day: 1, season: 1 };
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...createInitialGameState(),

  hydrateFromAutosave: async () => {
    try {
      const saved = await loadAutosave();
      if (saved) {
        set({
          ...saved,
          activeView: saved.prologue.replaying ? "prologue" : saved.activeView,
          hub: saved.hub ? { ...saved.hub } : { ...createInitialGameState().hub },
          status: "running",
          hydrated: true,
          saveStatus: "saved",
        });
      } else {
        set({ hydrated: true });
      }
    } catch (error) {
      console.warn("Autosave unavailable", error);
      set({ hydrated: true, saveStatus: "error" });
    }
  },

  startNewGame: () => {
    void clearAutosave().catch(() => undefined);
    set({ ...createInitialGameState(), screen: "game", status: "running", hydrated: true });
  },

  continueGame: () => {
    const state = get();
    if (!state.prologue.completed) return;
    set({ screen: "game", status: "running", activeView: state.prologue.replaying ? "prologue" : state.activeView });
    void persist(get, set);
  },

  completePrologue: (skipped = false) => {
    const state = get();
    if (state.prologue.replaying) {
      set({ prologue: { ...state.prologue, replaying: false }, activeView: "office" });
      void persist(get, set);
      return;
    }
    if (state.prologue.completed) return;
    set(createFounderDayOneState(state, staffDefinitions, prologueCutsceneDefinition.startingFunds, skipped));
    void persist(get, set);
  },

  skipPrologue: () => get().completePrologue(true),

  replayPrologue: () => {
    const state = get();
    if (!state.prologue.completed) return;
    set({
      screen: "game",
      prologue: { ...state.prologue, replaying: true },
      activeView: "prologue",
      hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null },
    });
    void persist(get, set);
  },

  exitPrologueReplay: () => {
    const state = get();
    if (!state.prologue.completed || !state.prologue.replaying) return;
    set({
      prologue: { ...state.prologue, replaying: false },
      activeView: "office",
      hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null },
    });
    void persist(get, set);
  },

  recruitStaff: (staffId) => {
    const execution = recruitCharacter(get(), staffId, recruitmentDependencies);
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
      gameEvents.emit("office-staff:rest", { staffId, staminaRecovered: execution.result.staminaRecovered });
      void persist(get, set);
    }
    return execution.result;
  },

  selectStaff: (staffId) => {
    if (!get().staffRosterIds.includes(staffId)) return;
    set({ selectedStaffId: staffId });
  },

  confirmStaffInfo: () => get().closeHubPanel(),

  runMeeting: (activityId, growthStat) => {
    const state = get();
    if (state.meeting.result || !state.selectedStaffId) return;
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
    if (!get().meeting.result) return;
    set((state) => ({
      meeting: { activityId: null, growthStat: null, result: null },
      activeView: "office",
      hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null },
    }));
    void persist(get, set);
  },

  confirmTrend: () => get().closeHubPanel(),

  selectScheduleStaff: (staffId) => {
    const state = get();
    if (!state.staffRosterIds.includes(staffId) || state.filmedStaffIdsToday.includes(staffId)) return;
    set((state) => ({ performanceDraft: { ...state.performanceDraft, performerId: staffId } }));
  },

  selectScheduleAct: (actId) => {
    if (!comedyActDefinitions.some((act) => act.id === actId)) return;
    set((state) => ({ performanceDraft: { ...state.performanceDraft, actId } }));
  },

  confirmSchedule: () => {
    const state = get();
    const { performerId, actId } = state.performanceDraft;
    if (!performerId || !actId || state.filmedStaffIdsToday.includes(performerId)) return;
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
      id: `performance_${state.completedPerformanceCount + 1}`,
      type: "internet_video" as const,
      theme: "외계인의 지구 첫 출근!",
      performerIds: [performerId],
      actIds: [actId],
      seed: 20260808 + state.completedPerformanceCount,
      expectedRange,
      trendEffectIds: trend.effectDescriptions.slice(0, 2),
    };
    const simulated = simulatePerformance({ plan, baseStats: staff.baseStats, effectiveStats: effective.effective, condition: staff.condition, act, trend });
    const result = applyPerformanceTraitModifiers(
      { ...simulated, modifiers: [...effective.modifiers, ...simulated.modifiers] },
      [{ staffId: performerId, traits }],
      { ...traitContext, expectedRange },
    );
    set({
      activeView: "office",
      hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null },
      performancePlan: plan,
      performanceResult: result,
    });
    void persist(get, set);
  },

  startPerformance: () => {
    const state = get();
    const performerId = state.performancePlan?.performerIds[0];
    if (
      !state.performancePlan
      || !state.performanceResult
      || !performerId
      || state.performanceResult.settlementApplied
      || state.filmedStaffIdsToday.includes(performerId)
    ) return;
    set({ activeView: "performance", hub: { ...state.hub, selectedSystem: "filming", openPanel: null, notice: null } });
  },

  finishPerformance: () => {
    const state = get();
    const performerId = state.performancePlan?.performerIds[0];
    if (!state.performanceResult || !performerId) return;
    set({
      filmedStaffIdsToday: state.filmedStaffIdsToday.includes(performerId)
        ? state.filmedStaffIdsToday
        : [...state.filmedStaffIdsToday, performerId],
      activeView: "office",
      hub: { ...state.hub, selectedSystem: "filming", openPanel: "settlement", notice: null },
    });
    void persist(get, set);
  },

  applyPerformanceSettlement: () => {
    const state = get();
    const staffId = state.performancePlan?.performerIds[0];
    if (!staffId || !state.staffById[staffId] || !state.performanceResult) return;
    const settled = applySettlement(state.company, state.staffById[staffId], state.performanceResult);
    if (settled.result === state.performanceResult) return;
    set({
      company: settled.company,
      staffById: { ...state.staffById, [staffId]: settled.staff },
      performanceResult: settled.result,
      completedPerformanceCount: state.completedPerformanceCount + 1,
      facilityGoal: state.facilityGoal ?? {
        id: "goal_upgrade_filming_room_01",
        facilityId: "facility_filming_room_01",
        title: "임시 촬영 공간 2단계 업그레이드",
        description: "첫 업로드 경험을 반영해 조명과 촬영 장비를 보강합니다.",
        requiredMoney: 6_500,
        unlockConditions: ["첫 인터넷 영상 정산 완료", "자금 6,500 G"],
        completed: false,
      },
      activeView: "office",
      hub: { ...state.hub, selectedSystem: "filming", openPanel: "settlement", notice: null },
    });
    void persist(get, set);
  },

  returnToOffice: () => {
    const state = get();
    set({ activeView: "office", hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null } });
  },

  openHubSystem: (system) => {
    const state = get();
    const access = getHubSystemAccess(system);
    if (!access.unlocked) {
      set({ hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: access.reason } });
      return;
    }
    set({
      activeView: "office",
      hub: { ...state.hub, selectedSystem: system, openPanel: getDefaultPanelForSystem(system), notice: null },
    });
  },

  openHubPanel: (panel) => {
    const state = get();
    if (panel === "general-scouting" && !isGeneralScoutingUnlocked(state)) {
      set({ hub: { ...state.hub, notice: "첫 영상을 업로드하고 정산하면 일반 스카우트가 열립니다." } });
      return;
    }
    if (panel === "company-summary" || panel === "settings") {
      set({ activeView: "office", hub: { ...state.hub, selectedSystem: null, openPanel: panel, notice: null } });
      return;
    }
    const system = getSystemForPanel(panel);
    if (!system || !getHubSystemAccess(system).unlocked) return;
    set({ activeView: "office", hub: { ...state.hub, selectedSystem: system, openPanel: panel, notice: null } });
  },

  closeHubPanel: () => {
    const state = get();
    if (state.activeView === "performance") return;
    set({ activeView: "office", hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null } });
  },

  dismissHubNotice: () => set((state) => ({ hub: { ...state.hub, notice: null } })),
  toggleObjectivePanel: () => set((state) => ({ hub: { ...state.hub, objectiveCollapsed: !state.hub.objectiveCollapsed } })),
  pauseGame: () => set((state) => (state.status === "running" ? { status: "paused" } : state)),
  resumeGame: () => set((state) => (state.status === "paused" ? { status: "running" } : state)),
  returnToTitle: () => {
    const state = get();
    set({ screen: "title", status: "paused", activeView: "office", hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null } });
    void persist(get, set);
  },

  advanceDay: () => {
    const state = get();
    const allStaffFilmed = state.staffRosterIds.length > 0
      && state.staffRosterIds.every((staffId) => state.filmedStaffIdsToday.includes(staffId));
    if (!allStaffFilmed) return false;
    set({
      calendar: advanceCalendar(state.calendar),
      company: { ...state.company, energy: { ...state.company.energy, current: state.company.energy.max } },
      filmedStaffIdsToday: [],
      performanceDraft: { performerId: null, actId: null },
      performancePlan: null,
      performanceResult: null,
      meeting: { activityId: null, growthStat: null, result: null },
      activeView: "office",
      hub: { ...state.hub, selectedSystem: null, openPanel: null, notice: null },
    });
    void persist(get, set);
    return true;
  },

  upgradeFacilityGoal: () => {
    const state = get();
    const goal = state.facilityGoal;
    if (!goal || goal.completed || state.completedPerformanceCount < 1 || state.company.money < goal.requiredMoney) return false;
    set({
      company: { ...state.company, money: state.company.money - goal.requiredMoney, experience: state.company.experience + 15 },
      facilityGoal: { ...goal, completed: true },
    });
    void persist(get, set);
    return true;
  },
}));
