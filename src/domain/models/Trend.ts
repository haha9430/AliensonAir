import type { StaffStats, StatKey } from "./StaffStats";

export interface TrendRule {
  id: string;
  name: string;
  theme: string;
  durationSeasons: number;
  statWeights: StaffStats;
  actTagWeights: Record<string, number>;
  conditionalBonus: {
    stat: StatKey;
    threshold: number;
    bonus: number;
    description: string;
  };
  repeatFatigue: number;
  risk: number;
  primaryAudience: string;
  alternativeStrategy: string;
  effectDescriptions: string[];
}
