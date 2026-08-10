import { comedyActDefinitions, staffDefinitions, traitDefinitions, trendDefinitions } from "@/content";
import { calculateExpectedRange } from "@/domain/services/performanceSimulator";
import { getTraitsByIds } from "@/domain/services/traitSystem";
import { calculateEffectiveStats } from "@/domain/systems/trendSystem";
import { useGameStore } from "@/store/gameStore";
import { getCharacterImagePath } from "@/content/runtimeAssets";

export function SchedulingPanel() {
  const draft = useGameStore((state) => state.performanceDraft);
  const selectedStaffId = useGameStore((state) => state.selectedStaffId);
  const rosterIds = useGameStore((state) => state.staffRosterIds);
  const filmedStaffIdsToday = useGameStore((state) => state.filmedStaffIdsToday);
  const staffById = useGameStore((state) => state.staffById);
  const trendId = useGameStore((state) => state.currentTrendId);
  const selectStaff = useGameStore((state) => state.selectScheduleStaff);
  const selectAct = useGameStore((state) => state.selectScheduleAct);
  const confirm = useGameStore((state) => state.confirmSchedule);
  const staffId = draft.performerId ?? selectedStaffId;
  const staff = staffId ? staffById[staffId] : undefined;
  const definition = staffDefinitions.find((item) => item.id === staffId);
  const roster = rosterIds.flatMap((id) => {
    const item = staffDefinitions.find((candidate) => candidate.id === id);
    return item ? [item] : [];
  });
  const trend = trendDefinitions.find((item) => item.id === trendId);
  const act = comedyActDefinitions.find((item) => item.id === draft.actId);
  const traits = definition ? getTraitsByIds(definition.traitIds, traitDefinitions) : [];
  const effective = staff && trend && act ? calculateEffectiveStats(staff.baseStats, staff.condition, trend, traits, { contentTags: act.tags, performerCount: 1 }) : null;
  const preview = effective && act && trend ? calculateExpectedRange(effective.effective, act, trend) : null;
  const selectedStaffFilmed = Boolean(draft.performerId && filmedStaffIdsToday.includes(draft.performerId));
  if (!staffId || !staff || !definition || !trend) return null;

  return (
    <section className="flow-panel schedule-screen" data-testid="scheduling-panel">
      <div className="schedule-grid">
        <article><h2>출연 직원</h2><div className="schedule-staff-list">{roster.map((candidate) => {
          const filmed = filmedStaffIdsToday.includes(candidate.id);
          return <button type="button" aria-label={filmed ? `${candidate.name}: 오늘 촬영 완료` : `출연 선택: ${candidate.name}`} className={`schedule-staff ${draft.performerId === candidate.id ? "is-selected" : ""} ${filmed ? "is-complete" : ""}`} key={candidate.id} disabled={filmed} onClick={() => selectStaff(candidate.id)}><img className="character-portrait character-portrait--tiny" src={getCharacterImagePath(candidate.id)} alt="" /><div><strong>{candidate.name}</strong><small>{candidate.species}</small></div><em>{filmed ? "촬영 완료" : draft.performerId === candidate.id ? "선택됨" : "선택"}</em></button>;
        })}</div><h2>공연 유형</h2><div className="type-card"><strong>인터넷 영상 · 자동 촬영</strong><span>촬영 전 기획안과 출연자가 필요합니다.</span></div></article>
        <article className="act-selector"><h2>코너 선택</h2>{comedyActDefinitions.map((item, index) => <button type="button" className={draft.actId === item.id ? "is-selected" : ""} key={item.id} onClick={() => selectAct(item.id)}><span>0{index + 1}</span><div><strong>{item.name}</strong><small>{item.description}</small></div><em>{item.durationSeconds}초</em></button>)}</article>
        <aside className="schedule-summary"><h2>편성 요약</h2><dl><div><dt>출연</dt><dd>{draft.performerId ? definition.name : "미선택"}</dd></div><div><dt>코너</dt><dd>{act?.name ?? "미선택"}</dd></div><div><dt>예상 성과</dt><dd>{preview ? `${preview.min} ~ ${preview.max}` : "계산 대기"}</dd></div></dl>{effective?.modifiers.length ? <div className="trait-preview" aria-label="예상 특성 효과"><span>적용 특성</span>{effective.modifiers.map((modifier) => <small key={`${modifier.sourceId}-${modifier.target}`}>{modifier.label}: {modifier.before} → {modifier.after}</small>)}</div> : null}<div className="trend-card"><span>적용 트렌드</span><strong>{trend.name}</strong><small>{trend.effectDescriptions[0]}</small></div><button className="primary-button" type="button" disabled={!draft.performerId || !draft.actId || selectedStaffFilmed} onClick={confirm}>{selectedStaffFilmed ? "오늘 촬영 완료" : "편성 저장"}</button></aside>
      </div>
    </section>
  );
}
