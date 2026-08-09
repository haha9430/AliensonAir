export type AppScreen = "title" | "game";
export type GameStatus = "not_started" | "running" | "paused";
export type HubSystem = "planning" | "filming" | "staff" | "actions" | "shop";
export type HubPanel =
  | "scouting"
  | "staff-detail"
  | "personal-meeting"
  | "trend"
  | "performance-planning"
  | "filming"
  | "settlement"
  | "general-scouting"
  | "facility"
  | "company-summary"
  | "shop"
  | null;
export type TutorialView =
  | "prologue"
  | "scouting"
  | "staff"
  | "meeting"
  | "trends"
  | "scheduling"
  | "performance"
  | "settlement"
  | "general_scouting"
  | "facilities"
  | "office";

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
  currentTrendId: string;
  prologue: PrologueState;
  tutorialStep: number;
  activeView: TutorialView;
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
  unlocks: FeatureUnlocks;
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
  currentScene: number;
  currentNodeId: string | null;
  completed: boolean;
  skipped: boolean;
  companyFounded: boolean;
  startingFundsGranted: boolean;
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

export interface FeatureUnlocks {
  scouting: boolean;
  staff: boolean;
  meetings: boolean;
  trends: boolean;
  scheduling: boolean;
  performance: boolean;
  settlement: boolean;
  generalScouting: boolean;
  facilities: boolean;
}

export const createInitialPrologueState = (): PrologueState => ({
  currentScene: 1,
  currentNodeId: "prologue_01_city_news",
  completed: false,
  skipped: false,
  companyFounded: false,
  startingFundsGranted: false,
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
  currentTrendId: "trend_unexpected_reaction_01",
  prologue: createInitialPrologueState(),
  tutorialStep: 1,
  activeView: "prologue",
  hub: {
    selectedSystem: null,
    openPanel: null,
    objectiveCollapsed: true,
    notice: null,
  },
  staffCandidateIds: ["character_01", "character_04", "character_05"],
  staffRosterIds: [],
  staffById: {},
  selectedStaffId: null,
  meeting: { activityId: null, growthStat: null, result: null },
  performanceDraft: { performerId: null, actId: null },
  performancePlan: null,
  performanceResult: null,
  unlocks: {
    scouting: false,
    staff: false,
    meetings: false,
    trends: false,
    scheduling: false,
    performance: false,
    settlement: false,
    generalScouting: false,
    facilities: false,
  },
  facilityGoal: null,
  saveStatus: "idle",
  hydrated: false,
});
