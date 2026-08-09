export const STAT_KEYS = ["popularity", "humor", "charisma"] as const;

export type StatKey = (typeof STAT_KEYS)[number];

export interface StaffStats {
  popularity: number;
  humor: number;
  charisma: number;
}

export const STAT_LABELS: Record<StatKey, string> = {
  popularity: "인기",
  humor: "유머",
  charisma: "카리스마",
};
