import { useGameStore } from "@/store/gameStore";
import { selectCalendar, selectCompany } from "@/store/selectors";
import { RUNTIME_ASSETS } from "@/content/runtimeAssets";

const formatNumber = new Intl.NumberFormat("ko-KR");

export function ResourceBar() {
  const calendar = useGameStore(selectCalendar);
  const company = useGameStore(selectCompany);
  const openPanel = useGameStore((state) => state.openHubPanel);
  const saveStatus = useGameStore((state) => state.saveStatus);
  const statusBadge = saveStatus === "error"
    ? RUNTIME_ASSETS.ui.badge.warning
    : saveStatus === "saving"
      ? RUNTIME_ASSETS.ui.badge.new
      : RUNTIME_ASSETS.ui.badge.complete;
  const statusLabel = saveStatus === "error" ? "저장 오류" : saveStatus === "saving" ? "저장 중" : "저장 완료";

  return (
    <header className="resource-bar">
      <div className="status-badge" role="status" aria-label={`현재 상태: ${statusLabel}`}>
        <img src={statusBadge} alt="" />
      </div>
      <button type="button" className="settings-button" aria-label={`저장 및 시스템 열기 · ${statusLabel}`} onClick={() => openPanel("settings")}><img src={RUNTIME_ASSETS.ui.settings} alt="" /></button>
      <dl className="resource-list">
        <div>
          <dt>DAY</dt>
          <dd>{calendar.day}<small>{calendar.year}년 {calendar.month}월</small></dd>
        </div>
        <div>
          <dt>자금</dt>
          <dd>{formatNumber.format(company.money)} G</dd>
        </div>
        <div>
          <dt>팬</dt>
          <dd>{formatNumber.format(company.fans)}</dd>
        </div>
        <div className="desktop-resource">
          <dt>회사 에너지</dt>
          <dd>{company.energy.current}<small>/ {company.energy.max}</small></dd>
        </div>
      </dl>
    </header>
  );
}
