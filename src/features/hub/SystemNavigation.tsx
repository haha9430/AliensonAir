import { useGameStore } from "@/store/gameStore";
import { getHubSystemAccess, HUB_SYSTEM_LABELS, HUB_SYSTEMS, TUTORIAL_TARGET_SYSTEM } from "@/store/hubNavigation";

const SYSTEM_DETAILS = {
  planning: { icon: "▤", description: "트렌드와 공연 편성" },
  filming: { icon: "●", description: "촬영과 결과" },
  staff: { icon: "☻", description: "스카우트와 미팅" },
  actions: { icon: "◆", description: "훈련과 시설" },
  shop: { icon: "▣", description: "준비 중" },
} as const;

export function SystemNavigation() {
  const step = useGameStore((state) => state.tutorialStep);
  const activeView = useGameStore((state) => state.activeView);
  const unlocks = useGameStore((state) => state.unlocks);
  const selected = useGameStore((state) => state.hub.selectedSystem);
  const notice = useGameStore((state) => state.hub.notice);
  const openSystem = useGameStore((state) => state.openHubSystem);
  const dismissNotice = useGameStore((state) => state.dismissHubNotice);
  const tutorialComplete = step === 10 && activeView === "office";
  const target = tutorialComplete ? undefined : TUTORIAL_TARGET_SYSTEM[step];

  return (
    <nav className="system-navigation" aria-label="시스템 메뉴">
      <div className="system-navigation__heading"><span>SYSTEM</span><strong>업무 선택</strong></div>
      <div className="system-navigation__buttons">
        {HUB_SYSTEMS.map((systemId) => {
          const system = SYSTEM_DETAILS[systemId];
          const access = getHubSystemAccess({ tutorialStep: step, unlocks }, systemId);
          const tutorialTarget = target === systemId;
          const hasNotification = !tutorialComplete && ((step === 9 && systemId === "staff") || (step === 10 && systemId === "actions"));
          return (
            <button
              type="button"
              key={systemId}
              className={[
                "system-button",
                selected === systemId ? "is-selected" : "",
                tutorialTarget ? "is-tutorial-target" : "",
                !access.unlocked ? "is-locked" : "",
                access.status === "coming-soon" ? "is-coming-soon" : "",
              ].filter(Boolean).join(" ")}
              aria-pressed={selected === systemId}
              aria-disabled={!access.unlocked}
              onClick={() => openSystem(systemId)}
            >
              <span className="system-button__icon" aria-hidden="true">{access.unlocked ? system.icon : "×"}</span>
              <span><strong>{HUB_SYSTEM_LABELS[systemId]}</strong><small>{access.unlocked ? system.description : "해금 조건 확인"}</small></span>
              {tutorialTarget && <em>목표</em>}
              {hasNotification && <b aria-label="새 콘텐츠">NEW</b>}
              {access.status === "coming-soon" && <b className="coming-soon-badge">준비 중</b>}
            </button>
          );
        })}
      </div>
      {notice && <div className="hub-notice" role="status"><span>{notice}</span><button type="button" onClick={dismissNotice}>닫기</button></div>}
    </nav>
  );
}
