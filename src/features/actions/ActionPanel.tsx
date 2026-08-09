import { FacilityGoalPanel } from "@/features/facilities/FacilityGoalPanel";
import { RestActionPanel } from "./RestActionPanel";

export function ActionPanel() {
  return (
    <div className="action-system-panel">
      <RestActionPanel />
      <div className="action-system-divider" role="separator" />
      <FacilityGoalPanel />
    </div>
  );
}
