import { staffDefinitions } from "@/content";
import { StatDisplay } from "@/components/common/StatDisplay";
import { useGameStore } from "@/store/gameStore";

export function ScoutingPanel() {
  const hireStaff = useGameStore((state) => state.hireStaff);
  const candidateIds = useGameStore((state) => state.staffCandidateIds);
  const candidates = candidateIds.flatMap((id) => {
    const definition = staffDefinitions.find((staff) => staff.id === id);
    return definition ? [definition] : [];
  });
  return (
    <section className="flow-panel scouting-panel" data-testid="scouting-panel">
      <header className="flow-header"><div><p className="panel-kicker">TUTORIAL 02</p><h1>첫 동료를 선택하세요</h1></div><p>초기 수치는 성향일 뿐입니다. 고정 역할은 없으며 이후 성장 방향은 플레이어가 결정합니다.</p></header>
      <div className="candidate-grid">
        {candidates.map((staff, index) => (
          <article className="candidate-card" data-character-id={staff.id} key={staff.id}>
            <div className={`candidate-portrait candidate-portrait--${index + 1}`} aria-hidden="true"><span /></div>
            <div className="candidate-title"><div><h2>{staff.name}</h2><p>{staff.species}</p></div></div>
            <p className="candidate-bio">{staff.biography}</p>
            <StatDisplay base={staff.initialStats} />
            <p className="candidate-stamina">체력 {staff.maxStamina} / {staff.maxStamina}</p>
            <div className="trait-line"><span>특성</span><strong>{staff.traitName}</strong><small>{staff.traitDescription}</small></div>
            <p className="candidate-contract">첫 계약 비용 <strong>무료</strong> · 1명만 선택</p>
            <button className="card-action" type="button" onClick={() => hireStaff(staff.id)}>첫 직원으로 선택: {staff.name}</button>
          </article>
        ))}
      </div>
    </section>
  );
}
