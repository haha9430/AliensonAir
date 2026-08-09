import { beforeEach, describe, expect, it } from "vitest";
import { createInitialGameState } from "@/domain/models/GameState";
import { useGameStore } from "@/store/gameStore";

const reachSettlement = () => {
  useGameStore.getState().startNewGame();
  useGameStore.getState().completePrologue();
  useGameStore.getState().hireStaff("character_01");
  useGameStore.getState().confirmStaffInfo();
  useGameStore.getState().runMeeting("casual_chat", "humor");
  useGameStore.getState().confirmMeetingResult();
  useGameStore.getState().confirmTrend();
  useGameStore.getState().selectScheduleStaff("character_01");
  useGameStore.getState().selectScheduleAct("act_badge_confusion_01");
  useGameStore.getState().confirmSchedule();
  expect(useGameStore.getState().performancePlan?.performerIds).toEqual(["character_01"]);
  useGameStore.getState().finishPerformance();
};

describe("첫 튜토리얼 수직 슬라이스", () => {
  beforeEach(() => useGameStore.setState(createInitialGameState()));

  it("정산을 한 번만 적용하고 일반 스카우트와 시설 목표를 해금한다", () => {
    reachSettlement();
    useGameStore.getState().applyPerformanceSettlement();
    const first = useGameStore.getState();
    const resources = { money: first.company.money, fans: first.company.fans, reputation: first.company.reputation };
    expect(first.unlocks.generalScouting).toBe(true);
    expect(first.completedPerformanceCount).toBe(1);
    expect(first.facilityGoal?.facilityId).toBe("facility_filming_room_01");
    useGameStore.getState().applyPerformanceSettlement();
    expect(useGameStore.getState().completedPerformanceCount).toBe(1);
    expect({ money: useGameStore.getState().company.money, fans: useGameStore.getState().company.fans, reputation: useGameStore.getState().company.reputation }).toEqual(resources);
  });

  it("프롤로그부터 실제 일반 계약과 시설 목표까지 다음 단계 잠금을 순서대로 해제한다", () => {
    reachSettlement();
    useGameStore.getState().applyPerformanceSettlement();
    useGameStore.getState().confirmGeneralScoutingUnlock();
    expect(useGameStore.getState().tutorialStep).toBe(9);
    const moneyBefore = useGameStore.getState().company.money;
    const recruitment = useGameStore.getState().recruitStaff("character_02");
    expect(recruitment).toMatchObject({ success: true, paidCost: 5_000 });
    expect(useGameStore.getState().company.money).toBe(moneyBefore - 5_000);
    useGameStore.getState().confirmGeneralScoutingUnlock();
    const state = useGameStore.getState();
    expect(state.tutorialStep).toBe(10);
    expect(state.activeView).toBe("office");
    expect(state.hub.openPanel).toBe("general-scouting");
    expect(state.unlocks.facilities).toBe(true);
    expect(state.staffRosterIds).toContain("character_02");
    useGameStore.getState().openHubSystem("actions");
    expect(useGameStore.getState().hub.openPanel).toBe("facility");
  });
});
