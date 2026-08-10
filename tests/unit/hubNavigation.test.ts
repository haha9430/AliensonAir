import { describe, expect, it } from "vitest";
import { getDefaultPanelForSystem, getHubSystemAccess, HUB_SYSTEMS } from "@/store/hubNavigation";

describe("Office Hub 자유 내비게이션", () => {
  it("Day 1 핵심 시스템은 단계 잠금 없이 열린다", () => {
    for (const system of ["planning", "filming", "staff", "actions"] as const) {
      expect(getHubSystemAccess(system).unlocked).toBe(true);
    }
  });

  it("메뉴의 기본 패널은 튜토리얼 단계와 무관하게 고정된다", () => {
    expect(getDefaultPanelForSystem("planning")).toBe("performance-planning");
    expect(getDefaultPanelForSystem("filming")).toBe("filming");
    expect(getDefaultPanelForSystem("staff")).toBe("staff-detail");
    expect(getDefaultPanelForSystem("actions")).toBe("facility");
  });

  it("최종 하단 메뉴 5개와 규칙 미확정 상점의 의도적 잠금을 유지한다", () => {
    expect(HUB_SYSTEMS).toEqual(["planning", "filming", "staff", "actions", "shop"]);
    expect(getHubSystemAccess("shop").status).toBe("locked");
    expect(getHubSystemAccess("shop").reason).toContain("규칙");
  });
});
