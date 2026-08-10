import { useState } from "react";
import { StatDisplay } from "@/components/common/StatDisplay";
import { staffDefinitions } from "@/content";
import { getStaffStamina } from "@/domain/models/Staff";
import { STAT_KEYS, STAT_LABELS, type StatKey } from "@/domain/models/StaffStats";
import { MEETING_ACTIVITIES, type MeetingActivityId } from "@/domain/systems/meetingSystem";
import { useGameStore } from "@/store/gameStore";
import { getCharacterImagePath } from "@/content/runtimeAssets";

export function MeetingPanel() {
  const staffId = useGameStore((state) => state.selectedStaffId);
  const staff = useGameStore((state) => staffId ? state.staffById[staffId] : undefined);
  const result = useGameStore((state) => state.meeting.result);
  const runMeeting = useGameStore((state) => state.runMeeting);
  const confirmResult = useGameStore((state) => state.confirmMeetingResult);
  const [activity, setActivity] = useState<MeetingActivityId | null>(null);
  const [stat, setStat] = useState<StatKey | null>(null);
  const definition = staffDefinitions.find((item) => item.id === staffId);
  if (!staff || !definition) return null;
  const stamina = getStaffStamina(staff);

  if (result) return (
    <section className="flow-panel meeting-result" data-testid="meeting-result">
      <p className="panel-kicker">MEETING COMPLETE</p><h1>{definition.name}과 한 걸음 가까워졌습니다</h1>
      <div className="result-summary"><strong>{STAT_LABELS[result.growthStat]} +{result.statGain}</strong><span>기분 {result.moodChange >= 0 ? "+" : ""}{result.moodChange}</span><span>자신감 +{result.confidenceChange}</span><span>관계 +{result.relationshipChange}</span><span>집중도 -{result.focusCost}</span></div>
      {result.modifiers.length ? <ul className="modifier-list" aria-label="미팅 특성 적용 내역">{result.modifiers.map((modifier) => <li key={`${modifier.sourceId}-${modifier.target}`}>{modifier.label}: {modifier.before} → {modifier.after}</li>)}</ul> : null}
      <p>기본 능력치의 성장만 영구 반영되며 기분·자신감·관계는 별도의 컨디션으로 관리됩니다.</p>
      <button className="primary-button" type="button" onClick={confirmResult}>결과 확인</button>
    </section>
  );

  return (
    <section className="flow-panel meeting-panel" data-testid="meeting-panel">
      <header className="flow-header"><div><p className="panel-kicker">ONE-ON-ONE</p><h1>{definition.name}과 개인 미팅</h1></div><div className="focus-chip">집중도 <strong>{staff.condition.focus}</strong></div></header>
      <div className="meeting-layout"><div className="meeting-person"><img className="character-portrait character-portrait--meeting" src={getCharacterImagePath(definition.id)} alt={`${definition.name} 공식 캐릭터 이미지`} /><h2>{definition.name}</h2><small>{definition.species}</small><StatDisplay base={staff.baseStats} /><p className="meeting-stamina">체력 {stamina.current} / {stamina.max}</p><dl className="meeting-condition"><div><dt>기분</dt><dd>{staff.condition.mood}</dd></div><div><dt>피로</dt><dd>{staff.condition.fatigue}</dd></div><div><dt>자신감</dt><dd>{staff.condition.confidence}</dd></div></dl><p>“대표님은 어떤 웃음을 만들고 싶나요?”</p></div><div className="meeting-controls"><h3>1. 활동 선택</h3><div className="choice-list">{Object.values(MEETING_ACTIVITIES).map((item) => <button type="button" className={activity === item.id ? "is-selected" : ""} key={item.id} onClick={() => setActivity(item.id)}><strong>{item.name}</strong><span>{item.description}</span><small>집중도 비용 {item.focusCost}</small></button>)}</div><h3>2. 성장 방향 선택</h3><div className="stat-choices">{STAT_KEYS.map((key) => <button type="button" className={stat === key ? "is-selected" : ""} key={key} onClick={() => setStat(key)}>{STAT_LABELS[key]} +2</button>)}</div><div className="meeting-preview" aria-live="polite"><span>예상 효과</span><strong>{stat ? `${STAT_LABELS[stat]} 성장 · 기분 또는 자신감 변화` : "활동과 성장 방향을 선택하세요"}</strong></div><button className="primary-button" type="button" disabled={!activity || !stat} onClick={() => activity && stat && runMeeting(activity, stat)}>미팅 진행</button></div></div>
    </section>
  );
}
