import { useGameStore } from "@/store/gameStore";

const number = new Intl.NumberFormat("ko-KR");

export function CompanySummaryBar({ mode = "bar" }: { mode?: "bar" | "panel" }) {
  const company = useGameStore((state) => state.company);
  const plan = useGameStore((state) => state.performancePlan);
  const result = useGameStore((state) => state.performanceResult);
  const completedPerformanceCount = useGameStore((state) => state.completedPerformanceCount);
  const experienceTarget = Math.max(100, company.level * 100);
  const experiencePercent = Math.min(100, company.experience / experienceTarget * 100);
  return (
    <section className={`company-summary-bar company-summary-bar--${mode}`} aria-label="회사 전체 현황" data-testid={mode === "panel" ? "company-summary-panel" : undefined}>
      <div><span>회사 레벨</span><strong>Lv. {company.level}</strong><small>{company.experience} / {experienceTarget} EXP</small><i><b style={{ width: `${experiencePercent}%` }} /></i></div>
      <div><span>팬</span><strong>{number.format(company.fans)}명</strong></div>
      <div><span>평판</span><strong>{company.reputation}</strong></div>
      <div><span>예상 반응</span><strong>{plan ? `${plan.expectedRange.min}~${plan.expectedRange.max}` : "편성 후 계산"}</strong></div>
      <div><span>예상 수익</span><strong>{result ? `${number.format(result.revenue)} G` : "편성 후 계산"}</strong></div>
      <div className="company-summary-bar__goal"><span>회사 진행</span><strong>{completedPerformanceCount > 0 ? "일반 스카우트 이용 가능" : "첫 영상 업로드 준비"}</strong><small>업로드 {completedPerformanceCount}회</small></div>
    </section>
  );
}
