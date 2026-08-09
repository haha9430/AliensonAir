import { comedyActDefinitions, staffDefinitions, traitDefinitions, trendDefinitions } from "@/content";
import { calculateExpectedRange } from "@/domain/services/performanceSimulator";
import { calculateEffectiveStats } from "@/domain/systems/trendSystem";
import { useGameStore } from "@/store/gameStore";
import { getTraitsByIds } from "@/domain/services/traitSystem";

export function SchedulingPanel() {
  const draft = useGameStore((state) => state.performanceDraft);
  const staffId = useGameStore((state) => state.selectedStaffId);
  const staff = useGameStore((state) => staffId ? state.staffById[staffId] : undefined);
  const trendId = useGameStore((state) => state.currentTrendId);
  const selectStaff = useGameStore((state) => state.selectScheduleStaff);
  const selectAct = useGameStore((state) => state.selectScheduleAct);
  const confirm = useGameStore((state) => state.confirmSchedule);
  const definition = staffDefinitions.find((item) => item.id === staffId);
  const trend = trendDefinitions.find((item) => item.id === trendId);
  const act = comedyActDefinitions.find((item) => item.id === draft.actId);
  const traits = definition ? getTraitsByIds(definition.traitIds, traitDefinitions) : [];
  const effective = staff && trend && act
    ? calculateEffectiveStats(staff.baseStats, staff.condition, trend, traits, { contentTags: act.tags, performerCount: 1 })
    : null;
  const preview = effective && act && trend ? calculateExpectedRange(effective.effective, act, trend) : null;
  if (!staffId || !staff || !definition || !trend) return null;
  return (
    <section className="flow-panel schedule-screen" data-testid="scheduling-panel">
      <header className="flow-header"><div><p className="panel-kicker">TUTORIAL 06 · INTERNET VIDEO</p><h1>외계인의 지구 첫 출근!</h1></div><p>한 명으로 진행 가능한 코너를 클릭해 편성합니다. 드래그는 필요하지 않습니다.</p></header>
      <div className="schedule-grid"><article><h2>출연 직원</h2><button type="button" className={`schedule-staff ${draft.performerId === staffId ? "is-selected" : ""}`} onClick={() => selectStaff(staffId)}><span className="staff-avatar staff-avatar--1" /><div><strong>{definition.name}</strong><small>{definition.species}</small></div><em>{draft.performerId === staffId ? "선택됨" : "선택"}</em></button><h2>공연 유형</h2><div className="type-card"><strong>인터넷 영상 · 자동 촬영</strong><span>실시간 선택 이벤트 없음</span></div></article><article className="act-selector"><h2>코너 선택</h2>{comedyActDefinitions.map((item, index) => <button type="button" className={draft.actId === item.id ? "is-selected" : ""} key={item.id} onClick={() => selectAct(item.id)}><span>0{index + 1}</span><div><strong>{item.name}</strong><small>{item.description}</small></div><em>{item.durationSeconds}초</em></button>)}</article><aside className="schedule-summary"><h2>편성 요약</h2><dl><div><dt>출연</dt><dd>{draft.performerId ? definition.name : "미선택"}</dd></div><div><dt>코너</dt><dd>{act?.name ?? "미선택"}</dd></div><div><dt>예상 성과</dt><dd>{preview ? `${preview.min} ~ ${preview.max}` : "계산 대기"}</dd></div></dl>{effective?.modifiers.length ? <div className="trait-preview" aria-label="예상 특성 효과"><span>적용 특성</span>{effective.modifiers.map((modifier) => <small key={`${modifier.sourceId}-${modifier.target}`}>{modifier.label}: {modifier.before} → {modifier.after}</small>)}</div> : null}<div className="trend-card"><span>적용 트렌드</span><strong>{trend.name}</strong><small>{trend.effectDescriptions[0]}</small></div><button className="primary-button" type="button" disabled={!draft.performerId || !draft.actId} onClick={confirm}>편성 확정</button></aside></div>
    </section>
  );
}
