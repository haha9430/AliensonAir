import { beforeEach, describe, expect, it } from "vitest";
import { createInitialGameState } from "@/domain/models/GameState";
import { useGameStore } from "@/store/gameStore";

describe("daily filming completion", () => {
  beforeEach(() => {
    useGameStore.setState(createInitialGameState());
    useGameStore.getState().startNewGame();
    useGameStore.getState().skipPrologue();
  });

  it("advances only after every current roster member has filmed", () => {
    const roster = useGameStore.getState().staffRosterIds;

    expect(useGameStore.getState().advanceDay()).toBe(false);
    expect(useGameStore.getState().calendar.day).toBe(1);

    useGameStore.setState({ filmedStaffIdsToday: roster.slice(0, -1) });
    expect(useGameStore.getState().advanceDay()).toBe(false);

    useGameStore.setState({ filmedStaffIdsToday: [...roster] });
    expect(useGameStore.getState().advanceDay()).toBe(true);
    expect(useGameStore.getState().calendar.day).toBe(2);
    expect(useGameStore.getState().filmedStaffIdsToday).toEqual([]);
  });

  it("prevents a staff member from filming more than once per day", () => {
    useGameStore.getState().selectScheduleStaff("character_05");
    useGameStore.getState().selectScheduleAct("act_badge_confusion_01");
    useGameStore.getState().confirmSchedule();
    useGameStore.getState().startPerformance();
    useGameStore.getState().finishPerformance();

    expect(useGameStore.getState().filmedStaffIdsToday).toEqual(["character_05"]);
    useGameStore.getState().startPerformance();
    expect(useGameStore.getState().activeView).toBe("office");

    useGameStore.setState({ performanceDraft: { performerId: null, actId: "act_badge_confusion_01" } });
    useGameStore.getState().selectScheduleStaff("character_05");
    expect(useGameStore.getState().performanceDraft.performerId).toBeNull();

    useGameStore.getState().selectScheduleStaff("character_04");
    expect(useGameStore.getState().performanceDraft.performerId).toBe("character_04");
  });
});
