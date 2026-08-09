import { useMemo } from "react";

import { useGameStore } from "@/store/gameStore";
import { selectOfficeStaffLayout } from "@/store/selectors";

export function useOfficeStaffLayout() {
  const staffRosterIds = useGameStore((state) => state.staffRosterIds);
  const staffById = useGameStore((state) => state.staffById);
  const selectedStaffId = useGameStore((state) => state.selectedStaffId);
  const activeView = useGameStore((state) => state.activeView);
  const performancePlan = useGameStore((state) => state.performancePlan);
  const performanceDraft = useGameStore((state) => state.performanceDraft);
  const tutorialStep = useGameStore((state) => state.tutorialStep);
  const hub = useGameStore((state) => state.hub);

  return useMemo(
    () =>
      selectOfficeStaffLayout({
        ...useGameStore.getState(),
        staffRosterIds,
        staffById,
        selectedStaffId,
        activeView,
        performancePlan,
        performanceDraft,
        tutorialStep,
        hub,
      }),
    [
      activeView,
      hub,
      performanceDraft,
      performancePlan,
      selectedStaffId,
      staffById,
      staffRosterIds,
      tutorialStep,
    ],
  );
}
