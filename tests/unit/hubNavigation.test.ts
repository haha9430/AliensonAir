import { describe, expect, it } from "vitest";
import { createInitialGameState } from "@/domain/models/GameState";
import { HUB_SYSTEM_LABELS, HUB_SYSTEMS, getDefaultPanelForSystem, getHubSystemAccess } from "@/store/hubNavigation";

describe("최종 Office Hub 메뉴", () => {
  it("확정된 다섯 메뉴와 표시 이름을 순서대로 제공한다", () => {
    expect(HUB_SYSTEMS).toEqual(["planning", "filming", "staff", "actions", "shop"]);
    expect(HUB_SYSTEMS.map((id) => HUB_SYSTEM_LABELS[id])).toEqual(["기획", "촬영", "외계인", "행동", "상점"]);
  });

  it("튜토리얼 2~4단계는 외계인 메뉴에서 서로 다른 기본 패널을 연다", () => {
    const unlocks = createInitialGameState().unlocks;
    expect(getDefaultPanelForSystem({ tutorialStep: 2, unlocks }, "staff")).toBe("scouting");
    expect(getDefaultPanelForSystem({ tutorialStep: 3, unlocks }, "staff")).toBe("staff-detail");
    expect(getDefaultPanelForSystem({ tutorialStep: 4, unlocks }, "staff")).toBe("personal-meeting");
  });

  it("상점은 구매 기능 없이 준비 중 패널로 진입한다", () => {
    const state = createInitialGameState();
    expect(getHubSystemAccess(state, "shop")).toMatchObject({ unlocked: true, status: "coming-soon" });
    expect(getDefaultPanelForSystem(state, "shop")).toBe("shop");
  });
});
