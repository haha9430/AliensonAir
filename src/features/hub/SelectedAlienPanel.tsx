import { useEffect, useState } from "react";
import { staffDefinitions, traitDefinitions } from "@/content";
import { getStaffStamina } from "@/domain/models/Staff";
import { STAT_LABELS, type StatKey } from "@/domain/models/StaffStats";
import { useGameStore } from "@/store/gameStore";
import { getOfficeActivityLabel } from "@/domain/services/officeStaffLayout";
import { resolveOfficeStaffActivity } from "@/store/selectors";
import { getTraitsByIds } from "@/domain/services/traitSystem";

const STAT_KEYS: StatKey[] = ["popularity", "humor", "charisma"];

export function SelectedAlienPanel() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const staffId = useGameStore((state) => state.selectedStaffId);
  const runtime = useGameStore((state) => staffId ? state.staffById[staffId] : undefined);
  const meetingsUnlocked = useGameStore((state) => state.unlocks.meetings);
  const openPanel = useGameStore((state) => state.openHubPanel);
  const currentPanel = useGameStore((state) => state.hub.openPanel);
  const definition = staffDefinitions.find((staff) => staff.id === staffId);
  const activity = useGameStore((state) => staffId ? resolveOfficeStaffActivity(state, staffId) : "idle");
  const stamina = runtime ? getStaffStamina(runtime) : null;
  const traits = definition ? getTraitsByIds(definition.traitIds, traitDefinitions) : [];

  useEffect(() => { if (currentPanel) setDrawerOpen(false); }, [currentPanel]);

  return (
    <>
      <button
        type="button"
        className={`selected-alien-toggle ${currentPanel ? "is-system-open" : ""}`}
        aria-expanded={drawerOpen}
        onClick={() => setDrawerOpen((open) => !open)}
      >선택 외계인</button>
      <aside className={`selected-alien-panel ${drawerOpen ? "is-open" : ""} ${currentPanel ? "is-system-open" : ""}`} aria-label="선택한 외계인" data-testid="selected-alien-panel">
        <header><span>SELECTED ALIEN</span><strong>선택한 외계인</strong></header>
        {!definition || !runtime ? (
          <div className="selected-alien-empty"><div aria-hidden="true">?</div><p>사무실의 외계인을 선택해 주세요.</p></div>
        ) : (
          <div className="selected-alien-content">
            <div className="selected-alien-identity">
              <div className="alien-portrait-placeholder" aria-label="초상화 준비 중"><span aria-hidden="true">{definition.name.slice(0, 1)}</span></div>
              <div><h2>{definition.name}</h2><p>{definition.species}</p><small>레벨 --</small></div>
            </div>
            <dl className="selected-alien-stats">
              {STAT_KEYS.map((key) => <div key={key}><dt>{STAT_LABELS[key]}</dt><dd>{runtime.baseStats[key]}</dd></div>)}
              <div><dt>체력</dt><dd>{stamina?.current} / {stamina?.max}</dd></div>
            </dl>
            <div className="selected-alien-status">
              <p><span>현재 상태</span><strong>기분 {runtime.condition.mood} · 피로 {runtime.condition.fatigue}</strong></p>
              <p><span>현재 행동</span><strong>{getOfficeActivityLabel(activity)}</strong></p>
            </div>
            <div className="selected-alien-trait"><span>고유 특성</span><strong>{definition.traitName}</strong><small>{traits[0]?.effects.find((effect) => effect.implementationStatus === "active")?.uiDescription ?? definition.traitDescription}</small></div>
            <p className="selected-alien-todo">체력은 최대 체력에서 누적 피로를 차감해 표시합니다.</p>
            <div className="selected-alien-actions">
              <button type="button" onClick={() => openPanel("staff-detail")}>상세 정보</button>
              <button type="button" disabled={!meetingsUnlocked} onClick={() => openPanel("personal-meeting")}>{meetingsUnlocked ? "개인 미팅" : "행동 준비 중"}</button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
