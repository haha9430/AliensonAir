import { useCallback, useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import { createPhaserConfig } from "@/game/config/phaserConfig";
import { gameEvents } from "@/game/bridge/gameEvents";
import { useGameStore } from "@/store/gameStore";
import { OfficeHub } from "@/features/hub/OfficeHub";
import { staffDefinitions, comedyActDefinitions } from "@/content";
import type { HubSystem } from "@/domain/models/GameState";
import { getHubSystemAccess, HUB_SYSTEMS, TUTORIAL_TARGET_SYSTEM } from "@/store/hubNavigation";
import { useOfficeStaffLayout } from "@/features/hub/useOfficeStaffLayout";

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
  const selectedSystem = useGameStore((state) => state.hub.selectedSystem);
  const openPanel = useGameStore((state) => state.hub.openPanel);
  const openHubSystem = useGameStore((state) => state.openHubSystem);
  const openHubPanel = useGameStore((state) => state.openHubPanel);
  const closeHubPanel = useGameStore((state) => state.closeHubPanel);
  const selectStaff = useGameStore((state) => state.selectStaff);
  const officeStaffLayout = useOfficeStaffLayout();
  const performanceStartedRef = useRef<string | null>(null);
  const panelHistoryRef = useRef(false);

  const startPerformanceScene = useCallback(() => {
    if (activeView !== "performance" || tutorialStep !== 7 || !plan || !result || performanceStartedRef.current === plan.id) return;
    if (!gameRef.current?.scene.isActive("OfficeScene")) return;
    const staff = staffDefinitions.find((item) => item.id === plan.performerIds[0]);
    const act = comedyActDefinitions.find((item) => item.id === plan.actIds[0]);
    if (!staff || !act) return;
    performanceStartedRef.current = plan.id;
    gameEvents.emit("performance:start", { performanceId: plan.id, staffName: staff.name, actName: act.name, score: Math.round((result.laughter + result.quality + result.stability + result.buzz) / 4) });
  }, [activeView, plan, result, tutorialStep]);

  const syncOfficeZones = useCallback(() => {
    const unlockedSystems = Object.fromEntries(
      HUB_SYSTEMS.map((system) => [system, getHubSystemAccess({ tutorialStep, unlocks }, system).unlocked]),
    ) as Record<HubSystem, boolean>;
    const tutorialComplete = tutorialStep === 10 && activeView === "office";
    gameEvents.emit("office-zone:sync", {
      selectedSystem,
      unlockedSystems,
      alertSystem: tutorialComplete ? null : (TUTORIAL_TARGET_SYSTEM[tutorialStep] ?? null),
      workingSystem: activeView === "performance" ? "filming" : null,
      openPanel,
    });
  }, [activeView, openPanel, selectedSystem, tutorialStep, unlocks]);

  const syncOfficeStaff = useCallback(() => {
    gameEvents.emit("office-staff:layout-sync", { placements: officeStaffLayout });
  }, [officeStaffLayout]);

  useEffect(() => {
    const media = window.matchMedia(portraitQuery);
    const handleOrientation = () => setIsPortrait(media.matches);
    media.addEventListener("change", handleOrientation);
    return () => media.removeEventListener("change", handleOrientation);
  }, []);

  useEffect(() => {
    const handleReady = ({ scene }: { scene: string }) => {
      setSceneLabel(scene);
      if (scene === "OfficeScene") {
        syncOfficeZones();
        syncOfficeStaff();
        startPerformanceScene();
      }
    };
    const handleFinished = () => {
      performanceStartedRef.current = null;
      finishPerformance();
    };
    const handleHubSystemOpen = ({ system }: { system: HubSystem; source: "office-zone" }) => openHubSystem(system);
    const handleHubPanelOpen = ({ panel }: { panel: "company-summary"; source: "office-zone" }) => openHubPanel(panel);
    const handleStaffSelect = ({ staffId }: { staffId: string; source: "office-actor" }) => selectStaff(staffId);
    gameEvents.on("scene:ready", handleReady);
    gameEvents.on("performance:finished", handleFinished);
    gameEvents.on("hub-system:open", handleHubSystemOpen);
    gameEvents.on("hub-panel:open", handleHubPanelOpen);
    gameEvents.on("office-staff:select", handleStaffSelect);
    return () => {
      gameEvents.off("scene:ready", handleReady);
      gameEvents.off("performance:finished", handleFinished);
      gameEvents.off("hub-system:open", handleHubSystemOpen);
      gameEvents.off("hub-panel:open", handleHubPanelOpen);
      gameEvents.off("office-staff:select", handleStaffSelect);
    };
  }, [finishPerformance, openHubPanel, openHubSystem, selectStaff, startPerformanceScene, syncOfficeStaff, syncOfficeZones]);

  useEffect(() => { startPerformanceScene(); }, [startPerformanceScene]);
  useEffect(() => { syncOfficeZones(); }, [syncOfficeZones]);
  useEffect(() => { syncOfficeStaff(); }, [syncOfficeStaff]);

  useEffect(() => {
    if (activeView !== "office" || !gameRef.current) return;
    const activeScene = gameRef.current.scene.getScenes(true)[0];
    if (activeScene && !["OfficeScene", "PreloadScene", "BootScene"].includes(activeScene.scene.key)) {
      gameRef.current.scene.start("OfficeScene");
      performanceStartedRef.current = null;
    }
  }, [activeView]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !openPanel) return;
      event.preventDefault();
      closeHubPanel();
    };
    const handlePopState = () => {
      if (useGameStore.getState().hub.openPanel) closeHubPanel();
    };
    window.addEventListener("keydown", handleEscape);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("keydown", handleEscape);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [closeHubPanel, openPanel]);

  useEffect(() => {
    if (openPanel && !panelHistoryRef.current) {
      window.history.pushState({ ...(window.history.state ?? {}), officeHubPanel: true }, "");
      panelHistoryRef.current = true;
      return;
    }
    if (!openPanel && panelHistoryRef.current) {
      const state = { ...(window.history.state ?? {}) };
      Reflect.deleteProperty(state, "officeHubPanel");
      window.history.replaceState(state, "");
      panelHistoryRef.current = false;
    }
  }, [openPanel]);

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
      <OfficeHub phaserParentRef={phaserParentRef} sceneLabel={sceneLabel} />
    </main>
  );
}
