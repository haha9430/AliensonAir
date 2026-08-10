export type AppScreen = "title" | "game";
export type GameStatus = "not_started" | "running" | "paused";
export type GameView = "prologue" | "office" | "performance";
export type HubSystem = "planning" | "filming" | "staff" | "actions" | "shop";
export type HubPanel =
  | "staff-detail"
  | "personal-meeting"
  | "trend"
  | "performance-planning"
  | "filming"
  | "settlement"
  | "general-scouting"
  | "facility"
  | "company-summary"
  | "settings"
  | "shop"
  | null;

import type { FacilityGoal } from "./Facility";
import type { PerformancePlan, PerformanceResult } from "./Performance";
import type { StaffState } from "./Staff";
import type { StatKey } from "./StaffStats";
import type { ModifierBreakdown } from "./Trait";

export interface CompanyState {
  name: string;
  money: number;
  reputation: number;
  fans: number;
  level: number;
  experience: number;
  energy: {
    current: number;
    max: number;
  };
}

export interface CalendarState {
  year: number;
  month: number;
  day: number;
  season: number;
}

export interface GameState {
  screen: AppScreen;
  status: GameStatus;
  company: CompanyState;
  calendar: CalendarState;
  completedPerformanceCount: number;
  filmedStaffIdsToday: string[];
  currentTrendId: string;
  prologue: PrologueState;
  activeView: GameView;
  hub: HubNavigationState;
  staffCandidateIds: string[];
  staffRosterIds: string[];
  staffById: Record<string, StaffState>;
  selectedStaffId: string | null;
  meeting: {
    activityId: string | null;
    growthStat: StatKey | null;
    result: MeetingResult | null;
  };
  performanceDraft: {
    performerId: string | null;
    actId: string | null;
  };
  performancePlan: PerformancePlan | null;
  performanceResult: PerformanceResult | null;
  facilityGoal: FacilityGoal | null;
  saveStatus: "idle" | "saving" | "saved" | "error";
  hydrated: boolean;
}

export interface HubNavigationState {
  selectedSystem: HubSystem | null;
  openPanel: HubPanel;
  objectiveCollapsed: boolean;
  notice: string | null;
}

export interface PrologueState {
  completed: boolean;
  skipped: boolean;
  replaying: boolean;
}

export interface MeetingResult {
  activityId: string;
  growthStat: StatKey;
  focusCost: number;
  statGain: number;
  moodChange: number;
  confidenceChange: number;
  relationshipChange: number;
  modifiers: ModifierBreakdown[];
}

export const createInitialPrologueState = (): PrologueState => ({
  completed: false,
  skipped: false,
  replaying: false,
});

export const createInitialGameState = (): GameState => ({
  screen: "title",
  status: "not_started",
  company: {
    name: "외코클",
    money: 0,
    reputation: 0,
    fans: 0,
    level: 1,
    experience: 0,
    energy: { current: 10, max: 10 },
  },
  calendar: {
    year: 1,
    month: 1,
    day: 1,
    season: 1,
  },
  completedPerformanceCount: 0,
  filmedStaffIdsToday: [],
  currentTrendId: "trend_unexpected_reaction_01",
  prologue: createInitialPrologueState(),
  activeView: "prologue",
  hub: {
    selectedSystem: null,
    openPanel: null,
    objectiveCollapsed: true,
    notice: null,
  },
  staffCandidateIds: [],
  staffRosterIds: [],
  staffById: {},
  selectedStaffId: null,
  meeting: { activityId: null, growthStat: null, result: null },
  performanceDraft: { performerId: null, actId: null },
  performancePlan: null,
  performanceResult: null,
  facilityGoal: null,
  saveStatus: "idle",
  hydrated: false,
});
