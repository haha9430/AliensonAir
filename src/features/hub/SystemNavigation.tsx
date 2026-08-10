import { useGameStore } from "@/store/gameStore";
import { getHubSystemAccess, HUB_SYSTEM_LABELS, HUB_SYSTEMS } from "@/store/hubNavigation";
import { RUNTIME_ASSETS } from "@/content/runtimeAssets";

const SYSTEM_DETAILS = {
  planning: { art: RUNTIME_ASSETS.ui.nav.planning, description: "트렌드와 공연 편성" },
  filming: { art: RUNTIME_ASSETS.ui.nav.filming, description: "촬영과 결과" },
  staff: { art: RUNTIME_ASSETS.ui.nav.staff, description: "직원 정보·미팅·스카우트" },
  actions: { art: RUNTIME_ASSETS.ui.nav.actions, description: "휴식과 시설" },
  shop: { art: RUNTIME_ASSETS.ui.nav.shop, description: "규칙 확정 후 제공" },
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
          return <button type="button" key={systemId} className={["system-button", selected === systemId ? "is-selected" : "", !access.unlocked ? "is-locked" : ""].filter(Boolean).join(" ")} aria-label={`${HUB_SYSTEM_LABELS[systemId]} · ${access.reason ?? detail.description}`} aria-pressed={selected === systemId} aria-disabled={!access.unlocked} onClick={() => openSystem(systemId)}><img className="system-button__art" src={detail.art} alt="" /><span className="sr-only">{HUB_SYSTEM_LABELS[systemId]}</span>{selected === systemId && <img className="system-button__state" src={RUNTIME_ASSETS.ui.navState.selected} alt="" />}{!access.unlocked && <b className="coming-soon-badge">준비 중</b>}</button>;
        })}
      </div>
      {notice && <div className="hub-notice" role="status"><span>{notice}</span><button type="button" onClick={dismissNotice}>닫기</button></div>}
    </nav>
  );
}
