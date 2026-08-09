import type { StaffActionDefinition } from "@/schemas/staffActionSchema";
import type { StaffDefinition } from "@/schemas/staffSchema";
import type { GameState } from "../models/GameState";
import type { OfficeStaffActivity } from "../models/OfficeStaff";
import type { RestBlockedReason, RestExecution, RestPreview } from "../models/Rest";
import { getStaffStamina } from "../models/Staff";
import type { TraitDefinition } from "../models/Trait";
import { applyRestTraitModifiers, getTraitsByIds } from "./traitSystem";

export interface RestDependencies {
  actionDefinition?: StaffActionDefinition;
  staffDefinitions: readonly StaffDefinition[];
  traitDefinitions: readonly TraitDefinition[];
  activity?: OfficeStaffActivity;
}

export const REST_BLOCKED_REASON_LABELS: Record<RestBlockedReason, string> = {
  invalid_action_content: "휴식 설정을 불러올 수 없습니다.",
  invalid_staff: "유효하지 않은 외계인입니다.",
  not_hired: "고용된 외계인만 휴식할 수 있습니다.",
  away: "부재 중인 외계인은 현재 휴식할 수 없습니다.",
  full_stamina: "체력이 이미 최대입니다.",
  insufficient_company_energy: "회사 에너지가 부족합니다.",
};

const emptyPreview = (staffId: string, reason: RestBlockedReason): RestPreview => ({
  canRest: false,
  staffId,
  energyCost: 0,
  currentStamina: 0,
  maxStamina: 0,
  baseRecovery: 0,
  modifiedRecovery: 0,
  actualRecovery: 0,
  staminaAfter: 0,
  modifiers: [],
  blockedReason: reason,
});

export function getRestPreview(
  state: GameState,
  staffId: string,
  dependencies: RestDependencies,
): RestPreview {
  const action = dependencies.actionDefinition;
  if (!action || action.id !== "rest" || action.companyEnergyCost <= 0 || action.baseStaminaRecovery <= 0) {
    return emptyPreview(staffId, "invalid_action_content");
  }
  const definition = dependencies.staffDefinitions.find((item) => item.id === staffId);
  if (!definition) return { ...emptyPreview(staffId, "invalid_staff"), energyCost: action.companyEnergyCost };
  const staff = state.staffById[staffId];
  if (!state.staffRosterIds.includes(staffId) || !staff) {
    return { ...emptyPreview(staffId, "not_hired"), energyCost: action.companyEnergyCost };
  }
  const stamina = getStaffStamina(staff);
  const traits = getTraitsByIds(definition.traitIds, dependencies.traitDefinitions);
  const adjusted = applyRestTraitModifiers(action.baseStaminaRecovery, traits);
  const modifiedRecovery = Math.max(0, Math.round(adjusted.value));
  const actualRecovery = Math.min(modifiedRecovery, stamina.max - stamina.current);
  const base = {
    staffId,
    energyCost: action.companyEnergyCost,
    currentStamina: stamina.current,
    maxStamina: stamina.max,
    baseRecovery: action.baseStaminaRecovery,
    modifiedRecovery,
    actualRecovery,
    staminaAfter: stamina.current + actualRecovery,
    modifiers: adjusted.modifiers,
  };
  if (dependencies.activity === "away") return { ...base, canRest: false, blockedReason: "away" };
  if (stamina.current >= stamina.max || actualRecovery <= 0) return { ...base, canRest: false, blockedReason: "full_stamina" };
  if (state.company.energy.current < action.companyEnergyCost) {
    return { ...base, canRest: false, blockedReason: "insufficient_company_energy" };
  }
  return { ...base, canRest: true };
}

export function performStaffRest(
  state: GameState,
  staffId: string,
  dependencies: RestDependencies,
): RestExecution {
  const preview = getRestPreview(state, staffId, dependencies);
  if (!preview.canRest) {
    return {
      result: { success: false, staffId, reason: preview.blockedReason ?? "invalid_action_content" },
      nextState: state,
    };
  }
  const staff = state.staffById[staffId];
  if (!staff || preview.actualRecovery <= 0) {
    return { result: { success: false, staffId, reason: "full_stamina" }, nextState: state };
  }
  const nextFatigue = Math.max(0, staff.maxStamina - preview.staminaAfter);
  const nextState: GameState = {
    ...state,
    company: {
      ...state.company,
      energy: {
        ...state.company.energy,
        current: Math.max(0, state.company.energy.current - preview.energyCost),
      },
    },
    staffById: {
      ...state.staffById,
      [staffId]: {
        ...staff,
        condition: { ...staff.condition, fatigue: nextFatigue },
      },
    },
    selectedStaffId: staffId,
  };
  return {
    result: {
      success: true,
      staffId,
      energySpent: preview.energyCost,
      staminaRecovered: preview.actualRecovery,
      staminaBefore: preview.currentStamina,
      staminaAfter: preview.staminaAfter,
      remainingCompanyEnergy: nextState.company.energy.current,
      modifiers: preview.modifiers,
    },
    nextState,
  };
}
