import { RUNTIME_ASSETS } from "@/content/runtimeAssets";
import { useGameStore } from "@/store/gameStore";

export function SettingsPanel() {
  const saveStatus = useGameStore((state) => state.saveStatus);
  const returnToTitle = useGameStore((state) => state.returnToTitle);
  const statusText = saveStatus === "saving"
    ? "자동 저장 중"
    : saveStatus === "saved"
      ? "자동 저장 완료"
      : saveStatus === "error"
        ? "저장 오류 · 현재 세션은 계속 플레이할 수 있습니다"
        : "변경 사항 없음";

  return <section className="flow-panel settings-panel" data-testid="settings-panel">
    <img src={RUNTIME_ASSETS.ui.settings} alt="" />
    <div><p className="panel-kicker">SYSTEM</p><h1>저장 및 시스템</h1><p className={`settings-save is-${saveStatus}`} role="status" aria-live="polite">{statusText}</p><p>미팅, 편성, 정산, 계약과 프롤로그 완료 시 자동 저장됩니다.</p><button className="primary-button" type="button" onClick={returnToTitle}>저장 상태를 유지하고 타이틀로</button></div>
  </section>;
}
