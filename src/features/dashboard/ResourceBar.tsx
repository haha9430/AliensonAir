import { useGameStore } from "@/store/gameStore";
import { selectCalendar, selectCompany } from "@/store/selectors";

const formatNumber = new Intl.NumberFormat("ko-KR");

export function ResourceBar() {
  const calendar = useGameStore(selectCalendar);
  const company = useGameStore(selectCompany);

  return (
    <header className="resource-bar">
      <div className="brand-chip" aria-label="회사 이름">
        <span className="live-dot" aria-hidden="true" />
        {company.name}
      </div>
      <dl className="resource-list">
        <div>
          <dt>진행</dt>
          <dd>{calendar.year}년 {calendar.month}월</dd>
        </div>
        <div>
          <dt>자금</dt>
          <dd>{formatNumber.format(company.money)} G</dd>
        </div>
        <div className="desktop-resource">
          <dt>평판</dt>
          <dd>{company.reputation}</dd>
        </div>
        <div className="desktop-resource">
          <dt>팬</dt>
          <dd>{formatNumber.format(company.fans)}</dd>
        </div>
      </dl>
    </header>
  );
}
