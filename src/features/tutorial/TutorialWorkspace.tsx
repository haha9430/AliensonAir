import { FacilityGoalPanel } from "@/features/facilities/FacilityGoalPanel";
import { MeetingPanel } from "@/features/meetings/MeetingPanel";
import { PerformanceOverlay } from "@/features/performance/PerformanceOverlay";
import { GeneralScoutingPanel } from "@/features/scouting/GeneralScoutingPanel";
import { ScoutingPanel } from "@/features/scouting/ScoutingPanel";
import { SchedulingPanel } from "@/features/scheduling/SchedulingPanel";
import { SettlementPanel } from "@/features/settlement/SettlementPanel";
import { StaffDetailScreen } from "@/features/staff/StaffDetailScreen";
import { ProloguePanel } from "@/features/story/ProloguePanel";
import { TrendPanel } from "@/features/trends/TrendPanel";
import { useGameStore } from "@/store/gameStore";

export function TutorialWorkspace() {
  const view = useGameStore((state) => state.activeView);
  const workspaceRef = useRef<HTMLDivElement>(null);
  useEffect(() => { workspaceRef.current?.scrollTo({ top: 0 }); }, [view]);
  if (view === "office") return null;
  if (view === "performance") return <PerformanceOverlay />;
  const panels = {
    prologue: <ProloguePanel />, scouting: <ScoutingPanel />, staff: <StaffDetailScreen />,
    meeting: <MeetingPanel />, trends: <TrendPanel />, scheduling: <SchedulingPanel />,
    settlement: <SettlementPanel />, general_scouting: <GeneralScoutingPanel />, facilities: <FacilityGoalPanel />,
  } as const;
  return <div className="tutorial-workspace" ref={workspaceRef}>{panels[view as keyof typeof panels] ?? null}</div>;
}
import { useEffect, useRef } from "react";
