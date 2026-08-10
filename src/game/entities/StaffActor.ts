
import Phaser from "phaser";
import type { OfficeStaffActivity, OfficeStaffPlacement } from "@/domain/models/OfficeStaff";
import { getOfficeActivityLabel } from "@/domain/services/officeStaffLayout";
import { gameEvents } from "@/game/bridge/gameEvents";
import { getCharacterTextureKey } from "@/game/loaders/assetManifest";
import { getOfficeCharacterPresentation } from "@/content/runtimeAssets";

const WORKING_ACTIVITIES = new Set<OfficeStaffActivity>(["planning", "meeting", "shooting", "managing", "resting"]);

export class StaffActor extends Phaser.GameObjects.Container {
  readonly staffId: string;

  private readonly marker = this.scene.add.graphics();
  private readonly portrait: Phaser.GameObjects.Image;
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
  private readonly recoveryLabel = this.scene.add.text(0, -98, "", {
    fontFamily: "Arial, sans-serif",
    fontSize: "18px",
    fontStyle: "bold",
    color: "#52f0c3",
    backgroundColor: "rgba(7, 19, 35, 0.92)",
    padding: { x: 7, y: 4 },
  }).setOrigin(0.5).setVisible(false);
  private placement: OfficeStaffPlacement;
  private hovering = false;
  private focused = false;
  private resting = false;
  private actorTopY = -72;
  private restTimer?: Phaser.Time.TimerEvent;

  constructor(scene: Phaser.Scene, placement: OfficeStaffPlacement) {
    super(scene, placement.x, placement.y);
    this.staffId = placement.staffId;
    const presentation = getOfficeCharacterPresentation(this.staffId);
    const scale = presentation.displayHeight / presentation.crop.height;
    const displayWidth = presentation.displayHeight * presentation.crop.width / presentation.crop.height;
    this.portrait = this.scene.add.image(0, 0, getCharacterTextureKey(this.staffId));
    const sourceHeight = this.portrait.height;
    this.portrait
      .setCrop(presentation.crop.x, presentation.crop.y, presentation.crop.width, presentation.crop.height)
      .setScale(scale)
      .setOrigin(0.5, 1);
    const footOffset = (sourceHeight - presentation.crop.y - presentation.crop.height) * scale;
    this.portrait.setY(footOffset);
    this.actorTopY = -(presentation.displayHeight - footOffset);
    this.stateLabel.setY(this.actorTopY - 12);
    this.recoveryLabel.setY(this.actorTopY - 34);
    this.placement = placement;
    this.add([this.marker, this.portrait, this.nameLabel, this.stateLabel, this.recoveryLabel]);
    this.setSize(Math.max(54, displayWidth + 18), presentation.displayHeight + 28)
      .setInteractive({ useHandCursor: true })
      .setDepth(200 + placement.y);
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
    if (this.resting) {
      this.render();
      return;
    }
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

  playRest(x: number, y: number, staminaRecovered: number, reducedMotion: boolean) {
    if (this.resting) return false;
    this.resting = true;
    this.scene.tweens.killTweensOf(this);
    this.restTimer?.remove(false);
    this.recoveryLabel.setText(`체력 +${staminaRecovered}`).setVisible(true);
    this.render();

    const finish = () => {
      this.resting = false;
      this.recoveryLabel.setVisible(false);
      if (reducedMotion) {
        this.setPosition(this.placement.x, this.placement.y).setDepth(200 + this.placement.y);
        this.render();
        return;
      }
      this.scene.tweens.add({
        targets: this,
        x: this.placement.x,
        y: this.placement.y,
        duration: 320,
        ease: "Sine.easeInOut",
        onUpdate: () => this.setDepth(200 + this.y),
        onComplete: () => { this.setDepth(200 + this.placement.y); this.render(); },
      });
    };

    if (reducedMotion) this.setPosition(x, y);
    else this.scene.tweens.add({ targets: this, x, y, duration: 360, ease: "Sine.easeInOut", onUpdate: () => this.setDepth(200 + this.y) });
    this.restTimer = this.scene.time.delayedCall(900, finish);
    return true;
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
    const tired = this.placement.staminaMax > 0
      && this.placement.staminaCurrent / this.placement.staminaMax <= 0.25;
    const working = this.resting || WORKING_ACTIVITIES.has(this.placement.activity);
    const emphasized = this.placement.selected || this.hovering || this.focused;
    this.marker.clear();
    this.marker.fillStyle(0x02070c, 0.38).fillEllipse(0, 1, 52, 10);
    if (emphasized) {
      this.marker.lineStyle(this.placement.selected ? 3 : 2, this.placement.selected ? 0xffd166 : 0xffffff, 0.95);
      this.marker.strokeEllipse(0, 1, 60, 15);
    }
    this.portrait.setAlpha(tired ? 0.72 : 1);
    if (working) this.marker.fillStyle(0xffd166, 1).fillCircle(28, this.actorTopY + 9, 6);
    if (tired) this.marker.lineStyle(3, 0xff6687, 1).strokeEllipse(0, 1, 64, 17);
    this.stateLabel
      .setText(this.resting ? "휴식 중" : `${tired ? "피로 · " : working ? "작업 · " : ""}${getOfficeActivityLabel(this.placement.activity)}`)
      .setVisible(emphasized || working || tired);
  }

  override destroy(fromScene?: boolean) {
    this.scene?.tweens.killTweensOf(this);
    this.restTimer?.remove(false);
    this.removeAllListeners();
    super.destroy(fromScene);
  }
}
