import type { StaffStats } from "./StaffStats";

export interface StaffCondition {
  mood: number;
  fatigue: number;
  confidence: number;
  relationship: number;
  focus: number;
}

export interface StaffState {
  id: string;
  baseStats: StaffStats;
  condition: StaffCondition;
  experience: number;
}
