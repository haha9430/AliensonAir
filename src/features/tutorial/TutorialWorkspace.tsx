import { useEffect, useRef } from "react";
import { FacilityGoalPanel } from "@/features/facilities/FacilityGoalPanel";
import { MeetingPanel } from "@/features/meetings/MeetingPanel";
import { FilmingPanel } from "@/features/performance/FilmingPanel";
import { PerformanceOverlay } from "@/features/performance/PerformanceOverlay";
import { GeneralScoutingPanel } from "@/features/scouting/GeneralScoutingPanel";
import { ScoutingPanel } from "@/features/scouting/ScoutingPanel";
import { SchedulingPanel } from "@/features/scheduling/SchedulingPanel";
import { SettlementPanel } from "@/features/settlement/SettlementPanel";
import { StaffDetailScreen } from "@/features/staff/StaffDetailScreen";
import { TrendPanel } from "@/features/trends/TrendPanel";
import { CompanySummaryPanel } from "@/features/hub/CompanySummaryPanel";
import { ShopPanel } from "@/features/shop/ShopPanel";
import type { HubPanel } from "@/domain/models/GameState";
import { useGameStore } from "@/store/gameStore";

const PANELS: Record<Exclude<HubPanel, null>, { title: string; content: React.ReactNode }> = {
  scouting: { title: "직원 · 첫 스카우트", content: <ScoutingPanel /> },
  "staff-detail": { title: "정보 · 직원 상세", content: <StaffDetailScreen /> },
  "personal-meeting": { title: "직원 · 개인 미팅", content: <MeetingPanel /> },
  trend: { title: "기획 · 시즌 트렌드", content: <TrendPanel /> },
  "performance-planning": { title: "기획 · 공연 편성", content: <SchedulingPanel /> },
  filming: { title: "촬영 · 인터넷 영상", content: <FilmingPanel /> },
  settlement: { title: "촬영 · 결과 정산", content: <SettlementPanel /> },
  "general-scouting": { title: "직원 · 일반 스카우트", content: <GeneralScoutingPanel /> },
  facility: { title: "행동 · 시설 목표", content: <FacilityGoalPanel /> },
  "company-summary": { title: "내 책상 · 회사 현황", content: <CompanySummaryPanel /> },
  shop: { title: "상점 · 준비 중", content: <ShopPanel /> },
};

export function TutorialWorkspace() {
  const activeView = useGameStore((state) => state.activeView);
  const panel = useGameStore((state) => state.hub.openPanel);
  const closePanel = useGameStore((state) => state.closeHubPanel);
  const workspaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => { workspaceRef.current?.scrollTo({ top: 0 }); }, [panel]);

  if (activeView === "performance") return <PerformanceOverlay />;
  if (!panel) return null;
  const selected = PANELS[panel];

  return (
    <div
      className="tutorial-workspace"
      ref={workspaceRef}
      data-testid="system-panel"
      onMouseDown={(event) => event.stopPropagation()}
      onMouseUp={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
      onTouchEnd={(event) => event.stopPropagation()}
    >
      <section className="system-panel" role="dialog" aria-modal="false" aria-label={selected.title}>
        <header className="system-panel__header">
          <div><span>SYSTEM PANEL</span><strong>{selected.title}</strong></div>
          <button type="button" className="system-panel__close" aria-label="패널 닫기" onClick={closePanel}>×</button>
        </header>
        <div className="system-panel__content">{selected.content}</div>
      </section>
    </div>
  );
}
