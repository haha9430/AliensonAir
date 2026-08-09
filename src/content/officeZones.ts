import type { HubSystem } from "@/domain/models/GameState";

export const OFFICE_SCENE_WIDTH = 1280;
export const OFFICE_SCENE_HEIGHT = 720;

export type OfficeZoneId =
  | "zone_planning"
  | "zone_meeting"
  | "zone_shooting"
  | "zone_owner"
  | "zone_management";

export type OfficeZoneTarget = HubSystem | "company-summary";

export type OfficeZoneVisualState =
  | "default"
  | "hover"
  | "selected"
  | "disabled"
  | "alert"
  | "working";

export interface OfficeZoneBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface OfficeZoneDefinition {
  id: OfficeZoneId;
  label: string;
  bounds: OfficeZoneBounds;
  target: OfficeZoneTarget;
  priority: number;
}

export const OFFICE_ZONE_DEFINITIONS = [
  {
    id: "zone_planning",
    label: "기획 데스크",
    target: "planning",
    priority: 20,
    bounds: { x: 100, y: 365, width: 285, height: 260 },
  },
  {
    id: "zone_meeting",
    label: "회의 공간",
    target: "staff",
    priority: 30,
    bounds: { x: 385, y: 120, width: 325, height: 260 },
  },
  {
    id: "zone_shooting",
    label: "촬영 스테이지",
    target: "filming",
    priority: 20,
    bounds: { x: 710, y: 100, width: 430, height: 280 },
  },
  {
    id: "zone_owner",
    label: "내 책상",
    target: "company-summary",
    priority: 40,
    bounds: { x: 400, y: 385, width: 380, height: 280 },
  },
  {
    id: "zone_management",
    label: "관리 데스크",
    target: "actions",
    priority: 20,
    bounds: { x: 800, y: 385, width: 380, height: 270 },
  },
] as const satisfies readonly OfficeZoneDefinition[];

export function getOfficeZone(zoneId: OfficeZoneId): OfficeZoneDefinition {
  const zone = OFFICE_ZONE_DEFINITIONS.find((candidate) => candidate.id === zoneId);
  if (!zone) throw new Error(`알 수 없는 Office Hub 구역입니다: ${zoneId}`);
  return zone;
}

export function getOfficeZoneTarget(zoneId: OfficeZoneId): OfficeZoneTarget {
  return getOfficeZone(zoneId).target;
}
