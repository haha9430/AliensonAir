import Phaser from "phaser";
import { gameEvents } from "@/game/bridge/gameEvents";

const WIDTH = 1280;
const HEIGHT = 720;

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("PreloadScene");
  }

  preload() {
    // 최종 에셋이 정해지기 전까지 런타임 이미지를 로드하지 않는다.
  }

  create() {
    this.drawOfficePlaceholder();
    gameEvents.on("performance:start", this.startPerformance);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      gameEvents.off("performance:start", this.startPerformance);
    });
    gameEvents.emit("scene:ready", { scene: this.scene.key });
  }

  private startPerformance = (payload: { performanceId: string; staffName: string; actName: string; score: number }) => {
    this.scene.start("InternetVideoScene", payload);
  };

  private drawOfficePlaceholder() {
    const graphics = this.add.graphics();

    graphics.fillGradientStyle(0x071323, 0x0b1f36, 0x162945, 0x091421, 1);
    graphics.fillRect(0, 0, WIDTH, HEIGHT);

    graphics.lineStyle(2, 0x163c59, 0.45);
    for (let x = 0; x <= WIDTH; x += 80) graphics.lineBetween(x, 0, x, HEIGHT);
    for (let y = 0; y <= HEIGHT; y += 80) graphics.lineBetween(0, y, WIDTH, y);

    graphics.fillStyle(0x102d40, 0.96);
    graphics.fillRoundedRect(90, 110, 1100, 500, 28);
    graphics.lineStyle(3, 0x2b7295, 0.8);
    graphics.strokeRoundedRect(90, 110, 1100, 500, 28);

    graphics.fillStyle(0x0c1b29, 1);
    graphics.fillRoundedRect(145, 175, 410, 320, 20);
    graphics.fillRoundedRect(595, 175, 540, 320, 20);

    graphics.fillStyle(0x18d5b0, 0.3);
    graphics.fillRoundedRect(190, 230, 320, 14, 7);
    graphics.fillStyle(0x6d5dfc, 0.25);
    graphics.fillRoundedRect(650, 230, 430, 14, 7);

    [710, 865, 1020].forEach((x, index) => {
      const colors = [0x62f2cb, 0x9b7dff, 0xffb75d];
      graphics.fillStyle(colors[index], 0.9);
      graphics.fillCircle(x, 360, 52);
      graphics.fillStyle(0x071323, 0.9);
      graphics.fillCircle(x - 17, 348, 8);
      graphics.fillCircle(x + 17, 348, 8);
      graphics.lineStyle(4, 0x071323, 0.8);
      graphics.beginPath();
      graphics.arc(x, 372, 20, 0.15, Math.PI - 0.15);
      graphics.strokePath();
    });

    graphics.fillStyle(0x08111d, 0.85);
    graphics.fillRoundedRect(145, 525, 990, 48, 14);
    graphics.fillStyle(0x18d5b0, 0.9);
    graphics.fillRoundedRect(160, 540, 360, 18, 9);

    this.add
      .text(190, 286, "ALIENS\nON AIR", {
        fontFamily: "Arial, sans-serif",
        fontSize: "54px",
        fontStyle: "bold",
        align: "center",
        color: "#bfffee",
        stroke: "#087d8c",
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5);

    this.add.text(145, 70, "외코클 임시 사무실 · PRELOAD SCENE", {
      fontFamily: "Arial, sans-serif",
      fontSize: "22px",
      color: "#8fb7cb",
      letterSpacing: 2,
    });
  }
}
