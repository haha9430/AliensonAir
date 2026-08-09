import { staffDefinitions } from "@/content";
import { getFirstGeneralScoutCandidates } from "@/domain/services/scoutingService";
import { useGameStore } from "@/store/gameStore";

export function GeneralScoutingPanel() {
  const hiredIds = useGameStore((state) => state.staffRosterIds);
  const next = useGameStore((state) => state.confirmGeneralScoutingUnlock);
  const candidates = getFirstGeneralScoutCandidates(staffDefinitions, hiredIds);
  return <section className="flow-panel unlock-screen" data-testid="general-scouting-panel"><p className="panel-kicker">TUTORIAL 09 · FEATURE UNLOCKED</p><h1>일반 스카우트가 열렸습니다</h1><p>첫 영상의 반응으로 외코클에 관심을 보이는 후보가 생겼습니다. 완전한 갱신·계약 밸런스는 다음 개발 단계에서 확장됩니다.</p><div className="unlock-candidates">{candidates.map((candidate) => <div data-character-id={candidate.id} key={candidate.id}><span className="staff-avatar staff-avatar--2" /><strong>{candidate.name}</strong><small>{candidate.species}</small></div>)}<div className="candidate-placeholder"><span>?</span><strong>새 후보 슬롯</strong><small>지원 센터 조사 예정</small></div></div><button className="primary-button" type="button" onClick={next}>해금 안내 확인 완료</button></section>;
}
