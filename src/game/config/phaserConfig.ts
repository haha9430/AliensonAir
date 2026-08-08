import Phaser from "phaser";
import { BootScene } from "@/game/scenes/BootScene";
import { PreloadScene } from "@/game/scenes/PreloadScene";
import { InternetVideoScene } from "@/game/scenes/InternetVideoScene";

export const createPhaserConfig = (parent: HTMLElement): Phaser.Types.Core.GameConfig => ({
  type: Phaser.CANVAS,
  parent,
  width: 1280,
  height: 720,
  backgroundColor: "#071323",
  transparent: false,
  antialias: true,
  render: {
    pixelArt: false,
    roundPixels: true,
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720,
  },
  scene: [BootScene, PreloadScene, InternetVideoScene],
});
