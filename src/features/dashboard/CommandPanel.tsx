import { trendDefinitions, tutorialDefinition } from "@/content";
import { useGameStore } from "@/store/gameStore";
import { selectCurrentTrendId } from "@/store/selectors";

export function CommandPanel() {
  const trendId = useGameStore(selectCurrentTrendId);
  const trend = trendDefinitions.find((item) => item.id === trendId);
  const step = useGameStore((state) => state.tutorialStep);
  const saveStatus = useGameStore((state) => state.saveStatus);
  const currentStep = tutorialDefinition.steps[step - 1];

  return (
    <aside className="command-panel" aria-label="현재 안내">
      <p className="panel-kicker">CURRENT BRIEF</p>
      <h2>{currentStep.title}</h2>
      <p>{currentStep.description}</p>
      <div className="trend-card">
        <span>시즌 트렌드</span>
        <strong>{trend?.name ?? "확인 중"}</strong>
        <small>직원의 역할을 정하지 않고 공연 결과에 보정으로 적용됩니다.</small>
      </div>
      <div className={`save-indicator save-indicator--${saveStatus}`}>{saveStatus === "saving" ? "자동 저장 중" : saveStatus === "error" ? "저장 실패 · 현재 세션 유지" : saveStatus === "saved" ? "자동 저장 완료" : "진행 대기"}</div>
    </aside>
  );
}
