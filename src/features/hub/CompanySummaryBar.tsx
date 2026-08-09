import { tutorialDefinition } from "@/content";
import { useGameStore } from "@/store/gameStore";

const number = new Intl.NumberFormat("ko-KR");

export function CompanySummaryBar({ mode = "bar" }: { mode?: "bar" | "panel" }) {
  const company = useGameStore((state) => state.company);
  const plan = useGameStore((state) => state.performancePlan);
  const step = useGameStore((state) => state.tutorialStep);
  const activeView = useGameStore((state) => state.activeView);
  const current = tutorialDefinition.steps[step - 1];
  const experienceTarget = Math.max(100, company.level * 100);
  const experiencePercent = Math.min(100, company.experience / experienceTarget * 100);
  const tutorialComplete = step === 10 && activeView === "office";

  return (
    <section className={`company-summary-bar company-summary-bar--${mode}`} aria-label="회사 전체 현황" data-testid={mode === "panel" ? "company-summary-panel" : undefined}>
      <div><span>회사 레벨</span><strong>Lv. {company.level}</strong><small>{company.experience} / {experienceTarget} EXP</small><i><b style={{ width: `${experiencePercent}%` }} /></i></div>
      <div><span>팬</span><strong>{number.format(company.fans)}명</strong></div>
      <div><span>평판</span><strong>{company.reputation}</strong></div>
      <div><span>예상 반응</span><strong>{plan ? `${plan.expectedRange.min}~${plan.expectedRange.max}` : "--"}</strong></div>
      <div><span>예상 수익</span><strong>예측 불가</strong></div>
      <div className="company-summary-bar__goal"><span>다음 주요 목표</span><strong>{tutorialComplete ? "해금된 시스템 자유 이용" : current?.title ?? "자유 운영"}</strong><small>{tutorialComplete ? "튜토리얼 완료" : `${Math.min(step, 10)} / 10`}</small></div>
    </section>
  );
}
