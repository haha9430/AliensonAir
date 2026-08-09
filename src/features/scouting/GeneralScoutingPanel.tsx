import { useEffect, useMemo, useRef, useState } from "react";

import { scoutContractDefinitions, scoutUnlockDefinitions, staffDefinitions } from "@/content";
import type { RecruitmentResult } from "@/domain/models/Recruitment";
import {
  RECRUITMENT_REASON_LABELS,
  checkRecruitment,
  getScoutContract,
} from "@/domain/services/recruitmentService";
import { createScoutUnlockContext, getGeneralScoutingRoster } from "@/domain/services/scoutingService";
import { useGameStore } from "@/store/gameStore";

const availabilityLabel = {
  first_scout: "첫 일반 스카우트",
  mid_game: "중반 후보",
  late_game: "후반 후보",
  initial_candidate: "초기 후보 재등장",
} as const;

const number = new Intl.NumberFormat("ko-KR");

export function GeneralScoutingPanel() {
  const gameState = useGameStore();
  const recruitStaff = useGameStore((state) => state.recruitStaff);
  const closeHubPanel = useGameStore((state) => state.closeHubPanel);
  const [pendingCharacterId, setPendingCharacterId] = useState<string | null>(null);
  const [result, setResult] = useState<RecruitmentResult | null>(null);
  const [guidanceCharacterId, setGuidanceCharacterId] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogFocusRef = useRef<HTMLButtonElement | null>(null);
  const submittingRef = useRef(false);
  const restoreFocusRef = useRef(false);

  const context = createScoutUnlockContext(gameState);
  const roster = getGeneralScoutingRoster(
    staffDefinitions,
    scoutUnlockDefinitions,
    context,
    gameState.staffRosterIds,
  );
  const dependencies = useMemo(() => ({
    staffDefinitions,
    unlockDefinitions: scoutUnlockDefinitions,
    contractDefinitions: scoutContractDefinitions,
    capacity: null,
  }), []);
  const pendingDefinition = staffDefinitions.find((item) => item.id === pendingCharacterId) ?? null;
  const pendingContract = pendingCharacterId
    ? getScoutContract(scoutContractDefinitions, pendingCharacterId, "standard")
    : null;

  useEffect(() => {
    if (pendingCharacterId) dialogFocusRef.current?.focus();
    else if (restoreFocusRef.current) {
      triggerRef.current?.focus();
      restoreFocusRef.current = false;
    }
  }, [pendingCharacterId, result]);

  const closeDialog = () => {
    setPendingCharacterId(null);
    setResult(null);
    submittingRef.current = false;
    restoreFocusRef.current = true;
  };

  const confirmContract = () => {
    if (!pendingCharacterId || submittingRef.current) return;
    submittingRef.current = true;
    const nextResult = recruitStaff(pendingCharacterId, "standard");
    setResult(nextResult);
  };

  const returnToOffice = () => {
    setPendingCharacterId(null);
    setResult(null);
    submittingRef.current = false;
    closeHubPanel();
  };

  return (
    <section className="flow-panel general-scouting-screen" data-testid="general-scouting-panel">
      <header className="flow-header">
        <div><p className="panel-kicker">SCOUTING NETWORK · PROVISIONAL</p><h1>일반 스카우트</h1></div>
        <p>조건을 달성한 후보와 계약하면 비용이 즉시 차감되고 회사 직원으로 합류합니다.</p>
      </header>
      <dl className="scout-context" aria-label="현재 스카우트 진행도">
        <div><dt>Day</dt><dd>{context.day}</dd></div>
        <div><dt>팬</dt><dd>{number.format(context.fans)}</dd></div>
        <div><dt>업로드</dt><dd>{context.uploads}</dd></div>
        <div><dt>고용 직원</dt><dd>{context.hiredStaff} / 제한 없음</dd></div>
      </dl>
      <div className="scout-roster">
        {roster.map(({ definition, evaluation, hired }) => {
          const contract = getScoutContract(scoutContractDefinitions, definition.id, "standard");
          const check = checkRecruitment(gameState, definition.id, "standard", dependencies);
          const locked = check.reasons.includes("locked") || check.reasons.includes("tutorial_restricted");
          const insufficient = check.reasons.includes("insufficient_funds");
          const invalid = check.reasons.includes("invalid_character") || check.reasons.includes("invalid_contract");
          const status = hired
            ? "고용 완료"
            : locked
              ? "해금 진행 중"
              : insufficient
                ? "자금 부족"
                : invalid
                  ? "계약 확인 불가"
                  : "계약 가능";
          const actionLabel = hired
            ? "고용 완료"
            : locked
              ? "해금 조건 확인"
              : insufficient
                ? "자금 부족"
                : invalid
                  ? "계약 확인 불가"
                  : "계약하기";
          const reasonId = `scout-reason-${definition.id}`;
          const reasonText = hired
            ? RECRUITMENT_REASON_LABELS.already_hired
            : guidanceCharacterId === definition.id && locked
              ? `${RECRUITMENT_REASON_LABELS.locked} ${evaluation.description}`
              : locked
                ? evaluation.description
                : insufficient
                  ? `${RECRUITMENT_REASON_LABELS.insufficient_funds} 현재 ${number.format(gameState.company.money)} G`
                  : invalid
                    ? RECRUITMENT_REASON_LABELS[check.reasons[0]]
                    : "조건과 비용을 확인한 뒤 확정 계약합니다.";

          return (
            <article
              className={`scout-roster-card ${check.canRecruit ? "is-unlocked" : "is-locked"}`}
              data-character-id={definition.id}
              data-unlocked={evaluation.unlocked}
              data-recruitable={check.canRecruit}
              key={definition.id}
              tabIndex={0}
              aria-label={`${definition.name}, ${status}, 계약 비용 ${number.format(contract?.contractCost ?? 0)} G`}
            >
              <div className="scout-silhouette" aria-hidden="true"><span>{evaluation.unlocked ? definition.name.slice(0, 1) : "?"}</span></div>
              <div className="scout-roster-heading">
                <span>{availabilityLabel[definition.availability]}</span>
                <strong>{definition.name}</strong>
                <small>{status}</small>
              </div>
              <dl className="scout-stats" aria-label={`${definition.name} 능력치`}>
                <div><dt>인기</dt><dd>{definition.initialStats.popularity}</dd></div>
                <div><dt>유머</dt><dd>{definition.initialStats.humor}</dd></div>
                <div><dt>카리스마</dt><dd>{definition.initialStats.charisma}</dd></div>
                <div><dt>최대 체력</dt><dd>{definition.maxStamina}</dd></div>
              </dl>
              <p className="scout-contract-cost">계약 비용 <strong>{number.format(contract?.contractCost ?? 0)} G</strong><small>비용 조정 중</small></p>
              <p className="scout-unlock-description">{evaluation.description}</p>
              <ul aria-label={`${definition.name} 해금 진행도`}>
                {evaluation.progress.map((item, index) => (
                  <li className={item.satisfied ? "is-complete" : ""} key={`${item.type}-${index}`}>
                    <span>{item.label}</span><strong>{item.current} / {item.required}</strong>
                  </li>
                ))}
              </ul>
              {evaluation.unlocked ? <p className="scout-trait-preview"><strong>{definition.traitName}</strong><span>{definition.traitDescription}</span></p> : null}
              <p className="scout-contract-reason" id={reasonId} aria-live="polite">{reasonText}</p>
              <button
                className="scout-contract-button"
                type="button"
                aria-describedby={reasonId}
                disabled={hired || invalid || (!locked && insufficient)}
                onClick={(event) => {
                  triggerRef.current = event.currentTarget;
                  if (locked) {
                    setGuidanceCharacterId(definition.id);
                    return;
                  }
                  setResult(null);
                  setPendingCharacterId(definition.id);
                }}
              >
                {actionLabel}
              </button>
            </article>
          );
        })}
      </div>
      <p className="fine-print">초기 선택에서 제외된 두 후보는 튜토리얼 이후 15,000 G의 일반 계약 후보로 다시 등장합니다. 비용은 조정 중입니다.</p>

      {pendingDefinition && pendingContract ? (
        <div className="recruitment-dialog-backdrop">
          <section
            className="recruitment-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="recruitment-dialog-title"
            aria-describedby="recruitment-dialog-description"
            data-testid="recruitment-dialog"
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              event.preventDefault();
              event.stopPropagation();
              closeDialog();
            }}
          >
            {result?.success ? (
              <>
                <p className="panel-kicker">CONTRACT COMPLETE</p>
                <h2 id="recruitment-dialog-title">계약 완료</h2>
                <p id="recruitment-dialog-description">{pendingDefinition.name}이(가) 외코클에 합류했습니다.</p>
                <dl className="recruitment-result-summary">
                  <div><dt>계약 비용</dt><dd>{number.format(result.paidCost)} G</dd></div>
                  <div><dt>남은 자금</dt><dd>{number.format(result.remainingFunds)} G</dd></div>
                </dl>
                <button ref={dialogFocusRef} className="primary-button" type="button" onClick={returnToOffice}>사무실에서 새 직원 확인</button>
              </>
            ) : result && !result.success ? (
              <>
                <p className="panel-kicker">CONTRACT BLOCKED</p>
                <h2 id="recruitment-dialog-title">계약을 진행할 수 없습니다</h2>
                <p id="recruitment-dialog-description">{RECRUITMENT_REASON_LABELS[result.reason]}</p>
                <button ref={dialogFocusRef} className="primary-button" type="button" onClick={closeDialog}>스카우트로 돌아가기</button>
              </>
            ) : (
              <>
                <p className="panel-kicker">CONTRACT CONFIRMATION</p>
                <h2 id="recruitment-dialog-title">{pendingDefinition.name} 계약 확인</h2>
                <p id="recruitment-dialog-description">확정하면 계약 비용이 즉시 차감되고 직원으로 합류합니다.</p>
                <dl className="recruitment-character-summary">
                  <div><dt>인기</dt><dd>{pendingDefinition.initialStats.popularity}</dd></div>
                  <div><dt>유머</dt><dd>{pendingDefinition.initialStats.humor}</dd></div>
                  <div><dt>카리스마</dt><dd>{pendingDefinition.initialStats.charisma}</dd></div>
                  <div><dt>최대 체력</dt><dd>{pendingDefinition.maxStamina}</dd></div>
                </dl>
                <p className="recruitment-trait"><span>특성</span><strong>{pendingDefinition.traitName}</strong><small>{pendingDefinition.traitDescription}</small></p>
                <dl className="recruitment-funds">
                  <div><dt>계약 전 자금</dt><dd>{number.format(gameState.company.money)} G</dd></div>
                  <div><dt>계약 비용</dt><dd>-{number.format(pendingContract.contractCost)} G</dd></div>
                  <div><dt>계약 후 잔액</dt><dd>{number.format(gameState.company.money - pendingContract.contractCost)} G</dd></div>
                </dl>
                <div className="recruitment-dialog-actions">
                  <button type="button" onClick={closeDialog}>취소</button>
                  <button ref={dialogFocusRef} className="primary-button" type="button" onClick={confirmContract}>계약 확정</button>
                </div>
              </>
            )}
          </section>
        </div>
      ) : null}
    </section>
  );
}
