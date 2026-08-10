import type { OfficeAnchorFacing } from "./officeAnchors";
import type { OfficeZoneId } from "./officeZones";

export type ProtagonistActivity = "managing" | "planning" | "shooting";

export interface ProtagonistAnchorDefinition {
  id: string;
  zoneId: OfficeZoneId;
  activity: ProtagonistActivity;
  x: number;
  y: number;
  facing: OfficeAnchorFacing;
}

export const PROTAGONIST_ANCHORS = [
  { id: "producer_owner_default", zoneId: "zone_owner", activity: "managing", x: 835, y: 535, facing: "left" },
  { id: "producer_planning_default", zoneId: "zone_planning", activity: "planning", x: 185, y: 520, facing: "right" },
  { id: "producer_shooting_default", zoneId: "zone_shooting", activity: "shooting", x: 825, y: 270, facing: "right" },
] as const satisfies readonly ProtagonistAnchorDefinition[];

export function getProtagonistAnchor(activity: ProtagonistActivity) {
  return PROTAGONIST_ANCHORS.find((anchor) => anchor.activity === activity) ?? PROTAGONIST_ANCHORS[0];
}
