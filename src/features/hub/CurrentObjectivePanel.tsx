import { trendDefinitions, tutorialDefinition } from "@/content";
import { useGameStore } from "@/store/gameStore";

const HINTS: Record<number, string> = {
  1: "프롤로그 컷신을 진행하세요.",
  2: "외계인 메뉴에서 첫 직원을 스카우트하세요.",
  3: "외계인 메뉴에서 선택한 직원의 정보를 확인하세요.",
  4: "외계인 메뉴에서 개인 미팅을 진행하세요.",
  5: "기획 메뉴에서 첫 시즌 트렌드를 확인하세요.",
  6: "기획 메뉴에서 첫 인터넷 영상을 편성하세요.",
  7: "촬영 메뉴에서 인터넷 영상 촬영을 시작하세요.",
  8: "촬영 메뉴에서 결과를 확인하고 정산하세요.",
  9: "외계인 메뉴에서 꽃 식물형과 첫 일반 계약을 완료하세요.",
  10: "행동 메뉴에서 첫 시설 업그레이드 목표를 확인하세요.",
};

const PREPARATION: Record<number, string> = {
  2: "팀 구성",
  3: "직원 파악",
  4: "관계 형성",
  5: "트렌드 분석",
  6: "편성 중",
  7: "촬영 대기",
  8: "정산 대기",
  9: "신규 외계인 섭외",
  10: "다음 목표",
};

export function CurrentObjectivePanel() {
  const step = useGameStore((state) => state.tutorialStep);
  const activeView = useGameStore((state) => state.activeView);
  const trendId = useGameStore((state) => state.currentTrendId);
  const plan = useGameStore((state) => state.performancePlan);
  const collapsed = useGameStore((state) => state.hub.objectiveCollapsed);
  const openPanel = useGameStore((state) => state.hub.openPanel);
  const toggle = useGameStore((state) => state.toggleObjectivePanel);
  const current = tutorialDefinition.steps[step - 1];
  const tutorialComplete = step === 10 && activeView === "office";
  const trend = trendDefinitions.find((item) => item.id === trendId);
  const progress = tutorialComplete ? 100 : Math.min(99, Math.max(0, (step - 1) * 11));

  return (
    <aside className={`current-objective-panel ${collapsed ? "is-collapsed" : ""} ${openPanel ? "is-panel-open" : ""}`} aria-label="현재 목표와 공연 진행">
      <button className="objective-toggle" type="button" onClick={toggle} aria-expanded={!collapsed}>
        {collapsed ? "목표 보기" : "목표 접기"}
      </button>
      <div className="objective-content">
        <p className="panel-kicker">CURRENT OBJECTIVE</p>
        <h2>{tutorialComplete ? "자유 운영 시작" : current?.title ?? "외코클 운영"}</h2>
        <p className="objective-copy">{tutorialComplete ? "해금된 시스템을 자유롭게 이용하세요." : HINTS[step] ?? "다음 목표를 확인하세요."}</p>

        <section className="performance-brief">
          <span>현재 준비 중인 공연</span>
          <strong>{plan?.theme ?? "외계인의 지구 첫 출근!"}</strong>
          <dl>
            <div><dt>준비 단계</dt><dd>{tutorialComplete ? "자유 운영" : PREPARATION[step] ?? "목표 확인"}</dd></div>
            <div><dt>진행도</dt><dd>{progress}%</dd></div>
          </dl>
          <div className="objective-progress" aria-label={`튜토리얼 진행도 ${progress}%`}><i style={{ width: `${progress}%` }} /></div>
        </section>

        <section className="objective-trend">
          <span>시즌 트렌드</span>
          <strong>{trend?.name ?? "확인 중"}</strong>
          <small>{trend?.effectDescriptions[0] ?? "효과를 분석하고 있습니다."}</small>
        </section>
      </div>
    </aside>
  );
}
