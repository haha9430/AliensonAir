import type { GameState } from "./GameState";
import type { ModifierBreakdown } from "./Trait";

export type RestBlockedReason =
  | "invalid_staff"
  | "not_hired"
  | "away"
  | "full_stamina"
  | "insufficient_company_energy"
  | "invalid_action_content";

export interface RestPreview {
  canRest: boolean;
  staffId: string;
  energyCost: number;
  currentStamina: number;
  maxStamina: number;
  baseRecovery: number;
  modifiedRecovery: number;
  actualRecovery: number;
  staminaAfter: number;
  modifiers: ModifierBreakdown[];
  blockedReason?: RestBlockedReason;
}

export type RestResult =
  | {
      success: true;
      staffId: string;
      energySpent: number;
      staminaRecovered: number;
      staminaBefore: number;
      staminaAfter: number;
      remainingCompanyEnergy: number;
      modifiers: ModifierBreakdown[];
    }
  | {
      success: false;
      staffId: string;
      reason: RestBlockedReason;
    };

export interface RestExecution {
  result: RestResult;
  nextState: GameState;
}
