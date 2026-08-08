import type { StaffStats, StatKey } from "../models/StaffStats";

export const getGrowthCost = (value: number) => (value <= 30 ? 1 : value <= 60 ? 2 : 3);

export const applyStatGrowth = (
  baseStats: StaffStats,
  stat: StatKey,
  amount: number,
): StaffStats => ({
  ...baseStats,
  [stat]: Math.min(100, baseStats[stat] + amount),
});
