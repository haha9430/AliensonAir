import type { ScoutUnlockCondition } from "./ScoutUnlock";

export type ScoutContractType = "initial" | "standard";
export type ContractCostStatus = "provisional" | "final";

export interface ScoutContractDefinition {
  id: string;
  characterId: string;
  contractCost: number;
  costStatus: ContractCostStatus;
  contractType: ScoutContractType;
  condition?: ScoutUnlockCondition;
}

export type RecruitmentBlockReason =
  | "locked"
  | "already_hired"
  | "insufficient_funds"
  | "capacity_full"
  | "tutorial_restricted"
  | "invalid_character"
  | "invalid_contract";

export interface RecruitmentCheck {
  canRecruit: boolean;
  characterId: string;
  contractType: ScoutContractType;
  cost: number;
  reasons: RecruitmentBlockReason[];
}

export type RecruitmentResult =
  | {
      success: true;
      characterId: string;
      paidCost: number;
      remainingFunds: number;
    }
  | {
      success: false;
      characterId: string;
      reason: RecruitmentBlockReason;
      reasons: RecruitmentBlockReason[];
    };

