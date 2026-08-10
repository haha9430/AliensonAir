import Phaser from "phaser";
import { gameEvents, type OfficeZoneSyncState } from "@/game/bridge/gameEvents";
import { ASSET_KEYS } from "@/game/loaders/assetManifest";
import {
  OFFICE_SCENE_HEIGHT,
  OFFICE_SCENE_WIDTH,
  OFFICE_ZONE_DEFINITIONS,
  type OfficeZoneDefinition,
  type OfficeZoneVisualState,
} from "@/content/officeZones";
import { StaffActor } from "@/game/entities/StaffActor";
import type { OfficeStaffPlacement } from "@/domain/models/OfficeStaff";
import { OFFICE_ANCHOR_DEFINITIONS } from "@/content/officeAnchors";
import { getProtagonistAnchor } from "@/content/protagonistPresentation";
import { ProtagonistActor } from "@/game/entities/ProtagonistActor";

interface ZoneView {
  definition: OfficeZoneDefinition;
  hitArea: Phaser.GameObjects.Zone;
  outline: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  hovering: boolean;
  focused: boolean;
}

export class OfficeScene extends Phaser.Scene {
  private readonly zoneViews = new Map<string, ZoneView>();
  private readonly staffActors = new Map<string, StaffActor>();
  private syncState: OfficeZoneSyncState | null = null;
  private debugZones = false;
  private protagonistActor?: ProtagonistActor;

