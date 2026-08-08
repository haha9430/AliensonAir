export const STAT_KEYS = ["physicalComedy", "seriousness", "intelligence"] as const;

export type StatKey = (typeof STAT_KEYS)[number];

export interface StaffStats {
  physicalComedy: number;
  seriousness: number;
  intelligence: number;
}

export const STAT_LABELS: Record<StatKey, string> = {
  physicalComedy: "몸개그",
  seriousness: "진지함",
  intelligence: "똑똑함",
};
