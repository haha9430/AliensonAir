import { useGameStore } from "@/store/gameStore";

const number = new Intl.NumberFormat("ko-KR");

export function SettlementPanel() {
  const result = useGameStore((state) => state.performanceResult);
  const apply = useGameStore((state) => state.applyPerformanceSettlement);
  if (!result) return null;
  const overall = Math.round((result.laughter + result.quality + result.stability + result.buzz) / 4);
  return (
    <section className="flow-panel settlement-screen" data-testid="settlement-panel">
      <header className="settlement-heading"><div><p className="panel-kicker">TUTORIAL 08 · SETTLEMENT</p><h1>첫 영상 업로드 완료!</h1></div><div className="overall-score"><span>종합 성과</span><strong>{overall}</strong><small>예상 {result.expectedRange.min}~{result.expectedRange.max}</small></div></header>
      <div className="metric-grid"><div><span>웃음</span><strong>{result.laughter}</strong></div><div><span>완성도</span><strong>{result.quality}</strong></div><div><span>안정성</span><strong>{result.stability}</strong></div><div><span>화제성</span><strong>{result.buzz}</strong></div><div><span>팬 전환</span><strong>{result.fanConversion}</strong></div></div>
      <div className="settlement-layout"><article><h2>정산 내역</h2><dl className="reward-list"><div><dt>수익</dt><dd>+{number.format(result.revenue)} G</dd></div><div><dt>팬</dt><dd>+{number.format(result.fansGained)}</dd></div><div><dt>평판</dt><dd>+{result.reputationGained}</dd></div><div><dt>회사 경험치</dt><dd>+{result.companyExperienceGained}</dd></div><div><dt>직원 경험치</dt><dd>+{result.staffExperienceGained}</dd></div><div><dt>피로 / 기분</dt><dd>+{result.fatigueChange} / {result.moodChange >= 0 ? "+" : ""}{result.moodChange}</dd></div></dl></article><article><h2>주요 원인</h2><ol className="cause-list">{result.causes.map((cause) => <li key={cause}>{cause}</li>)}</ol></article></div>
      {result.modifiers.length ? <section className="modifier-breakdown" aria-label="발동한 캐릭터 특성"><h2>발동한 특성</h2><ul>{result.modifiers.map((modifier, index) => <li key={`${modifier.sourceId}-${modifier.target}-${index}`}><strong>{modifier.label}</strong><span>{modifier.before} → {modifier.after}</span></li>)}</ul></section> : null}
      <button className="primary-button" type="button" disabled={result.settlementApplied} onClick={apply}>{result.settlementApplied ? "정산 반영 완료" : "정산 반영"}</button>
    </section>
  );
}
