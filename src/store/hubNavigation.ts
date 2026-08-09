import type { FeatureUnlocks, HubPanel, HubSystem } from "@/domain/models/GameState";

export interface HubNavigationSnapshot {
  tutorialStep: number;
  unlocks: FeatureUnlocks;
}

export const HUB_SYSTEM_LABELS: Record<HubSystem, string> = {
  planning: "기획",
  filming: "촬영",
  staff: "외계인",
  actions: "행동",
  shop: "상점",
};

export const HUB_SYSTEMS: readonly HubSystem[] = ["planning", "filming", "staff", "actions", "shop"];

export const TUTORIAL_TARGET_SYSTEM: Partial<Record<number, HubSystem>> = {
  2: "staff",
  3: "staff",
  4: "staff",
  5: "planning",
  6: "planning",
  7: "filming",
  8: "filming",
  9: "staff",
  10: "actions",
};

export function getHubSystemAccess(state: HubNavigationSnapshot, system: HubSystem) {
  if (system === "shop") return { unlocked: true, reason: null, status: "coming-soon" as const };
  const { unlocks } = state;
  const unlocked = {
    planning: unlocks.trends || unlocks.scheduling,
    filming: unlocks.performance || unlocks.settlement,
    staff: unlocks.scouting || unlocks.staff || unlocks.meetings || unlocks.generalScouting,
    actions: unlocks.facilities,
  }[system];

  if (unlocked) return { unlocked: true, reason: null, status: "available" as const };

  const reasons: Record<HubSystem, string> = {
    planning: "직원과 첫 개인 미팅을 마치면 기획 메뉴가 열립니다.",
    filming: "첫 인터넷 영상 편성을 확정하면 촬영 메뉴가 열립니다.",
    staff: "사무실 안내를 마치면 첫 직원 스카우트를 시작할 수 있습니다.",
    actions: "첫 영상 정산과 일반 스카우트 해금 확인 후 시설 메뉴가 열립니다.",
    shop: "상점은 준비 중입니다.",
  };
  return { unlocked: false, reason: reasons[system], status: "locked" as const };
}

export function getDefaultPanelForSystem(state: HubNavigationSnapshot, system: HubSystem): HubPanel {
  switch (system) {
    case "planning":
      return state.tutorialStep === 5 ? "trend" : "performance-planning";
    case "filming":
      return state.tutorialStep === 8 ? "settlement" : "filming";
    case "staff":
      if (state.tutorialStep === 2) return "scouting";
      if (state.tutorialStep === 3) return "staff-detail";
      if (state.tutorialStep === 4) return "personal-meeting";
      if (state.tutorialStep >= 9 && state.unlocks.generalScouting) return "general-scouting";
      return "staff-detail";
    case "actions":
      return "facility";
    case "shop":
      return "shop";
  }
}

export function getSystemForPanel(panel: HubPanel): HubSystem | null {
  if (!panel) return null;
  if (panel === "trend" || panel === "performance-planning") return "planning";
  if (panel === "filming" || panel === "settlement") return "filming";
  if (panel === "scouting" || panel === "personal-meeting" || panel === "general-scouting") return "staff";
  if (panel === "staff-detail") return "staff";
  if (panel === "facility") return "actions";
  if (panel === "shop") return "shop";
  return null;
}
