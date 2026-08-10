import { CHARACTER_IMAGE_PATHS, RUNTIME_ASSETS, type RuntimeCharacterId } from "@/content/runtimeAssets";

export const ASSET_KEYS = {
  officeHubBackground: "officehub-background",
} as const;

export const ASSET_PATHS = {
  officeHubBackground: RUNTIME_ASSETS.officeBackground,
} as const;

export const getCharacterTextureKey = (id: RuntimeCharacterId | string) => `character-original-${id}`;

export const CHARACTER_TEXTURES = Object.entries(CHARACTER_IMAGE_PATHS).map(([id, path]) => ({
  id: id as RuntimeCharacterId,
  key: getCharacterTextureKey(id),
  path,
}));
