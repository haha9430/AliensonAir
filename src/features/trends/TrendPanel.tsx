import { staffDefinitions, trendDefinitions } from "@/content";
import { StatDisplay } from "@/components/common/StatDisplay";
import { calculateEffectiveStats } from "@/domain/systems/trendSystem";
import { useGameStore } from "@/store/gameStore";

export function TrendPanel() {
  const trendId = useGameStore((state) => state.currentTrendId);
  const staffId = useGameStore((state) => state.selectedStaffId);
  const staff = useGameStore((state) => staffId ? state.staffById[staffId] : undefined);
  const confirm = useGameStore((state) => state.confirmTrend);
  const trend = trendDefinitions.find((item) => item.id === trendId);
  const definition = staffDefinitions.find((item) => item.id === staffId);
  if (!trend || !staff || !definition) return null;
  const stats = calculateEffectiveStats(staff.baseStats, staff.condition, trend);
  return (
    <section className="flow-panel trend-screen" data-testid="trend-panel">
      <header className="trend-heading"><p className="panel-kicker">TUTORIAL 05 · SEASON 01</p><h1>{trend.name}</h1><p>{trend.theme}</p><span>{trend.durationSeasons}시즌 지속</span></header>
      <div className="trend-layout"><article><h2>{definition.name}의 능력치</h2><div className="legend"><span>기본</span><em>트렌드 반영 유효값</em></div><StatDisplay base={staff.baseStats} effective={stats.effective} /><p className="fine-print">유효값은 공연 계산에만 사용되며 기본 능력치는 바뀌지 않습니다.</p></article><article><h2>적용 효과</h2><ul className="effect-list">{trend.effectDescriptions.map((effect) => <li key={effect}>{effect}</li>)}</ul><div className="audience-box"><span>주요 관객층</span><p>{trend.primaryAudience}</p></div><div className="alternative-box"><span>대안 전략</span><p>{trend.alternativeStrategy}</p></div></article></div>
      <button className="primary-button" type="button" onClick={confirm}>첫 영상 편성하기</button>
    </section>
  );
}
