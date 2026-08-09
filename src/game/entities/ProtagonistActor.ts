import Phaser from "phaser";
import type { ProtagonistActivity, ProtagonistAnchorDefinition } from "@/content/protagonistPresentation";
import { gameEvents } from "@/game/bridge/gameEvents";

export class ProtagonistActor extends Phaser.GameObjects.Container {
  private readonly marker = this.scene.add.graphics();
  private readonly label = this.scene.add.text(0, 8, "인간 프로듀서", {
    fontFamily: "Arial, sans-serif",
    fontSize: "14px",
    fontStyle: "bold",
    color: "#fff4dd",
    backgroundColor: "rgba(43, 27, 19, 0.9)",
    padding: { x: 7, y: 3 },
  }).setOrigin(0.5, 0);
  private readonly stateLabel = this.scene.add.text(0, -82, "대표 · 관리 중", {
    fontFamily: "Arial, sans-serif",
    fontSize: "12px",
    color: "#fff4dd",
    backgroundColor: "rgba(43, 27, 19, 0.88)",
    padding: { x: 6, y: 3 },
  }).setOrigin(0.5).setVisible(false);
  private activity: ProtagonistActivity = "managing";
  private focused = false;
  private hovering = false;

  constructor(scene: Phaser.Scene, anchor: ProtagonistAnchorDefinition) {
    super(scene, anchor.x, anchor.y);
    this.add([this.marker, this.label, this.stateLabel]);
    this.setSize(70, 96).setInteractive({ useHandCursor: true }).setDepth(190 + anchor.y);
    this.on(Phaser.Input.Events.POINTER_OVER, () => { this.hovering = true; this.render(); });
    this.on(Phaser.Input.Events.POINTER_OUT, () => { this.hovering = false; this.render(); });
    this.on(Phaser.Input.Events.POINTER_UP, () => gameEvents.emit("office-protagonist:select", { source: "office-actor" }));
    this.render();
    scene.add.existing(this);
  }

  sync(activity: ProtagonistActivity, anchor: ProtagonistAnchorDefinition, reducedMotion: boolean) {
    this.activity = activity;
    this.scene.tweens.killTweensOf(this);
    if (reducedMotion) this.setPosition(anchor.x, anchor.y).setDepth(190 + anchor.y);
    else this.scene.tweens.add({ targets: this, x: anchor.x, y: anchor.y, duration: 420, ease: "Sine.easeInOut", onUpdate: () => this.setDepth(190 + this.y) });
    this.render();
  }

  setFocused(focused: boolean) {
    this.focused = focused;
    this.render();
  }

  private render() {
    const emphasized = this.focused || this.hovering;
    this.marker.clear();
    this.marker.fillStyle(0x02070c, 0.45).fillEllipse(0, 0, 52, 15);
    this.marker.lineStyle(emphasized ? 4 : 2, emphasized ? 0xffd166 : 0xfff4dd, 1);
    this.marker.fillStyle(0x8b5a36, 1).fillRoundedRect(-22, -61, 44, 54, 12);
    this.marker.strokeRoundedRect(-22, -61, 44, 54, 12);
    this.marker.fillStyle(0xd8b07a, 1).fillCircle(0, -68, 18);
    this.marker.fillStyle(0xa92f3d, 1).fillTriangle(-4, -49, 4, -49, 0, -27);
    this.stateLabel.setText(`대표 · ${this.activity === "planning" ? "기획 중" : this.activity === "shooting" ? "촬영 지휘 중" : "회사 관리 중"}`).setVisible(emphasized || this.activity !== "managing");
  }

  override destroy(fromScene?: boolean) {
    this.scene?.tweens.killTweensOf(this);
    this.removeAllListeners();
    super.destroy(fromScene);
  }
}
