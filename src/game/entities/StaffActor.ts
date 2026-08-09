
import Phaser from "phaser";
import type { OfficeStaffActivity, OfficeStaffPlacement } from "@/domain/models/OfficeStaff";
import { getOfficeActivityLabel } from "@/domain/services/officeStaffLayout";
import { gameEvents } from "@/game/bridge/gameEvents";

const WORKING_ACTIVITIES = new Set<OfficeStaffActivity>(["planning", "meeting", "shooting", "managing"]);

function stableMarkerColor(staffId: string) {
  const palette = [0x52f0c3, 0x8c74ff, 0xffbe55, 0x49bfe7, 0xff6687];
  const hash = [...staffId].reduce((value, character) => ((value * 31) + character.charCodeAt(0)) >>> 0, 0);
  return palette[hash % palette.length];
}

export class StaffActor extends Phaser.GameObjects.Container {
  readonly staffId: string;

  private readonly marker = this.scene.add.graphics();
  private readonly nameLabel = this.scene.add.text(0, 7, "", {
    fontFamily: "Arial, sans-serif",
    fontSize: "15px",
    fontStyle: "bold",
    color: "#ffffff",
    backgroundColor: "rgba(7, 19, 35, 0.9)",
    padding: { x: 6, y: 3 },
  }).setOrigin(0.5, 0);
  private readonly stateLabel = this.scene.add.text(0, -72, "", {
    fontFamily: "Arial, sans-serif",
    fontSize: "12px",
    color: "#ffffff",
    backgroundColor: "rgba(7, 19, 35, 0.88)",
    padding: { x: 5, y: 2 },
  }).setOrigin(0.5, 0.5);
  private placement: OfficeStaffPlacement;
  private hovering = false;
  private focused = false;

  constructor(scene: Phaser.Scene, placement: OfficeStaffPlacement) {
    super(scene, placement.x, placement.y);
    this.staffId = placement.staffId;
    this.placement = placement;
    this.add([this.marker, this.nameLabel, this.stateLabel]);
    this.setSize(64, 88).setInteractive({ useHandCursor: true }).setDepth(200 + placement.y);
    this.nameLabel.setText(placement.name);
    this.bindInput();
    this.render();
    scene.add.existing(this);
  }

  sync(placement: OfficeStaffPlacement, reducedMotion: boolean) {
    const moved = this.placement.anchorId !== placement.anchorId;
    this.placement = placement;
    this.nameLabel.setText(placement.name);
    this.scene.tweens.killTweensOf(this);
    if (moved && !reducedMotion) {
      this.scene.tweens.add({
        targets: this,
        x: placement.x,
        y: placement.y,
        duration: 420,
        ease: "Sine.easeInOut",
        onUpdate: () => this.setDepth(200 + this.y),
        onComplete: () => this.setDepth(200 + placement.y),
      });
    } else {
      this.setPosition(placement.x, placement.y).setDepth(200 + placement.y);
    }
    this.render();
  }

  setFocused(focused: boolean) {
    this.focused = focused;
    this.render();
  }

  private bindInput() {
    this.on(Phaser.Input.Events.POINTER_OVER, () => {
      this.hovering = true;
      this.render();
      gameEvents.emit("office-staff:hover", { staffId: this.staffId, hovering: true });
    });
    this.on(Phaser.Input.Events.POINTER_OUT, () => {
      this.hovering = false;
      this.render();
      gameEvents.emit("office-staff:hover", { staffId: this.staffId, hovering: false });
    });
    this.on(Phaser.Input.Events.POINTER_UP, () => {
      gameEvents.emit("office-staff:select", { staffId: this.staffId, source: "office-actor" });
    });
  }

  private render() {
    const color = stableMarkerColor(this.staffId);
    const tired = this.placement.staminaMax > 0
      && this.placement.staminaCurrent / this.placement.staminaMax <= 0.25;
    const working = WORKING_ACTIVITIES.has(this.placement.activity);
    const emphasized = this.placement.selected || this.hovering || this.focused;
    this.marker.clear();
    this.marker.fillStyle(0x02070c, 0.45).fillEllipse(0, 0, 48, 14);
    this.marker.lineStyle(this.placement.selected ? 5 : emphasized ? 3 : 2, this.placement.selected ? 0xffd166 : 0xffffff, emphasized ? 1 : 0.7);
    this.marker.fillStyle(tired ? 0x65727a : color, 0.95).fillCircle(0, -31, 24);
    this.marker.strokeCircle(0, -31, 24);
    this.marker.fillStyle(0x071323, 0.9).fillCircle(-8, -35, 3).fillCircle(8, -35, 3);
    if (working) this.marker.fillStyle(0xffd166, 1).fillCircle(21, -55, 8);
    if (tired) this.marker.lineStyle(3, 0xff6687, 1).lineBetween(-9, -23, 9, -23);
    this.stateLabel
      .setText(`${tired ? "피로 · " : working ? "작업 · " : ""}${getOfficeActivityLabel(this.placement.activity)}`)
      .setVisible(emphasized || working || tired);
  }

  override destroy(fromScene?: boolean) {
    this.scene?.tweens.killTweensOf(this);
    this.removeAllListeners();
    super.destroy(fromScene);
  }
}
