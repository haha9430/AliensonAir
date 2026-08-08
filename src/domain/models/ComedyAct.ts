import type { StaffStats } from "./StaffStats";

export interface ComedyAct {
  id: string;
  name: string;
  description: string;
  tags: string[];
  performerCount: { min: number; max: number };
  durationSeconds: number;
  baseCost: number;
  statWeights: StaffStats;
  baseQuality: number;
  baseRisk: number;
}
