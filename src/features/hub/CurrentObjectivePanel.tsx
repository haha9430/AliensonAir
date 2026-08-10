import { trendDefinitions } from "@/content";
import { isGeneralScoutingUnlocked } from "@/domain/services/founderBootstrap";
import { useGameStore } from "@/store/gameStore";
import { selectCalendar } from "@/store/selectors";

export function CurrentObjectivePanel() {
  const completedPerformanceCount = useGameStore((state) => state.completedPerformanceCount);
  const trendId = useGameStore((state) => state.currentTrendId);
  const plan = useGameStore((state) => state.performancePlan);
  const calendar = useGameStore(selectCalendar);
  const collapsed = useGameStore((state) => state.hub.objectiveCollapsed);
  const openPanel = useGameStore((state) => state.hub.openPanel);
  const toggle = useGameStore((state) => state.toggleObjectivePanel);
  const trend = trendDefinitions.find((item) => item.id === trendId);
  const scoutingOpen = isGeneralScoutingUnlocked({ completedPerformanceCount });

  return (
    <aside className={`current-objective-panel ${collapsed ? "is-collapsed" : ""} ${openPanel ? "is-panel-open" : ""}`} aria-label="오늘 할 일과 공연 진행">
      <button className="objective-toggle" type="button" onClick={toggle} aria-expanded={!collapsed}>{collapsed ? "오늘 할 일 보기" : "오늘 할 일 접기"}</button>
      <header className="objective-heading">
        <h2>DAY {calendar.day} 자유 운영</h2>
      </header>
      <div className="objective-content">
        <section className="performance-brief">
          <span>현재 준비 중인 영상</span>
          <strong>{plan?.theme ?? "아직 편성된 영상이 없습니다"}</strong>
          <dl><div><dt>준비 상태</dt><dd>{plan ? "촬영 가능" : "기획 필요"}</dd></div><div><dt>업로드</dt><dd>{completedPerformanceCount}회</dd></div></dl>
        </section>
        <section className="objective-trend"><span>시즌 트렌드</span><strong>{trend?.name ?? "확인 중"}</strong><small>{trend?.effectDescriptions[0] ?? "효과를 분석하고 있습니다."}</small></section>
        <section className="objective-trend"><span>일반 스카우트</span><strong>{scoutingOpen ? "이용 가능" : "첫 업로드 정산 후 해금"}</strong><small>프롤로그나 화면 방문 여부와 무관한 회사 진행 조건입니다.</small></section>
      </div>
    </aside>
  );
}
