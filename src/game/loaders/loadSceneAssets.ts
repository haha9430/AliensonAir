import type Phaser from "phaser";
import { ASSET_KEYS, ASSET_PATHS, CHARACTER_TEXTURES } from "./assetManifest";

export function loadOfficeSceneAssets(scene: Phaser.Scene) {
  scene.load.image(ASSET_KEYS.officeHubBackground, ASSET_PATHS.officeHubBackground);
  CHARACTER_TEXTURES.forEach(({ key, path }) => scene.load.image(key, path));
}
