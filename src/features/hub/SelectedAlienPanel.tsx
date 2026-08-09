import { useEffect, useRef, useState } from "react";
import { staffActionDefinitions, staffDefinitions, traitDefinitions } from "@/content";
import { getStaffStamina } from "@/domain/models/Staff";
import { STAT_LABELS, type StatKey } from "@/domain/models/StaffStats";
import { useGameStore } from "@/store/gameStore";
import { getOfficeActivityLabel } from "@/domain/services/officeStaffLayout";
import { resolveOfficeStaffActivity } from "@/store/selectors";
import { getTraitsByIds } from "@/domain/services/traitSystem";
import { getRestPreview, REST_BLOCKED_REASON_LABELS } from "@/domain/services/restService";
import type { RestResult } from "@/domain/models/Rest";

const STAT_KEYS: StatKey[] = ["popularity", "humor", "charisma"];
const restDependencies = {
  actionDefinition: staffActionDefinitions.find((action) => action.id === "rest"),
  staffDefinitions,
  traitDefinitions,
} as const;

export function SelectedAlienPanel() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [restResult, setRestResult] = useState<RestResult | null>(null);
  const submittingRef = useRef(false);
  const restReleaseTimerRef = useRef<number | null>(null);
  const staffId = useGameStore((state) => state.selectedStaffId);
  const runtime = useGameStore((state) => staffId ? state.staffById[staffId] : undefined);
  const meetingsUnlocked = useGameStore((state) => state.unlocks.meetings);
  const openPanel = useGameStore((state) => state.openHubPanel);
  const restStaff = useGameStore((state) => state.restStaff);
  const companyEnergy = useGameStore((state) => state.company.energy);
  const currentPanel = useGameStore((state) => state.hub.openPanel);
  const definition = staffDefinitions.find((staff) => staff.id === staffId);
  const activity = useGameStore((state) => staffId ? resolveOfficeStaffActivity(state, staffId) : "idle");
  const stamina = runtime ? getStaffStamina(runtime) : null;
  const traits = definition ? getTraitsByIds(definition.traitIds, traitDefinitions) : [];
  const restPreview = staffId
    ? getRestPreview(useGameStore.getState(), staffId, restDependencies)
    : null;

  const executeRest = () => {
    if (!staffId || submittingRef.current) return;
    submittingRef.current = true;
    setRestResult(restStaff(staffId));
    restReleaseTimerRef.current = window.setTimeout(() => { submittingRef.current = false; }, 1_000);
  };

  useEffect(() => { if (currentPanel) setDrawerOpen(false); }, [currentPanel]);
  useEffect(() => () => {
    if (restReleaseTimerRef.current !== null) window.clearTimeout(restReleaseTimerRef.current);
  }, []);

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
              <button
                type="button"
                className="selected-alien-rest"
                disabled={!restPreview?.canRest}
                aria-describedby="selected-alien-rest-description"
                onClick={executeRest}
              >{restPreview?.canRest ? `휴식시키기 ⚡ -${restPreview.energyCost}` : restPreview?.blockedReason === "full_stamina" ? "체력 최대" : restPreview?.blockedReason === "insufficient_company_energy" ? "에너지 부족" : "현재 휴식 불가"}</button>
            </div>
            <p id="selected-alien-rest-description" className="selected-alien-rest-preview">
              {restPreview?.canRest
                ? `예상 체력 ${restPreview.currentStamina} → ${restPreview.staminaAfter} · 회사 에너지 ${companyEnergy.current}`
                : restPreview?.blockedReason ? REST_BLOCKED_REASON_LABELS[restPreview.blockedReason] : ""}
              {restPreview?.modifiers.map((modifier) => ` · ${modifier.label} ${modifier.before}→${modifier.after}`)}
            </p>
            <p className="selected-alien-rest-result" role="status" aria-live="polite">
              {restResult?.success
                ? `${definition.name}가 체력 ${restResult.staminaRecovered}을 회복했습니다. 회사 에너지 ${restResult.remainingCompanyEnergy}가 남았습니다.`
                : restResult ? REST_BLOCKED_REASON_LABELS[restResult.reason] : ""}
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
