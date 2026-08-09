import type Phaser from "phaser";
import { ASSET_KEYS, ASSET_PATHS } from "./assetManifest";

export function loadOfficeSceneAssets(scene: Phaser.Scene) {
  scene.load.image(ASSET_KEYS.officeHubBackground, ASSET_PATHS.officeHubBackground);
}
