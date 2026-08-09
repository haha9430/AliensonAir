export interface CutsceneSettings {
  textSpeed: number;
  autoAdvance: boolean;
  flashIntensity: "off" | "low" | "full";
  crtIntensity: "off" | "low" | "full";
}

const SETTINGS_KEY = "aliens-on-air:cutscene-settings";
const DEFAULT_SETTINGS: CutsceneSettings = { textSpeed: 24, autoAdvance: false, flashIntensity: "low", crtIntensity: "low" };

export const loadCutsceneSettings = (): CutsceneSettings => {
  if (typeof localStorage === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<CutsceneSettings>;
    return {
      textSpeed: [12, 24, 45].includes(parsed.textSpeed ?? -1) ? parsed.textSpeed! : DEFAULT_SETTINGS.textSpeed,
      autoAdvance: typeof parsed.autoAdvance === "boolean" ? parsed.autoAdvance : DEFAULT_SETTINGS.autoAdvance,
      flashIntensity: ["off", "low", "full"].includes(parsed.flashIntensity ?? "") ? parsed.flashIntensity! : DEFAULT_SETTINGS.flashIntensity,
      crtIntensity: ["off", "low", "full"].includes(parsed.crtIntensity ?? "") ? parsed.crtIntensity! : DEFAULT_SETTINGS.crtIntensity,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveCutsceneSettings = (settings: CutsceneSettings) => {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};
