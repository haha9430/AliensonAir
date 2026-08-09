import type { GameState } from "../models/GameState";
import type {
  RecruitmentBlockReason,
  RecruitmentCheck,
  RecruitmentResult,
  ScoutContractDefinition,
  ScoutContractType,
} from "../models/Recruitment";
import { createInitialStaffCondition } from "../models/Staff";
import type { ScoutUnlockDefinition } from "../models/ScoutUnlock";
import type { StaffDefinition } from "../../schemas/staffSchema";
import { createScoutUnlockContext, evaluateScoutUnlock } from "./scoutingService";

export const RECRUITMENT_REASON_LABELS: Record<RecruitmentBlockReason, string> = {
  locked: "아직 해금 조건을 충족하지 못했습니다.",
  already_hired: "이미 회사에 합류한 외계인입니다.",
  insufficient_funds: "계약에 필요한 회사 자금이 부족합니다.",
  capacity_full: "현재 회사의 직원 수용 한도가 가득 찼습니다.",
  tutorial_restricted: "현재 튜토리얼 단계에서는 이 계약을 진행할 수 없습니다.",
  invalid_character: "캐릭터 콘텐츠를 확인할 수 없습니다.",
  invalid_contract: "계약 콘텐츠를 확인할 수 없습니다.",
};

export interface RecruitmentDependencies {
  staffDefinitions: readonly StaffDefinition[];
  unlockDefinitions: readonly ScoutUnlockDefinition[];
  contractDefinitions: readonly ScoutContractDefinition[];
  capacity?: number | null;
}

export interface RecruitmentExecution {
  result: RecruitmentResult;
  nextState: GameState;
}

export const getScoutContract = (
  contracts: readonly ScoutContractDefinition[],
  characterId: string,
  contractType: ScoutContractType,
) => contracts.find((contract) => contract.characterId === characterId && contract.contractType === contractType);

export function checkRecruitment(
  state: GameState,
  characterId: string,
  contractType: ScoutContractType,
  dependencies: RecruitmentDependencies,
): RecruitmentCheck {
  const definition = dependencies.staffDefinitions.find((item) => item.id === characterId);
  if (!definition) {
    return { canRecruit: false, characterId, contractType, cost: 0, reasons: ["invalid_character"] };
  }

  const contract = getScoutContract(dependencies.contractDefinitions, characterId, contractType);
  if (!contract || contract.characterId !== definition.id || !Number.isInteger(contract.contractCost) || contract.contractCost < 0) {
    return { canRecruit: false, characterId, contractType, cost: 0, reasons: ["invalid_contract"] };
  }

  const reasons: RecruitmentBlockReason[] = [];
  if (state.staffRosterIds.includes(characterId) || state.staffById[characterId]) reasons.push("already_hired");

  const context = createScoutUnlockContext(state);
  const unlock = dependencies.unlockDefinitions.find((item) => item.characterId === characterId);
  const characterUnlocked = unlock ? evaluateScoutUnlock(unlock.condition, context).unlocked : false;
  const contractUnlocked = contract.condition ? evaluateScoutUnlock(contract.condition, context).unlocked : true;
  if (!characterUnlocked || !contractUnlocked) reasons.push("locked");

  const initialAllowed = contractType === "initial"
    && state.tutorialStep === 2
    && state.staffRosterIds.length === 0
    && state.staffCandidateIds.includes(characterId);
  const standardAllowed = contractType === "standard"
    && state.tutorialStep >= 9
    && state.unlocks.generalScouting;
  if (!initialAllowed && !standardAllowed) reasons.push("tutorial_restricted");

  if (dependencies.capacity != null && state.staffRosterIds.length >= dependencies.capacity) reasons.push("capacity_full");
  if (state.company.money < contract.contractCost) reasons.push("insufficient_funds");

  return {
    canRecruit: reasons.length === 0,
    characterId,
    contractType,
    cost: contract.contractCost,
    reasons,
  };
}

export function recruitCharacter(
  state: GameState,
  characterId: string,
  contractType: ScoutContractType,
  dependencies: RecruitmentDependencies,
): RecruitmentExecution {
  const check = checkRecruitment(state, characterId, contractType, dependencies);
  if (!check.canRecruit) {
    return {
      result: {
        success: false,
        characterId,
        reason: check.reasons[0] ?? "invalid_contract",
        reasons: check.reasons.length > 0 ? check.reasons : ["invalid_contract"],
      },
      nextState: state,
    };
  }

  const definition = dependencies.staffDefinitions.find((item) => item.id === characterId);
  if (!definition) {
    return {
      result: { success: false, characterId, reason: "invalid_character", reasons: ["invalid_character"] },
      nextState: state,
    };
  }

  const completesGeneralScoutTutorial = contractType === "standard"
    && characterId === "character_02"
    && state.tutorialStep === 9;
  const nextState: GameState = {
    ...state,
    company: { ...state.company, money: state.company.money - check.cost },
    staffRosterIds: [...state.staffRosterIds, characterId],
    staffById: {
      ...state.staffById,
      [characterId]: {
        id: characterId,
        baseStats: { ...definition.initialStats },
        maxStamina: definition.maxStamina,
        condition: createInitialStaffCondition(),
        experience: 0,
      },
    },
    selectedStaffId: characterId,
    tutorialStep: contractType === "initial" ? 3 : completesGeneralScoutTutorial ? 10 : state.tutorialStep,
    activeView: "office",
    hub: contractType === "initial"
      ? { ...state.hub, selectedSystem: null, openPanel: null, notice: null }
      : { ...state.hub, selectedSystem: "staff", openPanel: "general-scouting", notice: null },
    unlocks: {
      ...state.unlocks,
      staff: contractType === "initial" ? true : state.unlocks.staff,
      facilities: completesGeneralScoutTutorial ? true : state.unlocks.facilities,
    },
  };

  return {
    result: {
      success: true,
      characterId,
      paidCost: check.cost,
      remainingFunds: nextState.company.money,
    },
    nextState,
  };
}

