import { beforeEach, describe, expect, it } from "vitest";
import { OFFICE_ZONE_DEFINITIONS, getOfficeZoneTarget } from "@/content/officeZones";
import { createInitialGameState } from "@/domain/models/GameState";
import { useGameStore } from "@/store/gameStore";

describe("Office Hub 공간 구역", () => {
  beforeEach(() => useGameStore.setState(createInitialGameState()));

  it("다섯 공간 ID를 최종 시스템 또는 회사 현황 명령에 매핑한다", () => {
    expect(OFFICE_ZONE_DEFINITIONS.map(({ id, target }) => [id, target])).toEqual([
      ["zone_planning", "planning"],
      ["zone_meeting", "staff"],
      ["zone_shooting", "filming"],
      ["zone_owner", "company-summary"],
      ["zone_management", "actions"],
    ]);
  });

  it("잠긴 구역도 하단 메뉴와 같은 잠금 안내를 사용한다", () => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().completePrologue();
    useGameStore.getState().openHubSystem("planning");
    expect(useGameStore.getState().hub.openPanel).toBeNull();
    expect(useGameStore.getState().hub.notice).toContain("개인 미팅");
  });

  it("회의 공간은 실제 외계인 시스템 패널을 연다", () => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().completePrologue();
    expect(getOfficeZoneTarget("zone_meeting")).toBe("staff");
    useGameStore.getState().openHubSystem("staff");
    expect(useGameStore.getState().hub.selectedSystem).toBe("staff");
    expect(useGameStore.getState().hub.openPanel).toBe("scouting");
  });

  it("내 책상은 시스템 메뉴 선택 없이 회사 현황 패널을 연다", () => {
    useGameStore.getState().openHubPanel("company-summary");
    expect(useGameStore.getState().hub.selectedSystem).toBeNull();
    expect(useGameStore.getState().hub.openPanel).toBe("company-summary");
  });
});
