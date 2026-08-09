import { useGameStore } from "@/store/gameStore";
import { selectCalendar, selectCompany } from "@/store/selectors";

const formatNumber = new Intl.NumberFormat("ko-KR");

export function ResourceBar() {
  const calendar = useGameStore(selectCalendar);
  const company = useGameStore(selectCompany);

  return (
    <header className="resource-bar">
      <div className="brand-chip" aria-label="Aliens on Air 로고">
        <span className="live-dot" aria-hidden="true" />
        <strong>ALIENS ON AIR</strong><small>{company.name}</small>
      </div>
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
      <button type="button" className="settings-button" aria-label="설정 준비 중" title="설정 기능 준비 중" disabled>⚙</button>
    </header>
  );
}
