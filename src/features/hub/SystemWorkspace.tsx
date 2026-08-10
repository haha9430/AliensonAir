import { useEffect, useRef } from "react";
import { ActionPanel } from "@/features/actions/ActionPanel";
import { MeetingPanel } from "@/features/meetings/MeetingPanel";
import { FilmingPanel } from "@/features/performance/FilmingPanel";
import { PerformanceOverlay } from "@/features/performance/PerformanceOverlay";
import { GeneralScoutingPanel } from "@/features/scouting/GeneralScoutingPanel";
import { SchedulingPanel } from "@/features/scheduling/SchedulingPanel";
import { SettlementPanel } from "@/features/settlement/SettlementPanel";
import { StaffDetailScreen } from "@/features/staff/StaffDetailScreen";
import { TrendPanel } from "@/features/trends/TrendPanel";
import { ShopPanel } from "@/features/shop/ShopPanel";
import type { HubPanel, HubSystem } from "@/domain/models/GameState";
import { useGameStore } from "@/store/gameStore";
import { CompanySummaryPanel } from "./CompanySummaryPanel";
import { SettingsPanel } from "@/features/settings/SettingsPanel";

const PANELS: Record<Exclude<HubPanel, null>, { title: string; content: React.ReactNode }> = {
  "staff-detail": { title: "외계인 · 직원 상세", content: <StaffDetailScreen /> },
  "personal-meeting": { title: "외계인 · 개인 미팅", content: <MeetingPanel /> },
  trend: { title: "기획 · 시즌 트렌드", content: <TrendPanel /> },
  "performance-planning": { title: "기획 · 공연 편성", content: <SchedulingPanel /> },
  filming: { title: "촬영 · 인터넷 영상", content: <FilmingPanel /> },
  settlement: { title: "촬영 · 결과 정산", content: <SettlementPanel /> },
  "general-scouting": { title: "외계인 · 일반 스카우트", content: <GeneralScoutingPanel /> },
  facility: { title: "행동 · 휴식과 시설", content: <ActionPanel /> },
  "company-summary": { title: "내 책상 · 회사 현황", content: <CompanySummaryPanel /> },
  settings: { title: "저장 및 시스템", content: <SettingsPanel /> },
  shop: { title: "상점 · 잠금 콘텐츠", content: <ShopPanel /> },
};

const SYSTEM_TABS: Partial<Record<HubSystem, { panel: Exclude<HubPanel, null>; label: string }[]>> = {
  planning: [{ panel: "performance-planning", label: "공연 편성" }, { panel: "trend", label: "시즌 트렌드" }],
  filming: [{ panel: "filming", label: "촬영" }, { panel: "settlement", label: "결과" }],
  staff: [{ panel: "staff-detail", label: "직원 상세" }, { panel: "personal-meeting", label: "개인 미팅" }, { panel: "general-scouting", label: "스카우트" }],
};

export function SystemWorkspace() {
  const activeView = useGameStore((state) => state.activeView);
  const panel = useGameStore((state) => state.hub.openPanel);
  const system = useGameStore((state) => state.hub.selectedSystem);
  const result = useGameStore((state) => state.performanceResult);
  const closePanel = useGameStore((state) => state.closeHubPanel);
  const openPanel = useGameStore((state) => state.openHubPanel);
  const workspaceRef = useRef<HTMLDivElement>(null);
  useEffect(() => { workspaceRef.current?.scrollTo({ top: 0 }); }, [panel]);

  if (activeView === "performance") return <PerformanceOverlay />;
  if (!panel) return null;
  const selected = PANELS[panel];
  const tabs = system ? SYSTEM_TABS[system] ?? [] : [];

  return (
    <div className="tutorial-workspace" ref={workspaceRef} data-testid="system-panel">
      <section className="system-panel" aria-label={selected.title}>
        <header className="workspace-header">
          <div><span>SYSTEM</span><strong>{selected.title}</strong></div>
          <button type="button" className="system-panel__close" aria-label="시스템 패널 닫기" onClick={closePanel}>×</button>
        </header>
        {tabs.length > 0 && <nav className="workspace-tabs" aria-label="시스템 하위 메뉴">{tabs.map((tab) => <button type="button" key={tab.panel} className={panel === tab.panel ? "is-selected" : ""} disabled={tab.panel === "settlement" && !result} onClick={() => openPanel(tab.panel)}>{tab.label}</button>)}</nav>}
        <div className="system-panel__content">{selected.content}</div>
      </section>
    </div>
  );
}
