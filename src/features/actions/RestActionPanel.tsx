import { useEffect, useRef, useState } from "react";
import { staffActionDefinitions, staffDefinitions, traitDefinitions } from "@/content";
import type { RestResult } from "@/domain/models/Rest";
import { REST_BLOCKED_REASON_LABELS, getRestPreview } from "@/domain/services/restService";
import { getStaffStamina } from "@/domain/models/Staff";
import { useGameStore } from "@/store/gameStore";

const restDependencies = {
  actionDefinition: staffActionDefinitions.find((action) => action.id === "rest"),
  staffDefinitions,
  traitDefinitions,
} as const;

function resultMessage(result: RestResult | null, name: string) {
  if (!result) return "";
  if (!result.success) return REST_BLOCKED_REASON_LABELS[result.reason];
  return `${name}가 체력 ${result.staminaRecovered}을 회복했습니다. 회사 에너지 ${result.remainingCompanyEnergy}가 남았습니다.`;
}

export function RestActionPanel() {
  const rosterIds = useGameStore((state) => state.staffRosterIds);
  const staffById = useGameStore((state) => state.staffById);
  const selectedStaffId = useGameStore((state) => state.selectedStaffId);
  const company = useGameStore((state) => state.company);
  const selectStaff = useGameStore((state) => state.selectStaff);
  const restStaff = useGameStore((state) => state.restStaff);
  const [lastResult, setLastResult] = useState<RestResult | null>(null);
  const submittingRef = useRef(false);
  const releaseTimerRef = useRef<number | null>(null);
  const selectedDefinition = staffDefinitions.find((item) => item.id === selectedStaffId);
  const preview = selectedStaffId
    ? getRestPreview(useGameStore.getState(), selectedStaffId, restDependencies)
    : null;

  const execute = () => {
    if (!selectedStaffId || submittingRef.current) return;
    submittingRef.current = true;
    const result = restStaff(selectedStaffId);
    setLastResult(result);
    releaseTimerRef.current = window.setTimeout(() => { submittingRef.current = false; }, 1_000);
  };

  useEffect(() => () => {
    if (releaseTimerRef.current !== null) window.clearTimeout(releaseTimerRef.current);
  }, []);

  return (
    <section className="rest-action-panel" data-testid="rest-action-panel">
      <header>
        <div><p className="panel-kicker">STAFF ACTION · PROVISIONAL</p><h1>외계인 휴식</h1></div>
        <strong className="company-energy-chip">회사 에너지 {company.energy.current} / {company.energy.max}</strong>
      </header>
      <p>회사 에너지를 사용해 선택한 외계인의 피로를 즉시 낮춥니다.</p>
      <div className="rest-staff-list" aria-label="휴식할 외계인 선택">
        {rosterIds.map((staffId) => {
          const definition = staffDefinitions.find((item) => item.id === staffId);
          const runtime = staffById[staffId];
          if (!definition || !runtime) return null;
          const stamina = getStaffStamina(runtime);
          return (
            <button
              type="button"
              key={staffId}
              className={staffId === selectedStaffId ? "is-selected" : ""}
              aria-pressed={staffId === selectedStaffId}
              onClick={() => { selectStaff(staffId); setLastResult(null); }}
            >
              <strong>{definition.name}</strong><span>체력 {stamina.current} / {stamina.max}</span>
            </button>
          );
        })}
      </div>
      {preview && selectedDefinition ? (
        <div className="rest-preview">
          <dl>
            <div><dt>현재 체력</dt><dd>{preview.currentStamina} / {preview.maxStamina}</dd></div>
            <div><dt>예상 회복</dt><dd>+{preview.actualRecovery}</dd></div>
            <div><dt>휴식 후</dt><dd>{preview.staminaAfter} / {preview.maxStamina}</dd></div>
            <div><dt>비용</dt><dd>⚡ {preview.energyCost}</dd></div>
          </dl>
          {preview.modifiers.map((modifier) => (
            <p className="rest-modifier" key={`${modifier.sourceId}-${modifier.target}`}>{modifier.label} · 회복량 {modifier.before} → {modifier.after}</p>
          ))}
          <button
            type="button"
            className="primary-button rest-execute-button"
            disabled={!preview.canRest}
            aria-describedby="rest-block-reason"
            onClick={execute}
          >{preview.canRest ? `휴식시키기 ⚡ -${preview.energyCost}` : preview.blockedReason === "full_stamina" ? "체력 최대" : preview.blockedReason === "insufficient_company_energy" ? "에너지 부족" : "현재 휴식 불가"}</button>
          <p id="rest-block-reason" className="fine-print">{preview.blockedReason ? REST_BLOCKED_REASON_LABELS[preview.blockedReason] : `${selectedDefinition.name}의 체력이 ${preview.actualRecovery} 회복됩니다.`}</p>
        </div>
      ) : <p>휴식할 외계인을 선택해 주세요.</p>}
      <p className="rest-result" role="status" aria-live="polite">{resultMessage(lastResult, selectedDefinition?.name ?? "외계인")}</p>
    </section>
  );
}
