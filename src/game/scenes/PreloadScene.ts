import Phaser from "phaser";
import { loadOfficeSceneAssets } from "@/game/loaders/loadSceneAssets";

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("PreloadScene");
  }

  preload() {
    loadOfficeSceneAssets(this);
  }

  create() {
    this.scene.start("OfficeScene");
  }
}
