import { staffDefinitions, traitDefinitions } from "@/content";
import { getStaffStamina } from "@/domain/models/Staff";
import { STAT_LABELS, type StatKey } from "@/domain/models/StaffStats";
import { useGameStore } from "@/store/gameStore";
import { getTraitsByIds } from "@/domain/services/traitSystem";
import { getCharacterImagePath } from "@/content/runtimeAssets";

const STAT_KEYS: StatKey[] = ["popularity", "humor", "charisma"];

export function SelectedAlienPanel() {
  const staffId = useGameStore((state) => state.selectedStaffId);
  const runtime = useGameStore((state) => staffId ? state.staffById[staffId] : undefined);
  const definition = staffDefinitions.find((staff) => staff.id === staffId);
  const stamina = runtime ? getStaffStamina(runtime) : null;
  const traits = definition ? getTraitsByIds(definition.traitIds, traitDefinitions) : [];

  return (
      <aside className="selected-alien-panel" aria-label="선택한 외계인" data-testid="selected-alien-panel">
        <header><strong>{definition?.name ?? "선택 없음"}</strong></header>
        {!definition || !runtime ? (
          <div className="selected-alien-empty"><div aria-hidden="true">?</div><p>사무실의 외계인을 선택해 주세요.</p></div>
        ) : (
          <div className="selected-alien-content">
            <div className="selected-alien-identity">
              <img className="character-portrait character-portrait--compact" src={getCharacterImagePath(definition.id)} alt={`${definition.name} 공식 캐릭터 이미지`} />
            </div>
            <dl className="selected-alien-stats">
              {STAT_KEYS.map((key) => <div key={key}><dt>{STAT_LABELS[key]}</dt><dd>{runtime.baseStats[key]}</dd></div>)}
              <div><dt>체력</dt><dd>{stamina?.current} / {stamina?.max}</dd></div>
            </dl>
            <div className="selected-alien-trait"><span>고유 특성</span><strong>{definition.traitName}</strong><small>{traits[0]?.effects.find((effect) => effect.implementationStatus === "active")?.uiDescription ?? definition.traitDescription}</small></div>
          </div>
        )}
      </aside>
  );
}
