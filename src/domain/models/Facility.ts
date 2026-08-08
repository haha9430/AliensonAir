export interface FacilityGoal {
  id: string;
  facilityId: string;
  title: string;
  description: string;
  requiredMoney: number;
  unlockConditions: string[];
  completed: boolean;
}
