import type { HubSystem } from "@/domain/models/GameState";
import { useGameStore } from "@/store/gameStore";
import { getHubSystemAccess, HUB_SYSTEM_LABELS, TUTORIAL_TARGET_SYSTEM } from "@/store/hubNavigation";

const SYSTEMS: Array<{ id: HubSystem; icon: string; description: string }> = [
  { id: "planning", icon: "▤", description: "트렌드와 공연 편성" },
  { id: "filming", icon: "●", description: "촬영과 결과 확인" },
  { id: "staff", icon: "☻", description: "스카우트와 미팅" },
  { id: "actions", icon: "◆", description: "훈련과 시설" },
  { id: "information", icon: "i", description: "직원과 회사 정보" },
];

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
        {SYSTEMS.map((system) => {
          const access = getHubSystemAccess({ tutorialStep: step, unlocks }, system.id);
          const tutorialTarget = target === system.id;
          const hasNotification = !tutorialComplete && ((step === 9 && system.id === "staff") || (step === 10 && system.id === "actions"));
          return (
            <button
              type="button"
              key={system.id}
              className={[
                "system-button",
                selected === system.id ? "is-selected" : "",
                tutorialTarget ? "is-tutorial-target" : "",
                !access.unlocked ? "is-locked" : "",
              ].filter(Boolean).join(" ")}
              aria-pressed={selected === system.id}
              aria-disabled={!access.unlocked}
              onClick={() => openSystem(system.id)}
            >
              <span className="system-button__icon" aria-hidden="true">{access.unlocked ? system.icon : "×"}</span>
              <span><strong>{HUB_SYSTEM_LABELS[system.id]}</strong><small>{access.unlocked ? system.description : "해금 조건 확인"}</small></span>
              {tutorialTarget && <em>목표</em>}
              {hasNotification && <b aria-label="새 콘텐츠">NEW</b>}
            </button>
          );
        })}
      </div>
      {notice && <div className="hub-notice" role="status"><span>{notice}</span><button type="button" onClick={dismissNotice}>닫기</button></div>}
    </nav>
  );
}
