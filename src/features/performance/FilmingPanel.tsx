import { comedyActDefinitions, staffDefinitions } from "@/content";
import { useGameStore } from "@/store/gameStore";

export function FilmingPanel() {
  const plan = useGameStore((state) => state.performancePlan);
  const result = useGameStore((state) => state.performanceResult);
  const filmedStaffIdsToday = useGameStore((state) => state.filmedStaffIdsToday);
  const start = useGameStore((state) => state.startPerformance);
  const staff = staffDefinitions.find((item) => item.id === plan?.performerIds[0]);
  const act = comedyActDefinitions.find((item) => item.id === plan?.actIds[0]);
  const alreadyFilmed = Boolean(staff && filmedStaffIdsToday.includes(staff.id));
  const filmingUnavailable = !plan || alreadyFilmed || result?.settlementApplied === true;

  return (
    <section className="flow-panel filming-panel" data-testid="filming-panel">
      <div className="filming-layout">
        <article className="filming-ready-card">
          <span>첫 인터넷 영상</span>
          <h2>{plan?.theme ?? "편성된 공연 없음"}</h2>
          <dl><div><dt>출연</dt><dd>{staff?.name ?? "--"}</dd></div><div><dt>코너</dt><dd>{act?.name ?? "--"}</dd></div><div><dt>예상 반응</dt><dd>{plan ? `${plan.expectedRange.min}~${plan.expectedRange.max}` : "예측 불가"}</dd></div></dl>
          <button className="primary-button" type="button" disabled={filmingUnavailable} onClick={start}>{alreadyFilmed ? "오늘 촬영 완료" : "인터넷 영상 촬영 시작"}</button>
        </article>
        <article className="locked-filming-card" aria-label="잠긴 촬영 방식"><span>잠김</span><h2>라이브 방송</h2><p>팬 수와 공연 시설 조건을 달성하면 해금됩니다.</p></article>
        <article className="locked-filming-card" aria-label="잠긴 촬영 방식"><span>잠김</span><h2>공중파 방송</h2><p>회사 레벨과 방송 제휴 조건을 달성하면 해금됩니다.</p></article>
      </div>
    </section>
  );
}
