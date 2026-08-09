import { describe, expect, it } from "vitest";
import { staffActionDefinitions, staffDefinitions, traitDefinitions } from "@/content";
import { createInitialGameState, type GameState } from "@/domain/models/GameState";
import { createInitialStaffCondition } from "@/domain/models/Staff";
import { getRestPreview, performStaffRest } from "@/domain/services/restService";
import { gameEvents } from "@/game/bridge/gameEvents";
import { useGameStore } from "@/store/gameStore";

const dependencies = {
  actionDefinition: staffActionDefinitions[0],
  staffDefinitions,
  traitDefinitions,
} as const;

function createState(staffId = "character_05", fatigue = 30, energy = 10): GameState {
  const definition = staffDefinitions.find((item) => item.id === staffId)!;
  const initial = createInitialGameState();
  return {
    ...initial,
    company: { ...initial.company, energy: { current: energy, max: 10 } },
    staffRosterIds: [staffId],
    selectedStaffId: staffId,
    staffById: {
      [staffId]: {
        id: staffId,
        baseStats: { ...definition.initialStats },
        maxStamina: definition.maxStamina,
        condition: { ...createInitialStaffCondition(), fatigue },
        experience: 0,
      },
    },
  };
}

describe("직원 휴식 계산", () => {
  it("기본 체력 20을 결정론적으로 회복한다", () => {
    const state = createState();
    const first = getRestPreview(state, "character_05", dependencies);
    const second = getRestPreview(state, "character_05", dependencies);
    expect(first).toEqual(second);
    expect(first).toMatchObject({ canRest: true, baseRecovery: 20, modifiedRecovery: 20, actualRecovery: 20 });
  });

  it("최대 체력과 부족한 체력 1에 맞춰 실제 회복량을 제한한다", () => {
    expect(getRestPreview(createState("character_05", 1), "character_05", dependencies)).toMatchObject({ actualRecovery: 1, staminaAfter: 80 });
    expect(getRestPreview(createState("character_05", 0), "character_05", dependencies)).toMatchObject({ canRest: false, blockedReason: "full_stamina", actualRecovery: 0 });
  });

  it("character_02는 휴식 회복량 10% 보너스로 22를 회복한다", () => {
    const preview = getRestPreview(createState("character_02", 30), "character_02", dependencies);
    expect(preview).toMatchObject({ modifiedRecovery: 22, actualRecovery: 22 });
    expect(preview.modifiers).toMatchObject([{ sourceId: "trait_photosynthesis_recovery", target: "rest.staminaRecovery", before: 20, after: 22 }]);
  });

  it("유효하지 않은 콘텐츠는 안전하게 실패한다", () => {
    expect(getRestPreview(createState(), "character_05", { ...dependencies, actionDefinition: undefined })).toMatchObject({ canRest: false, blockedReason: "invalid_action_content" });
  });
});

describe("직원 휴식 판정과 원자적 실행", () => {
  it("에너지가 정확히 5이면 성공하고 에너지와 fatigue를 한 번 갱신한다", () => {
    const state = createState("character_05", 30, 5);
    const execution = performStaffRest(state, "character_05", dependencies);
    expect(execution.result).toMatchObject({ success: true, energySpent: 5, staminaRecovered: 20, remainingCompanyEnergy: 0 });
    expect(execution.nextState.company.energy.current).toBe(0);
    expect(execution.nextState.staffById.character_05.condition.fatigue).toBe(10);
    expect(state.company.energy.current).toBe(5);
    expect(state.staffById.character_05.condition.fatigue).toBe(30);
  });

  it("에너지 부족, 미고용, away와 잘못된 ID는 상태를 변경하지 않는다", () => {
    const state = createState("character_05", 30, 4);
    const inputs = [state, { ...state, staffRosterIds: [] }, state, state];
    const cases = [
      performStaffRest(inputs[0], "character_05", dependencies),
      performStaffRest(inputs[1], "character_05", dependencies),
      performStaffRest(inputs[2], "character_05", { ...dependencies, activity: "away" as const }),
      performStaffRest(inputs[3], "unknown", dependencies),
    ];
    expect(cases.map((item) => item.result)).toMatchObject([
      { success: false, reason: "insufficient_company_energy" },
      { success: false, reason: "not_hired" },
      { success: false, reason: "away" },
      { success: false, reason: "invalid_staff" },
    ]);
    cases.forEach((item, index) => expect(item.nextState).toBe(inputs[index]));
  });

  it("실제 회복량이 0이면 에너지를 차감하지 않고 음수가 생기지 않는다", () => {
    const state = createState("character_05", 0, 5);
    const execution = performStaffRest(state, "character_05", dependencies);
    expect(execution.result).toMatchObject({ success: false, reason: "full_stamina" });
    expect(execution.nextState).toBe(state);
    expect(execution.nextState.company.energy.current).toBe(5);
    expect(execution.nextState.staffById.character_05.condition.fatigue).toBe(0);
  });

  it("연속 실행은 매번 현재 상태를 다시 판정하고 에너지 이하로 차감하지 않는다", () => {
    const first = performStaffRest(createState("character_05", 50, 5), "character_05", dependencies);
    const second = performStaffRest(first.nextState, "character_05", dependencies);
    expect(first.result.success).toBe(true);
    expect(second.result).toMatchObject({ success: false, reason: "insufficient_company_energy" });
    expect(second.nextState.company.energy.current).toBe(0);
    expect(second.nextState.staffById.character_05.condition.fatigue).toBe(30);
  });

  it("Zustand 성공 갱신과 Phaser 휴식 이벤트가 같은 실제 회복량을 공유한다", () => {
    useGameStore.setState({ ...createState("character_05", 30, 5), hydrated: true });
    let payload: { staffId: string; staminaRecovered: number } | null = null;
    const handler = (event: { staffId: string; staminaRecovered: number }) => { payload = event; };
    gameEvents.on("office-staff:rest", handler);
    const first = useGameStore.getState().restStaff("character_05");
    const second = useGameStore.getState().restStaff("character_05");
    gameEvents.off("office-staff:rest", handler);

    expect(first).toMatchObject({ success: true, staminaRecovered: 20 });
    expect(second).toMatchObject({ success: false, reason: "insufficient_company_energy" });
    expect(payload).toEqual({ staffId: "character_05", staminaRecovered: 20 });
    expect(useGameStore.getState().company.energy.current).toBe(0);
    expect(useGameStore.getState().staffById.character_05.condition.fatigue).toBe(10);
  });
});
