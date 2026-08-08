import { useCallback, useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import { createPhaserConfig } from "@/game/config/phaserConfig";
import { gameEvents } from "@/game/bridge/gameEvents";
import { useGameStore } from "@/store/gameStore";
import { CommandPanel } from "@/features/dashboard/CommandPanel";
import { ResourceBar } from "@/features/dashboard/ResourceBar";
import { StaffPreview } from "@/features/dashboard/StaffPreview";
import { TutorialWorkspace } from "@/features/tutorial/TutorialWorkspace";
import { TutorialProgress } from "@/features/tutorial/TutorialProgress";
import { staffDefinitions, comedyActDefinitions } from "@/content";

const portraitQuery = "(orientation: portrait) and (max-width: 1024px)";

export function GameShell() {
  const phaserParentRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const pauseGame = useGameStore((state) => state.pauseGame);
  const resumeGame = useGameStore((state) => state.resumeGame);
  const [isPortrait, setIsPortrait] = useState(() => window.matchMedia(portraitQuery).matches);
  const [sceneLabel, setSceneLabel] = useState("장면 준비 중");
  const tutorialStep = useGameStore((state) => state.tutorialStep);
  const plan = useGameStore((state) => state.performancePlan);
  const result = useGameStore((state) => state.performanceResult);
  const finishPerformance = useGameStore((state) => state.finishPerformance);
  const activeView = useGameStore((state) => state.activeView);
  const unlocks = useGameStore((state) => state.unlocks);
  const openView = useGameStore((state) => state.openView);
  const performanceStartedRef = useRef<string | null>(null);

  const startPerformanceScene = useCallback(() => {
    if (tutorialStep !== 7 || !plan || !result || performanceStartedRef.current === plan.id) return;
    const staff = staffDefinitions.find((item) => item.id === plan.performerIds[0]);
    const act = comedyActDefinitions.find((item) => item.id === plan.actIds[0]);
    if (!staff || !act) return;
    performanceStartedRef.current = plan.id;
    gameEvents.emit("performance:start", { performanceId: plan.id, staffName: staff.name, actName: act.name, score: Math.round((result.laughter + result.quality + result.stability + result.buzz) / 4) });
  }, [plan, result, tutorialStep]);

  useEffect(() => {
    const media = window.matchMedia(portraitQuery);
    const handleOrientation = () => setIsPortrait(media.matches);
    media.addEventListener("change", handleOrientation);
    return () => media.removeEventListener("change", handleOrientation);
  }, []);

  useEffect(() => {
    const handleReady = ({ scene }: { scene: string }) => { setSceneLabel(scene); if (scene === "PreloadScene") startPerformanceScene(); };
    const handleFinished = () => finishPerformance();
    gameEvents.on("scene:ready", handleReady);
    gameEvents.on("performance:finished", handleFinished);
    return () => { gameEvents.off("scene:ready", handleReady); gameEvents.off("performance:finished", handleFinished); };
  }, [finishPerformance, startPerformanceScene]);

  useEffect(() => { startPerformanceScene(); }, [startPerformanceScene]);

  useEffect(() => {
    if (isPortrait || !phaserParentRef.current) {
      gameRef.current?.destroy(true);
      gameRef.current = null;
      pauseGame();
      return;
    }

    if (!gameRef.current) {
      gameRef.current = new Phaser.Game(createPhaserConfig(phaserParentRef.current));
    }
    resumeGame();

    const handleVisibility = () => {
      if (document.hidden) {
        gameRef.current?.loop.sleep();
        pauseGame();
      } else {
        gameRef.current?.loop.wake();
        resumeGame();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [isPortrait, pauseGame, resumeGame]);

  useEffect(
    () => () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    },
    [],
  );

  return (
    <main className="game-shell" data-testid="game-shell">
      <ResourceBar />
      <section className="workspace">
        <div className="scene-column">
          <div className="scene-header">
            <div>
              <span>LIVE WORKSPACE</span>
              <strong>외코클 임시 사무실</strong>
            </div>
            <small>{sceneLabel}</small>
          </div>
          <div className="phaser-frame" ref={phaserParentRef} aria-label="Phaser 게임 장면" />
          <TutorialWorkspace />
        </div>
        <CommandPanel />
      </section>
      {activeView === "office" ? <StaffPreview /> : <TutorialProgress />}
      <nav className="mobile-nav" aria-label="주요 메뉴">
        <button type="button" className={activeView === "office" ? "is-active" : ""} disabled={tutorialStep < 10} onClick={() => openView("office")}>홈</button>
        <button type="button" className={activeView === "staff" ? "is-active" : ""} disabled={!unlocks.staff} onClick={() => openView("staff")}>직원</button>
        <button type="button" className={activeView === "trends" ? "is-active" : ""} disabled={!unlocks.trends} onClick={() => openView("trends")}>트렌드</button>
        <button type="button" className={activeView === "facilities" ? "is-active" : ""} disabled={!unlocks.facilities} onClick={() => openView("facilities")}>시설</button>
      </nav>
    </main>
  );
}