  constructor() {
    super("OfficeScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#050812");
    this.debugZones = import.meta.env.DEV && new URLSearchParams(window.location.search).get("debugZones") === "1";
    this.createBackground();
    this.createZones();
    this.protagonistActor = new ProtagonistActor(this, getProtagonistAnchor("managing"));

    gameEvents.on("performance:start", this.startPerformance);
    gameEvents.on("office-zone:sync", this.syncZones);
    gameEvents.on("office-zone:focus", this.focusZone);
    gameEvents.on("office-staff:layout-sync", this.syncStaffLayout);
    gameEvents.on("office-staff:focus", this.focusStaff);
    gameEvents.on("office-staff:rest", this.playStaffRest);
    gameEvents.on("office-protagonist:sync", this.syncProtagonist);
    gameEvents.on("office-protagonist:focus", this.focusProtagonist);
    if (import.meta.env.DEV) this.input.keyboard?.on("keydown-F8", this.toggleDebugZones);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      gameEvents.off("performance:start", this.startPerformance);
      gameEvents.off("office-zone:sync", this.syncZones);
      gameEvents.off("office-zone:focus", this.focusZone);
      gameEvents.off("office-staff:layout-sync", this.syncStaffLayout);
      gameEvents.off("office-staff:focus", this.focusStaff);
      gameEvents.off("office-staff:rest", this.playStaffRest);
      gameEvents.off("office-protagonist:sync", this.syncProtagonist);
      gameEvents.off("office-protagonist:focus", this.focusProtagonist);
      this.input.keyboard?.off("keydown-F8", this.toggleDebugZones);
      this.zoneViews.clear();
      this.staffActors.forEach((actor) => actor.destroy());
      this.staffActors.clear();
      this.protagonistActor?.destroy();
      this.protagonistActor = undefined;
    });

    gameEvents.emit("scene:ready", { scene: this.scene.key });
  }

  private createBackground() {
    const background = this.add.image(OFFICE_SCENE_WIDTH / 2, OFFICE_SCENE_HEIGHT / 2, ASSET_KEYS.officeHubBackground);
    const scale = Math.min(OFFICE_SCENE_WIDTH / background.width, OFFICE_SCENE_HEIGHT / background.height);
    background.setScale(scale).setDepth(0);
  }

  private createZones() {
    [...OFFICE_ZONE_DEFINITIONS].sort((left, right) => left.priority - right.priority).forEach((definition) => {
      const { x, y, width, height } = definition.bounds;
      const hitArea = this.add.zone(x + width / 2, y + height / 2, width, height).setInteractive({ useHandCursor: true }).setDepth(10 + definition.priority);
      const outline = this.add.graphics().setDepth(8 + definition.priority);
      const label = this.add.text(x + width / 2, y + 12, definition.label, {
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "rgba(7, 19, 35, 0.88)",
        padding: { x: 10, y: 6 },
      }).setOrigin(0.5, 0).setDepth(70 + definition.priority).setVisible(false);

      const view: ZoneView = { definition, hitArea, outline, label, hovering: false, focused: false };
      this.zoneViews.set(definition.id, view);

      hitArea.on(Phaser.Input.Events.POINTER_OVER, () => this.setHover(view, true));
      hitArea.on(Phaser.Input.Events.POINTER_OUT, () => this.setHover(view, false));
      hitArea.on(Phaser.Input.Events.POINTER_UP, () => this.selectZone(view));
      this.renderZone(view);
    });
  }

  private setHover(view: ZoneView, hovering: boolean) {
    view.hovering = hovering;
    view.label.setVisible(this.debugZones || hovering || view.focused);
    this.renderZone(view);
    gameEvents.emit("office-zone:hover", {
      zoneId: view.definition.id,
      target: view.definition.target,
      label: view.definition.label,
      hovering,
    });
  }

  private selectZone(view: ZoneView) {
    gameEvents.emit("office-zone:select", { zoneId: view.definition.id, target: view.definition.target });
    if (view.definition.target === "company-summary") {
      gameEvents.emit("hub-panel:open", { panel: "company-summary", source: "office-zone" });
    } else {
      gameEvents.emit("hub-system:open", { system: view.definition.target, source: "office-zone" });
    }
  }

  private focusZone = ({ zoneId, focused }: { zoneId: OfficeZoneDefinition["id"]; focused: boolean }) => {
    const view = this.zoneViews.get(zoneId);
    if (!view) return;
    view.focused = focused;
    view.label.setVisible(this.debugZones || view.hovering || focused);
    this.renderZone(view);
  };

  private toggleDebugZones = () => {
    if (!import.meta.env.DEV) return;
    this.debugZones = !this.debugZones;
    this.zoneViews.forEach((view) => {
      view.label.setVisible(this.debugZones || view.hovering || view.focused);
      this.renderZone(view);
    });
  };

  private syncZones = (state: OfficeZoneSyncState) => {
    this.syncState = state;
    this.zoneViews.forEach((view) => this.renderZone(view));
  };

  private syncStaffLayout = ({ placements }: { placements: readonly OfficeStaffPlacement[] }) => {
    const visibleIds = new Set(placements.map((placement) => placement.staffId));
    this.staffActors.forEach((actor, staffId) => {
      if (visibleIds.has(staffId)) return;
      actor.destroy();
      this.staffActors.delete(staffId);
    });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    placements.forEach((placement) => {
      const existing = this.staffActors.get(placement.staffId);
      if (existing) existing.sync(placement, reducedMotion);
      else this.staffActors.set(placement.staffId, new StaffActor(this, placement));
    });
  };

  private focusStaff = ({ staffId, focused }: { staffId: string; focused: boolean }) => {
    this.staffActors.get(staffId)?.setFocused(focused);
  };

  private playStaffRest = ({ staffId, staminaRecovered }: { staffId: string; staminaRecovered: number }) => {
    const actor = this.staffActors.get(staffId);
    if (!actor) return;
    const restAnchors = OFFICE_ANCHOR_DEFINITIONS
      .filter((anchor) => anchor.activity === "resting")
      .sort((left, right) => right.priority - left.priority || left.id.localeCompare(right.id));
    if (restAnchors.length === 0) return;
    const index = [...staffId].reduce((value, character) => value + character.charCodeAt(0), 0) % restAnchors.length;
    const anchor = restAnchors[index];
    actor.playRest(
      anchor.x,
      anchor.y,
      staminaRecovered,
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  };

  private syncProtagonist = ({ activity, anchor }: import("@/game/bridge/gameEvents").GameEventMap["office-protagonist:sync"]) => {
    this.protagonistActor?.sync(activity, anchor, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };

  private focusProtagonist = ({ focused }: { focused: boolean }) => this.protagonistActor?.setFocused(focused);

  private getVisualState(view: ZoneView): OfficeZoneVisualState {
    if (!this.syncState) return view.hovering ? "hover" : "default";
    const target = view.definition.target;
    if (target === "company-summary") {
      if (this.syncState.openPanel === "company-summary") return "selected";
      return view.hovering || view.focused ? "hover" : "default";
    }
    if (!this.syncState.unlockedSystems[target]) return "disabled";
    if (this.syncState.workingSystem === target) return "working";
    if (this.syncState.selectedSystem === target) return "selected";
    if (this.syncState.alertSystem === target) return "alert";
    return view.hovering || view.focused ? "hover" : "default";
  }

  private renderZone(view: ZoneView) {
    const state = this.getVisualState(view);
    const styles: Record<OfficeZoneVisualState, { color: number; alpha: number; width: number }> = {
      default: { color: 0xffffff, alpha: 0, width: 0 },
      hover: { color: 0xffd166, alpha: 0.8, width: 3 },
      selected: { color: 0x52f0c3, alpha: 0.95, width: 4 },
      disabled: { color: 0x70818c, alpha: 0.45, width: 2 },
      alert: { color: 0xffb545, alpha: 0.9, width: 4 },
      working: { color: 0xff6687, alpha: 0.95, width: 4 },
    };
    const style = styles[state];
    const { x, y, width, height } = view.definition.bounds;
    view.outline.clear();
    if (this.debugZones) {
      const debugColors = [0x52f0c3, 0x8c74ff, 0xff6687, 0xffbe55, 0x49bfe7];
      const debugColor = debugColors[OFFICE_ZONE_DEFINITIONS.findIndex((zone) => zone.id === view.definition.id)] ?? 0xffffff;
      view.outline.fillStyle(debugColor, 0.18);
      view.outline.fillRoundedRect(x, y, width, height, 18);
      view.outline.lineStyle(3, debugColor, 0.95);
      view.outline.strokeRoundedRect(x, y, width, height, 18);
      view.label.setText(`${view.definition.id}\n${view.definition.label} · P${view.definition.priority}`);
      return;
    }
    view.label.setText(view.definition.label);
    if (style.width > 0) {
      view.outline.lineStyle(style.width, style.color, style.alpha);
      view.outline.strokeRoundedRect(x, y, width, height, 18);
      view.outline.fillStyle(style.color, state === "disabled" ? 0.08 : 0.04);
      view.outline.fillRoundedRect(x, y, width, height, 18);
    }
  }

  private startPerformance = (payload: { performanceId: string; staffId: string; staffName: string; actName: string; score: number }) => {
    this.scene.start("InternetVideoScene", payload);
  };
}
