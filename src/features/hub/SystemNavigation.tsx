import { useGameStore } from "@/store/gameStore";
import { getHubSystemAccess, HUB_SYSTEM_LABELS, HUB_SYSTEMS } from "@/store/hubNavigation";

const SYSTEM_DETAILS = {
  planning: { icon: "▤", description: "트렌드와 공연 편성" },
  filming: { icon: "●", description: "촬영과 결과" },
  staff: { icon: "☻", description: "직원 정보·미팅·스카우트" },
  actions: { icon: "◆", description: "휴식과 시설" },
  shop: { icon: "▣", description: "준비 중" },
} as const;

export function SystemNavigation() {
  const selected = useGameStore((state) => state.hub.selectedSystem);
  const notice = useGameStore((state) => state.hub.notice);
  const openSystem = useGameStore((state) => state.openHubSystem);
  const dismissNotice = useGameStore((state) => state.dismissHubNotice);
  return (
    <nav className="system-navigation" aria-label="시스템 메뉴">
      <div className="system-navigation__heading"><span>SYSTEM</span><strong>업무 선택</strong></div>
      <div className="system-navigation__buttons">
        {HUB_SYSTEMS.map((systemId) => {
          const detail = SYSTEM_DETAILS[systemId];
          const access = getHubSystemAccess(systemId);
          return <button type="button" key={systemId} className={["system-button", selected === systemId ? "is-selected" : "", access.status === "coming-soon" ? "is-coming-soon" : ""].filter(Boolean).join(" ")} aria-pressed={selected === systemId} onClick={() => openSystem(systemId)}><span className="system-button__icon" aria-hidden="true">{detail.icon}</span><span><strong>{HUB_SYSTEM_LABELS[systemId]}</strong><small>{detail.description}</small></span>{access.status === "coming-soon" && <b className="coming-soon-badge">준비 중</b>}</button>;
        })}
      </div>
      {notice && <div className="hub-notice" role="status"><span>{notice}</span><button type="button" onClick={dismissNotice}>닫기</button></div>}
    </nav>
  );
}
