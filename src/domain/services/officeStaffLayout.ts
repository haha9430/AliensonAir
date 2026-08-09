import {
  OFFICE_ACTIVITY_ZONE_ORDER,
  OFFICE_ANCHOR_DEFINITIONS,
  OFFICE_STAFF_DEFAULT_VISIBLE_LIMIT,
  type OfficeAnchorDefinition,
} from "@/content/officeAnchors";
import type { OfficeStaffActivity, OfficeStaffPlacement, OfficeStaffPresentation } from "@/domain/models/OfficeStaff";

const byPriorityThenId = (left: OfficeAnchorDefinition, right: OfficeAnchorDefinition) =>
  right.priority - left.priority || left.id.localeCompare(right.id);

function candidatesFor(activity: OfficeStaffActivity): OfficeAnchorDefinition[] {
  const zones = OFFICE_ACTIVITY_ZONE_ORDER[activity];
  const exact = OFFICE_ANCHOR_DEFINITIONS
    .filter((anchor) => anchor.activity === activity && zones.includes(anchor.zoneId))
    .sort(byPriorityThenId);
  const sameZoneWaiting = OFFICE_ANCHOR_DEFINITIONS
    .filter((anchor) => anchor.activity === "idle" && anchor.kind === "waiting" && zones.includes(anchor.zoneId))
    .sort(byPriorityThenId);
  const globalIdle = OFFICE_ANCHOR_DEFINITIONS
    .filter((anchor) => anchor.activity === "idle" && anchor.kind === "waypoint")
    .sort(byPriorityThenId);
  return [...exact, ...sameZoneWaiting, ...globalIdle];
}

export function assignOfficeStaffAnchors(
  staff: readonly OfficeStaffPresentation[],
  visibleLimit = OFFICE_STAFF_DEFAULT_VISIBLE_LIMIT,
): OfficeStaffPlacement[] {
  const occupied = new Set<string>();
  const placements: OfficeStaffPlacement[] = [];

  for (const person of staff.filter((item) => item.activity !== "away").slice(0, visibleLimit)) {
    const anchor = candidatesFor(person.activity).find((candidate) => !occupied.has(candidate.id));
    if (!anchor) continue;
    occupied.add(anchor.id);
    placements.push({
      ...person,
      anchorId: anchor.id,
      zoneId: anchor.zoneId,
      x: anchor.x,
      y: anchor.y,
      facing: anchor.facing,
    });
  }

  return placements;
}

export function getOfficeActivityLabel(activity: OfficeStaffActivity) {
  return {
    idle: "대기 중",
    planning: "기획 중",
    meeting: "미팅 중",
    shooting: "촬영 중",
    managing: "관리 중",
    resting: "휴식 중",
    away: "외출 중",
  }[activity];
}
