import Phaser from "phaser";
import { gameEvents } from "@/game/bridge/gameEvents";
import { getCharacterTextureKey } from "@/game/loaders/assetManifest";

interface PerformanceSceneData {
  performanceId: string;
  staffId: string;
  staffName: string;
  actName: string;
  score: number;
}

export class InternetVideoScene extends Phaser.Scene {
  constructor() {
    super("InternetVideoScene");
  }

  create(data: PerformanceSceneData) {
    const graphics = this.add.graphics();
    graphics.fillGradientStyle(0x071323, 0x10243a, 0x28183d, 0x071323, 1).fillRect(0, 0, 1280, 720);
    graphics.fillStyle(0x101d2b).fillRoundedRect(120, 100, 1040, 520, 26);
    graphics.lineStyle(4, 0xff6687, 0.8).strokeRoundedRect(120, 100, 1040, 520, 26);
    graphics.fillStyle(0x1b3145).fillRect(190, 180, 900, 330);
    const performer = this.add.image(640, 350, getCharacterTextureKey(data.staffId)).setDisplaySize(430, 287).setAlpha(0);
    this.tweens.add({ targets: performer, alpha: 1, duration: 520, ease: "Sine.easeOut" });
    const record = this.add.text(170, 130, "● REC", { fontFamily: "Arial", fontSize: "28px", color: "#ff6687", fontStyle: "bold" });
    this.tweens.add({ targets: record, alpha: 0.25, duration: 450, yoyo: true, repeat: -1 });
    this.add.text(640, 550, `${data.staffName} · ${data.actName}`, { fontFamily: "Arial", fontSize: "28px", color: "#effcff" }).setOrigin(0.5);
    const cue = this.add.text(640, 70, "직원 등장", { fontFamily: "Arial", fontSize: "30px", color: "#52f0c3", fontStyle: "bold" }).setOrigin(0.5);
    const cues = ["촬영 시작", "코너 진행", "시청자 반응 상승", "촬영 종료"];
    cues.forEach((text, index) => this.time.delayedCall(650 * (index + 1), () => cue.setText(text)));
    this.time.delayedCall(3_250, () => {
      cue.setText(`완료 · ${data.score}점`);
      gameEvents.emit("performance:finished", { performanceId: data.performanceId });
      this.scene.start("OfficeScene");
    });
    gameEvents.emit("scene:ready", { scene: this.scene.key });
  }
}
