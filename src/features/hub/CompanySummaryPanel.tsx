import { CompanySummaryBar } from "./CompanySummaryBar";
import { useGameStore } from "@/store/gameStore";

export function CompanySummaryPanel() {
  const replayPrologue = useGameStore((state) => state.replayPrologue);
  return (
    <section className="flow-panel company-summary-screen">
      <header className="flow-header">
        <div><p className="panel-kicker">OWNER DESK</p><h1>회사 현황</h1></div>
        <p>회사 레벨, 팬, 평판, 예정 공연과 다음 목표를 확인합니다.</p>
      </header>
      <CompanySummaryBar mode="panel" />
      <button className="primary-button" type="button" onClick={replayPrologue}>16컷 프롤로그 다시 보기</button>
      <p className="panel-todo">회사 에너지와 예상 수익의 세부 계산은 시스템 확정 후 연결할 예정입니다.</p>
    </section>
  );
}
