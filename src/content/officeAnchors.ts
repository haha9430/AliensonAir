import type { OfficeStaffActivity } from "@/domain/models/OfficeStaff";
import type { OfficeZoneId } from "./officeZones";

export type OfficeAnchorFacing = "left" | "right" | "front" | "back";
export type OfficeAnchorKind = "work" | "waiting" | "waypoint";

export interface OfficeAnchorDefinition {
  id: string;
  zoneId: OfficeZoneId;
  activity: OfficeStaffActivity;
  kind: OfficeAnchorKind;
  x: number;
  y: number;
  facing: OfficeAnchorFacing;
  priority: number;
}

export const OFFICE_ANCHOR_DEFINITIONS = [
  { id: "planning_work_01", zoneId: "zone_planning", activity: "planning", kind: "work", x: 225, y: 490, facing: "back", priority: 100 },
  { id: "planning_work_02", zoneId: "zone_planning", activity: "planning", kind: "work", x: 330, y: 520, facing: "left", priority: 90 },
  { id: "planning_wait_01", zoneId: "zone_planning", activity: "idle", kind: "waiting", x: 365, y: 565, facing: "right", priority: 45 },

  { id: "meeting_seat_01", zoneId: "zone_meeting", activity: "meeting", kind: "work", x: 475, y: 270, facing: "right", priority: 100 },
  { id: "meeting_seat_02", zoneId: "zone_meeting", activity: "meeting", kind: "work", x: 625, y: 270, facing: "left", priority: 90 },
  { id: "meeting_seat_03", zoneId: "zone_meeting", activity: "meeting", kind: "work", x: 550, y: 340, facing: "back", priority: 80 },
  { id: "meeting_host_01", zoneId: "zone_meeting", activity: "meeting", kind: "work", x: 550, y: 175, facing: "front", priority: 70 },
  { id: "meeting_wait_01", zoneId: "zone_meeting", activity: "idle", kind: "waiting", x: 410, y: 345, facing: "right", priority: 40 },

  { id: "shooting_stage_01", zoneId: "zone_shooting", activity: "shooting", kind: "work", x: 930, y: 255, facing: "front", priority: 100 },
  { id: "shooting_wait_01", zoneId: "zone_shooting", activity: "shooting", kind: "waiting", x: 785, y: 345, facing: "right", priority: 80 },
  { id: "shooting_wait_02", zoneId: "zone_shooting", activity: "shooting", kind: "waiting", x: 1080, y: 345, facing: "left", priority: 70 },
  { id: "shooting_equipment_01", zoneId: "zone_shooting", activity: "shooting", kind: "work", x: 800, y: 235, facing: "right", priority: 60 },

  { id: "owner_manage_01", zoneId: "zone_owner", activity: "managing", kind: "work", x: 620, y: 535, facing: "back", priority: 80 },
  { id: "owner_wait_01", zoneId: "zone_owner", activity: "idle", kind: "waiting", x: 500, y: 565, facing: "right", priority: 35 },

  { id: "management_work_01", zoneId: "zone_management", activity: "managing", kind: "work", x: 955, y: 500, facing: "back", priority: 100 },
  { id: "management_work_02", zoneId: "zone_management", activity: "managing", kind: "work", x: 1060, y: 530, facing: "left", priority: 90 },
  { id: "management_wait_01", zoneId: "zone_management", activity: "idle", kind: "waiting", x: 820, y: 565, facing: "right", priority: 40 },

  { id: "idle_aisle_01", zoneId: "zone_owner", activity: "idle", kind: "waypoint", x: 455, y: 410, facing: "front", priority: 100 },
  { id: "idle_aisle_02", zoneId: "zone_owner", activity: "idle", kind: "waypoint", x: 770, y: 410, facing: "front", priority: 90 },
  { id: "idle_entrance_01", zoneId: "zone_owner", activity: "idle", kind: "waypoint", x: 640, y: 650, facing: "front", priority: 80 },

  { id: "rest_temporary_01", zoneId: "zone_planning", activity: "resting", kind: "waiting", x: 285, y: 350, facing: "front", priority: 100 },
  { id: "rest_temporary_02", zoneId: "zone_management", activity: "resting", kind: "waiting", x: 1120, y: 455, facing: "left", priority: 90 },
] as const satisfies readonly OfficeAnchorDefinition[];

export const OFFICE_ACTIVITY_ZONE_ORDER: Record<OfficeStaffActivity, readonly OfficeZoneId[]> = {
  idle: ["zone_owner", "zone_planning", "zone_meeting", "zone_management"],
  planning: ["zone_planning"],
  meeting: ["zone_meeting"],
  shooting: ["zone_shooting"],
  managing: ["zone_management", "zone_owner"],
  resting: ["zone_planning", "zone_management"],
  away: [],
};

export const OFFICE_STAFF_DEFAULT_VISIBLE_LIMIT = 3;
export const OFFICE_STAFF_FUTURE_VISIBLE_LIMIT = 5;
