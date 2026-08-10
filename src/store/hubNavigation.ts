import type { HubPanel, HubSystem } from "@/domain/models/GameState";

export const HUB_SYSTEM_LABELS: Record<HubSystem, string> = {
  planning: "기획",
  filming: "촬영",
  staff: "외계인",
  actions: "행동",
  shop: "상점",
};

export const HUB_SYSTEMS: readonly HubSystem[] = ["planning", "filming", "staff", "actions", "shop"];

export function getHubSystemAccess(system: HubSystem) {
  if (system === "shop") {
    return { unlocked: false, reason: "상점은 품목·가격·구매 규칙이 확정되는 정식 확장 콘텐츠입니다.", status: "locked" as const };
  }
  return { unlocked: true, reason: null, status: "available" as const };
}

export function getDefaultPanelForSystem(system: HubSystem): HubPanel {
  switch (system) {
    case "planning": return "performance-planning";
    case "filming": return "filming";
    case "staff": return "staff-detail";
    case "actions": return "facility";
    case "shop": return "shop";
  }
}

export function getSystemForPanel(panel: HubPanel): HubSystem | null {
  if (!panel) return null;
  if (panel === "trend" || panel === "performance-planning") return "planning";
  if (panel === "filming" || panel === "settlement") return "filming";
  if (panel === "staff-detail" || panel === "personal-meeting" || panel === "general-scouting") return "staff";
  if (panel === "facility") return "actions";
  if (panel === "shop") return "shop";
  return null;
}
