import type { ComedyAct } from "../models/ComedyAct";
import type { PerformancePlan, PerformanceResult } from "../models/Performance";
import type { StaffCondition } from "../models/Staff";
import type { StaffStats } from "../models/StaffStats";
import type { TrendRule } from "../models/Trend";
import { createSeededRandom } from "../../utils/random";

export interface PerformanceSimulationInput {
  plan: PerformancePlan;
  baseStats: StaffStats;
  effectiveStats: StaffStats;
  condition: StaffCondition;
  act: ComedyAct;
  trend: TrendRule;
}

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export const calculateExpectedRange = (
  effectiveStats: StaffStats,
  act: ComedyAct,
  trend: TrendRule,
) => {
  const weighted =
    effectiveStats.physicalComedy * act.statWeights.physicalComedy +
    effectiveStats.seriousness * act.statWeights.seriousness +
    effectiveStats.intelligence * act.statWeights.intelligence;
  const tagWeight = Math.max(1, ...act.tags.map((tag) => trend.actTagWeights[tag] ?? 1));
  const center = clamp(weighted * tagWeight + act.baseQuality);
  return { min: clamp(center - 8), max: clamp(center + 8) };
};

export const simulatePerformance = ({
  plan,
  effectiveStats,
  condition,
  act,
  trend,
}: PerformanceSimulationInput): PerformanceResult => {
  const random = createSeededRandom(plan.seed);
  const variance = () => (random() - 0.5) * 14;
  const tagWeight = Math.max(1, ...act.tags.map((tag) => trend.actTagWeights[tag] ?? 1));
  const weighted =
    effectiveStats.physicalComedy * act.statWeights.physicalComedy +
    effectiveStats.seriousness * act.statWeights.seriousness +
    effectiveStats.intelligence * act.statWeights.intelligence;
  const quality = clamp(weighted * tagWeight + act.baseQuality + variance());
  const stability = clamp(
    effectiveStats.seriousness * 0.62 + effectiveStats.intelligence * 0.25 + 24 - act.baseRisk - trend.risk + variance(),
  );
  const laughter = clamp(
    effectiveStats.physicalComedy * 0.48 + effectiveStats.intelligence * 0.24 + quality * 0.38 + variance(),
  );
  const buzz = clamp(laughter * 0.45 + quality * 0.35 + tagWeight * 12 + variance());
  const fanConversion = clamp((laughter + quality + stability) / 3 + variance() * 0.35);
  const overall = Math.round((laughter + quality + stability + buzz) / 4);
  const revenue = 320 + overall * 14;
  const fansGained = Math.max(10, Math.round(fanConversion * 2.2));
  const reputationGained = Math.max(1, Math.round((quality + stability) / 24));

  const causes = [
    tagWeight > 1 ? `트렌드와 코너 태그가 맞아 반응이 ${Math.round((tagWeight - 1) * 100)}% 강화됨` : "트렌드 기본 보정 적용",
    stability >= 65 ? "진지함과 준비가 촬영 흐름을 안정시킴" : "첫 촬영이라 안정성에 변동이 있었음",
    condition.confidence >= 55 ? "미팅으로 높아진 자신감이 표현에 도움" : "아직 자신감을 더 키울 여지가 있음",
  ].slice(0, 3);

  return {
    performanceId: plan.id,
    seed: plan.seed,
    expectedRange: plan.expectedRange,
    laughter,
    quality,
    stability,
    buzz,
    fanConversion,
    revenue,
    fansGained,
    reputationGained,
    companyExperienceGained: Math.max(10, Math.round(overall / 2)),
    staffExperienceGained: Math.max(12, Math.round(overall * 0.7)),
    fatigueChange: 14 + trend.repeatFatigue,
    moodChange: overall >= 60 ? 6 : -3,
    causes,
    settlementApplied: false,
  };
};
