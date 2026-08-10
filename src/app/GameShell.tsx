import { useCallback, useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import { createPhaserConfig } from "@/game/config/phaserConfig";
import { gameEvents } from "@/game/bridge/gameEvents";
import { useGameStore } from "@/store/gameStore";
import { OfficeHub } from "@/features/hub/OfficeHub";
import { staffDefinitions, comedyActDefinitions } from "@/content";
import type { HubSystem } from "@/domain/models/GameState";
import { getHubSystemAccess, HUB_SYSTEMS } from "@/store/hubNavigation";
import { getProtagonistAnchor, type ProtagonistActivity } from "@/content/protagonistPresentation";
import { useOfficeStaffLayout } from "@/features/hub/useOfficeStaffLayout";

const portraitQuery = "(orientation: portrait) and (max-width: 1024px)";

export function GameShell() {
  const phaserParentRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const pauseGame = useGameStore((state) => state.pauseGame);
  const resumeGame = useGameStore((state) => state.resumeGame);
  const [isPortrait, setIsPortrait] = useState(() => window.matchMedia(portraitQuery).matches);
  const [sceneLabel, setSceneLabel] = useState("장면 준비 중");
  const plan = useGameStore((state) => state.performancePlan);
  const result = useGameStore((state) => state.performanceResult);
  const finishPerformance = useGameStore((state) => state.finishPerformance);
  const activeView = useGameStore((state) => state.activeView);
  const selectedSystem = useGameStore((state) => state.hub.selectedSystem);
  const openPanel = useGameStore((state) => state.hub.openPanel);
  const openHubSystem = useGameStore((state) => state.openHubSystem);
  const openHubPanel = useGameStore((state) => state.openHubPanel);
  const closeHubPanel = useGameStore((state) => state.closeHubPanel);
  const selectStaff = useGameStore((state) => state.selectStaff);
  const officeStaffLayout = useOfficeStaffLayout();
  const performanceStartedRef = useRef<string | null>(null);
  const panelHistoryRef = useRef(false);

  const syncSceneInput = useCallback(() => {
    if (gameRef.current) gameRef.current.input.enabled = !openPanel;
    const officeScene = gameRef.current?.scene.getScene("OfficeScene");
    if (officeScene) officeScene.input.enabled = !openPanel;
  }, [openPanel]);

  const startPerformanceScene = useCallback(() => {
    if (activeView !== "performance" || !plan || !result || performanceStartedRef.current === plan.id) return;
    if (!gameRef.current?.scene.isActive("OfficeScene")) return;
    const staff = staffDefinitions.find((item) => item.id === plan.performerIds[0]);
    const act = comedyActDefinitions.find((item) => item.id === plan.actIds[0]);
    if (!staff || !act) return;
    performanceStartedRef.current = plan.id;
    gameEvents.emit("performance:start", { performanceId: plan.id, staffId: staff.id, staffName: staff.name, actName: act.name, score: Math.round((result.laughter + result.quality + result.stability + result.buzz) / 4) });
  }, [activeView, plan, result]);

  const syncOfficeZones = useCallback(() => {
    const unlockedSystems = Object.fromEntries(
      HUB_SYSTEMS.map((system) => [system, getHubSystemAccess(system).unlocked]),
    ) as Record<HubSystem, boolean>;
    gameEvents.emit("office-zone:sync", {
      selectedSystem,
      unlockedSystems,
      alertSystem: null,
      workingSystem: activeView === "performance" ? "filming" : null,
      openPanel,
    });
  }, [activeView, openPanel, selectedSystem]);

  const syncProtagonist = useCallback(() => {
    const activity: ProtagonistActivity = activeView === "performance" || selectedSystem === "filming"
      ? "shooting"
      : selectedSystem === "planning" ? "planning" : "managing";
    const anchor = getProtagonistAnchor(activity);
    gameEvents.emit("office-protagonist:sync", { activity, anchor });
  }, [activeView, selectedSystem]);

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
        syncSceneInput();
        syncOfficeZones();
        syncOfficeStaff();
        syncProtagonist();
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
    const handleProtagonistSelect = () => openHubPanel("company-summary");
    gameEvents.on("scene:ready", handleReady);
    gameEvents.on("performance:finished", handleFinished);
    gameEvents.on("hub-system:open", handleHubSystemOpen);
    gameEvents.on("hub-panel:open", handleHubPanelOpen);
    gameEvents.on("office-staff:select", handleStaffSelect);
    gameEvents.on("office-protagonist:select", handleProtagonistSelect);
    return () => {
      gameEvents.off("scene:ready", handleReady);
      gameEvents.off("performance:finished", handleFinished);
      gameEvents.off("hub-system:open", handleHubSystemOpen);
      gameEvents.off("hub-panel:open", handleHubPanelOpen);
      gameEvents.off("office-staff:select", handleStaffSelect);
      gameEvents.off("office-protagonist:select", handleProtagonistSelect);
    };
  }, [finishPerformance, openHubPanel, openHubSystem, selectStaff, startPerformanceScene, syncOfficeStaff, syncOfficeZones, syncProtagonist, syncSceneInput]);

  useEffect(() => { startPerformanceScene(); }, [startPerformanceScene]);
  useEffect(() => { syncOfficeZones(); }, [syncOfficeZones]);
  useEffect(() => { syncSceneInput(); }, [syncSceneInput]);
  useEffect(() => { syncOfficeStaff(); }, [syncOfficeStaff]);
  useEffect(() => { syncProtagonist(); }, [syncProtagonist]);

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
    let bootTimer: number | null = null;
    if (isPortrait || !phaserParentRef.current) {
      gameRef.current?.destroy(true);
      gameRef.current = null;
      pauseGame();
      return;
    }

    if (!gameRef.current) {
      const parent = phaserParentRef.current;
      bootTimer = window.setTimeout(() => {
        if (!gameRef.current && parent.isConnected) {
          gameRef.current = new Phaser.Game(createPhaserConfig(parent));
        }
      }, 50);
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
    return () => {
      if (bootTimer !== null) window.clearTimeout(bootTimer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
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
