const CHARACTER_IDS = [
  "character_main",
  "character_01",
  "character_02",
  "character_03",
  "character_04",
  "character_05",
  "character_06",
  "character_07",
] as const;

const publicAsset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;

export type RuntimeCharacterId = (typeof CHARACTER_IDS)[number];

interface OfficeCharacterPresentation {
  crop: { x: number; y: number; width: number; height: number };
  displayHeight: number;
}

/**
 * The source illustrations include generous transparent margins. Office actors
 * use the visible sprite bounds so that their feet, hit area, and labels align
 * with the room instead of shrinking the character into a landscape rectangle.
 */
export const OFFICE_CHARACTER_PRESENTATION: Record<RuntimeCharacterId, OfficeCharacterPresentation> = {
  character_01: { crop: { x: 552, y: 128, width: 428, height: 704 }, displayHeight: 168 },
  character_02: { crop: { x: 600, y: 196, width: 324, height: 588 }, displayHeight: 80 },
  character_03: { crop: { x: 572, y: 88, width: 396, height: 792 }, displayHeight: 88 },
  character_04: { crop: { x: 540, y: 240, width: 476, height: 504 }, displayHeight: 72 },
  character_05: { crop: { x: 580, y: 124, width: 376, height: 728 }, displayHeight: 174 },
  character_06: { crop: { x: 496, y: 244, width: 552, height: 520 }, displayHeight: 72 },
  character_07: { crop: { x: 492, y: 216, width: 572, height: 560 }, displayHeight: 74 },
  character_main: { crop: { x: 636, y: 48, width: 364, height: 884 }, displayHeight: 212.8 },
};

export function getOfficeCharacterPresentation(id: string) {
  return OFFICE_CHARACTER_PRESENTATION[id as RuntimeCharacterId] ?? OFFICE_CHARACTER_PRESENTATION.character_01;
}

export const RUNTIME_ASSETS = {
  officeBackground: publicAsset("assets/backgrounds/officehub/officehub_background.png"),
  titleBackground: publicAsset("assets/ui/start/screen_start_background_02.png"),
  ui: {
    logo: publicAsset("assets/ui/game/ui_logo_aliens_on_air.png"),
    settings: publicAsset("assets/ui/game/ui_icon_settings.png"),
    skip: publicAsset("assets/ui/game/ui_icon_skip.png"),
    badge: {
      complete: publicAsset("assets/ui/game/ui_badge_complete.png"),
      new: publicAsset("assets/ui/game/ui_badge_new.png"),
      warning: publicAsset("assets/ui/game/ui_badge_warning.png"),
    },
    close: publicAsset("assets/ui/game/ui_icon_close.png"),
    button: {
      primary: publicAsset("assets/ui/game/ui_button_primary.png"),
      secondary: publicAsset("assets/ui/game/ui_button_secondary.png"),
      danger: publicAsset("assets/ui/game/ui_button_danger.png"),
      disabled: publicAsset("assets/ui/game/ui_button_disabled.png"),
    },
    navState: {
      selected: publicAsset("assets/ui/game/ui_nav_selected.png"),
      alert: publicAsset("assets/ui/game/ui_nav_alert.png"),
      locked: publicAsset("assets/ui/game/ui_nav_locked.png"),
    },
    modalFrame: publicAsset("assets/ui/game/ui_system_modal_frame.png"),
    nav: {
      planning: publicAsset("assets/ui/game/ui_nav_planning.png"),
      filming: publicAsset("assets/ui/game/ui_nav_filming.png"),
      staff: publicAsset("assets/ui/game/ui_nav_staff.png"),
      actions: publicAsset("assets/ui/game/ui_nav_actions.png"),
      shop: publicAsset("assets/ui/game/ui_nav_shop.png"),
    },
  },
} as const;

export const CHARACTER_IMAGE_PATHS = Object.fromEntries(
  CHARACTER_IDS.map((id) => [id, publicAsset(`assets/characters/original/${id}.png`)]),
) as Record<RuntimeCharacterId, string>;

export function getCharacterImagePath(id: string) {
  const path = CHARACTER_IMAGE_PATHS[id as RuntimeCharacterId];
  if (!path && import.meta.env.DEV) throw new Error(`공식 캐릭터 런타임 에셋이 등록되지 않았습니다: ${id}`);
  return path ?? "";
}

export const getPrologueImagePath = (cutNumber: number) =>
  publicAsset(`assets/cutscenes/prologue/${cutNumber}.png`);
