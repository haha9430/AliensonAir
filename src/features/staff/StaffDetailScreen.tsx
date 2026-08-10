import { staffDefinitions, traitDefinitions } from "@/content";
import { StatDisplay } from "@/components/common/StatDisplay";
import { getStaffStamina } from "@/domain/models/Staff";
import { useGameStore } from "@/store/gameStore";
import { getTraitsByIds } from "@/domain/services/traitSystem";
import { getCharacterImagePath } from "@/content/runtimeAssets";

export function StaffDetailScreen() {
  const staffId = useGameStore((state) => state.selectedStaffId);
  const runtime = useGameStore((state) => staffId ? state.staffById[staffId] : undefined);
  const confirm = useGameStore((state) => state.confirmStaffInfo);
  const definition = staffDefinitions.find((staff) => staff.id === staffId);
  if (!definition || !runtime) return null;
  const stamina = getStaffStamina(runtime);
  const traits = getTraitsByIds(definition.traitIds, traitDefinitions);
  return (
    <section className="flow-panel staff-detail-screen" data-testid="staff-detail-panel">
      <div className="staff-hero"><img className="character-portrait character-portrait--hero" src={getCharacterImagePath(definition.id)} alt={`${definition.name} 공식 캐릭터 이미지`} /><p>{definition.availability === "founder" ? "창립 멤버" : "고용 직원"}</p><h1>{definition.name}</h1><span>{definition.species}</span></div>
      <div className="staff-information">
        <header><p className="panel-kicker">STAFF FILE</p><h2>가능성은 역할보다 넓습니다</h2><p>{definition.biography}</p></header>
        <div className="info-grid"><div><h3>기본 능력치</h3><StatDisplay base={runtime.baseStats} /><small>미팅과 성장 투자로 어느 방향이든 육성할 수 있습니다.</small></div><div><h3>컨디션</h3><dl className="condition-list"><div><dt>체력</dt><dd>{stamina.current} / {stamina.max}</dd></div><div><dt>기분</dt><dd>{runtime.condition.mood}</dd></div><div><dt>피로</dt><dd>{runtime.condition.fatigue}</dd></div><div><dt>자신감</dt><dd>{runtime.condition.confidence}</dd></div><div><dt>관계</dt><dd>{runtime.condition.relationship}</dd></div></dl><div className="trait-line"><span>고유 특성</span><strong>{definition.traitName}</strong><small>{definition.traitDescription}</small>{traits.flatMap((trait) => trait.effects.filter((effect) => effect.implementationStatus === "active")).map((effect) => <small className="trait-effect" key={effect.id}>{effect.uiDescription}</small>)}</div></div></div>
        <button className="primary-button" type="button" onClick={confirm}>확인</button>
      </div>
    </section>
  );
}
