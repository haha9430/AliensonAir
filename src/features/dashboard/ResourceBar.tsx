import { useGameStore } from "@/store/gameStore";
import { selectCalendar, selectCompany } from "@/store/selectors";
import { RUNTIME_ASSETS } from "@/content/runtimeAssets";

const formatNumber = new Intl.NumberFormat("ko-KR");

export function ResourceBar() {
  const calendar = useGameStore(selectCalendar);
  const company = useGameStore(selectCompany);
  const openPanel = useGameStore((state) => state.openHubPanel);
  const staffRosterIds = useGameStore((state) => state.staffRosterIds);
  const filmedStaffIdsToday = useGameStore((state) => state.filmedStaffIdsToday);
  const advanceDay = useGameStore((state) => state.advanceDay);
  const allStaffFilmed = staffRosterIds.length > 0
    && staffRosterIds.every((staffId) => filmedStaffIdsToday.includes(staffId));
  const statusBadge = allStaffFilmed ? RUNTIME_ASSETS.ui.badge.complete : RUNTIME_ASSETS.ui.badge.new;
  const statusLabel = allStaffFilmed ? "모든 외계인 촬영 완료" : "촬영하지 않은 외계인 있음";

  return (
    <header className="resource-bar">
      <button type="button" className="settings-button" aria-label="설정 열기" onClick={() => openPanel("settings")}>
        <img src={RUNTIME_ASSETS.ui.settings} alt="" />
      </button>
      <div className="resource-bar__frame">
        <div className="status-badge" role="status" aria-label={`현재 상태: ${statusLabel}`}>
          <img src={statusBadge} alt="" />
        </div>
        <button
          type="button"
          className="day-skip-button"
          aria-label={allStaffFilmed ? "다음 날로 넘기기" : "모든 외계인의 촬영을 마쳐야 다음 날로 넘길 수 있습니다"}
          title={allStaffFilmed ? "다음 날로 넘기기" : "모든 외계인의 촬영을 완료하세요"}
          disabled={!allStaffFilmed}
          onClick={advanceDay}
        >
          <img src={RUNTIME_ASSETS.ui.skip} alt="" />
        </button>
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
      </div>
    </header>
  );
}
