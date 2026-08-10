import Phaser from "phaser";
import type { ProtagonistActivity, ProtagonistAnchorDefinition } from "@/content/protagonistPresentation";
import { gameEvents } from "@/game/bridge/gameEvents";
import { getCharacterTextureKey } from "@/game/loaders/assetManifest";
import { getOfficeCharacterPresentation } from "@/content/runtimeAssets";

export class ProtagonistActor extends Phaser.GameObjects.Container {
  private readonly marker = this.scene.add.graphics();
  private readonly portrait: Phaser.GameObjects.Image;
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
    const presentation = getOfficeCharacterPresentation("character_main");
    const scale = presentation.displayHeight / presentation.crop.height;
    const displayWidth = presentation.displayHeight * presentation.crop.width / presentation.crop.height;
    this.portrait = this.scene.add.image(0, 0, getCharacterTextureKey("character_main"));
    const sourceHeight = this.portrait.height;
    this.portrait
      .setCrop(presentation.crop.x, presentation.crop.y, presentation.crop.width, presentation.crop.height)
      .setScale(scale)
      .setOrigin(0.5, 1);
    const footOffset = (sourceHeight - presentation.crop.y - presentation.crop.height) * scale;
    this.portrait.setY(footOffset);
    this.stateLabel.setY(-(presentation.displayHeight - footOffset + 12));
    this.add([this.marker, this.portrait, this.label, this.stateLabel]);
    this.setSize(Math.max(54, displayWidth + 18), presentation.displayHeight + 28)
      .setInteractive({ useHandCursor: true })
      .setDepth(190 + anchor.y);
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
    this.marker.fillStyle(0x02070c, 0.38).fillEllipse(0, 1, 52, 10);
    if (emphasized) {
      this.marker.lineStyle(2, 0xffd166, 0.95);
      this.marker.strokeEllipse(0, 1, 60, 15);
    }
    this.stateLabel.setText(`대표 · ${this.activity === "planning" ? "기획 중" : this.activity === "shooting" ? "촬영 지휘 중" : "회사 관리 중"}`).setVisible(emphasized || this.activity !== "managing");
  }

  override destroy(fromScene?: boolean) {
    this.scene?.tweens.killTweensOf(this);
    this.removeAllListeners();
    super.destroy(fromScene);
  }
}
