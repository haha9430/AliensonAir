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
  maxStamina: number;
  condition: StaffCondition;
  experience: number;
}

export interface StaffStamina {
  current: number;
  max: number;
}

export const getStaffStamina = (staff: Pick<StaffState, "maxStamina" | "condition">): StaffStamina => ({
  current: Math.max(0, Math.min(staff.maxStamina, staff.maxStamina - staff.condition.fatigue)),
  max: staff.maxStamina,
});

export const createInitialStaffCondition = (): StaffCondition => ({
  mood: 50,
  fatigue: 0,
  confidence: 50,
  relationship: 10,
  focus: 3,
});
