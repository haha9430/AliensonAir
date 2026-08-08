export interface PerformancePlan {
  id: string;
  type: "internet_video";
  theme: string;
  performerIds: string[];
  actIds: string[];
  seed: number;
  expectedRange: { min: number; max: number };
  trendEffectIds: string[];
}

export interface PerformanceResult {
  performanceId: string;
  seed: number;
  expectedRange: { min: number; max: number };
  laughter: number;
  quality: number;
  stability: number;
  buzz: number;
  fanConversion: number;
  revenue: number;
  fansGained: number;
  reputationGained: number;
  companyExperienceGained: number;
  staffExperienceGained: number;
  fatigueChange: number;
  moodChange: number;
  causes: string[];
  settlementApplied: boolean;
}
