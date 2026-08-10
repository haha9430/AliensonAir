import { beforeEach, describe, expect, it } from "vitest";
import { createInitialGameState } from "@/domain/models/GameState";
import { useGameStore } from "@/store/gameStore";

describe("자유 운영 게임 store", () => {
  beforeEach(() => {
    useGameStore.setState(createInitialGameState());
    useGameStore.getState().startNewGame();
    useGameStore.getState().skipPrologue();
  });

  it("모든 핵심 메뉴를 첫 행동으로 열 수 있고 탐색만으로 진행 데이터가 변하지 않는다", () => {
    const before = useGameStore.getState();
    const snapshot = { money: before.company.money, day: before.calendar.day, roster: [...before.staffRosterIds] };
    for (const system of ["planning", "filming", "staff", "actions"] as const) {
      useGameStore.getState().openHubSystem(system);
      expect(useGameStore.getState().hub.openPanel).not.toBeNull();
      useGameStore.getState().closeHubPanel();
    }
    const after = useGameStore.getState();
    expect({ money: after.company.money, day: after.calendar.day, roster: after.staffRosterIds }).toEqual(snapshot);
  });

  it("세 창립 멤버를 선택할 수 있으나 첫 출연자는 자동 지정하지 않는다", () => {
    expect(useGameStore.getState().performanceDraft.performerId).toBeNull();
    useGameStore.getState().selectStaff("character_05");
    expect(useGameStore.getState().selectedStaffId).toBe("character_05");
    expect(useGameStore.getState().performanceDraft.performerId).toBeNull();
  });

  it("미팅은 단계 상태 없이 실행하고 결과 확인 후 다시 사용할 수 있다", () => {
    useGameStore.getState().selectStaff("character_04");
    useGameStore.getState().runMeeting("casual_chat", "humor");
    expect(useGameStore.getState().meeting.result?.growthStat).toBe("humor");
    useGameStore.getState().confirmMeetingResult();
    expect(useGameStore.getState().meeting.result).toBeNull();
  });

  it("기획안과 출연자를 선택해야 촬영 상태를 만들 수 있다", () => {
    useGameStore.getState().startPerformance();
    expect(useGameStore.getState().activeView).toBe("office");
    useGameStore.getState().selectScheduleStaff("character_04");
    useGameStore.getState().selectScheduleAct("act_badge_confusion_01");
    useGameStore.getState().confirmSchedule();
    expect(useGameStore.getState().performancePlan?.performerIds).toEqual(["character_04"]);
    useGameStore.getState().startPerformance();
    expect(useGameStore.getState().activeView).toBe("performance");
  });

  it("첫 정산 시설 업그레이드는 조건 충족 시 비용을 한 번만 차감한다", () => {
    useGameStore.setState((state) => ({
      company: { ...state.company, money: 8_000 },
      completedPerformanceCount: 1,
      facilityGoal: { id: "goal_upgrade_filming_room_01", facilityId: "facility_filming_room_01", title: "촬영 공간 업그레이드", description: "장비 보강", requiredMoney: 6_500, unlockConditions: ["첫 정산"], completed: false },
    }));
    expect(useGameStore.getState().upgradeFacilityGoal()).toBe(true);
    expect(useGameStore.getState().company.money).toBe(1_500);
    expect(useGameStore.getState().facilityGoal?.completed).toBe(true);
    expect(useGameStore.getState().upgradeFacilityGoal()).toBe(false);
    expect(useGameStore.getState().company.money).toBe(1_500);
  });
});
