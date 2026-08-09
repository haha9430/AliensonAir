import { scoutUnlockDefinitions, staffDefinitions } from "@/content";
import { createScoutUnlockContext, getGeneralScoutingRoster } from "@/domain/services/scoutingService";
import { useGameStore } from "@/store/gameStore";

const availabilityLabel = {
  first_scout: "첫 일반 스카우트",
  mid_game: "중반 후보",
  late_game: "후반 후보",
  initial_candidate: "초기 후보",
} as const;

export function GeneralScoutingPanel() {
  const hiredIds = useGameStore((state) => state.staffRosterIds);
  const calendar = useGameStore((state) => state.calendar);
  const fans = useGameStore((state) => state.company.fans);
  const uploads = useGameStore((state) => state.completedPerformanceCount);
  const tutorialStep = useGameStore((state) => state.tutorialStep);
  const next = useGameStore((state) => state.confirmGeneralScoutingUnlock);
  const context = createScoutUnlockContext({
    calendar,
    company: { fans },
    completedPerformanceCount: uploads,
    staffRosterIds: hiredIds,
    tutorialStep,
  });
  const roster = getGeneralScoutingRoster(staffDefinitions, scoutUnlockDefinitions, context, hiredIds);

  return (
    <section className="flow-panel general-scouting-screen" data-testid="general-scouting-panel">
      <header className="flow-header">
        <div><p className="panel-kicker">SCOUTING NETWORK · PROVISIONAL</p><h1>일반 스카우트</h1></div>
        <p>팬 성장, 영상 업로드와 직원 확장 중 원하는 경로로 새로운 후보를 발견할 수 있습니다.</p>
      </header>
      <dl className="scout-context" aria-label="현재 스카우트 진행도">
        <div><dt>Day</dt><dd>{context.day}</dd></div>
        <div><dt>팬</dt><dd>{context.fans}</dd></div>
        <div><dt>업로드</dt><dd>{context.uploads}</dd></div>
        <div><dt>고용 직원</dt><dd>{context.hiredStaff}</dd></div>
      </dl>
      <div className="scout-roster">
        {roster.map(({ definition, evaluation, hired }) => (
          <article
            className={`scout-roster-card ${evaluation.unlocked ? "is-unlocked" : "is-locked"}`}
            data-character-id={definition.id}
            data-unlocked={evaluation.unlocked}
            key={definition.id}
          >
            <div className="scout-silhouette" aria-hidden="true"><span>{evaluation.unlocked ? definition.name.slice(0, 1) : "?"}</span></div>
            <div className="scout-roster-heading">
              <span>{availabilityLabel[definition.availability]}</span>
              <strong>{definition.name}</strong>
              <small>{hired ? "고용 완료" : evaluation.unlocked ? "스카우트 가능" : "해금 진행 중"}</small>
            </div>
            <p className="scout-unlock-description">{evaluation.description}</p>
            <ul aria-label={`${definition.name} 해금 진행도`}>
              {evaluation.progress.map((item, index) => (
                <li className={item.satisfied ? "is-complete" : ""} key={`${item.type}-${index}`}>
                  <span>{item.label}</span><strong>{item.current} / {item.required}</strong>
                </li>
              ))}
            </ul>
            {evaluation.unlocked ? <p className="scout-trait-preview"><strong>{definition.traitName}</strong><span>{definition.traitDescription}</span></p> : null}
          </article>
        ))}
      </div>
      {tutorialStep === 9 ? <button className="primary-button" type="button" onClick={next}>해금 안내 확인 완료</button> : null}
      <p className="fine-print">후보 계약 비용과 갱신 규칙은 아직 조정 중이며 이번 단계에서는 해금 여부만 제공합니다.</p>
    </section>
  );
}
