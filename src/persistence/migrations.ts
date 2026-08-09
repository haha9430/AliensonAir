import { saveEnvelopeSchema, saveEnvelopeV1Schema } from "@/schemas/saveSchema";

const hubPanels = new Set([
  "scouting",
  "staff-detail",
  "personal-meeting",
  "trend",
  "performance-planning",
  "filming",
  "settlement",
  "general-scouting",
  "facility",
  "company-summary",
  "shop",
]);

export const migrateLegacyHubNavigation = (value: unknown) => {
  if (typeof value !== "object" || value === null) return undefined;

  const legacy = value as Record<string, unknown>;
  const openPanel = typeof legacy.openPanel === "string" && hubPanels.has(legacy.openPanel)
    ? legacy.openPanel
    : null;
  const legacySystem = legacy.selectedSystem;
  const selectedSystem = legacySystem === "information"
    ? openPanel === "staff-detail" ? "staff" : null
    : ["planning", "filming", "staff", "actions", "shop"].includes(String(legacySystem))
      ? legacySystem
      : null;

  return {
    selectedSystem,
    openPanel,
    objectiveCollapsed: legacy.objectiveCollapsed === true,
    notice: typeof legacy.notice === "string" ? legacy.notice : null,
  };
};

const normalizeCurrentEnvelope = (input: unknown) => {
  if (typeof input !== "object" || input === null) return input;
  const envelope = input as Record<string, unknown>;
  if (typeof envelope.gameState !== "object" || envelope.gameState === null) return input;
  const gameState = envelope.gameState as Record<string, unknown>;
  const hub = migrateLegacyHubNavigation(gameState.hub);
  return {
    ...envelope,
    gameState: {
      ...gameState,
      ...(hub ? { hub } : {}),
    },
  };
};

export const migrateSaveEnvelope = (input: unknown) => {
  const version = typeof input === "object" && input !== null && "version" in input ? input.version : undefined;

  if (version === 2) return saveEnvelopeSchema.parse(normalizeCurrentEnvelope(input));
  if (version !== 1) throw new Error(`지원하지 않는 세이브 버전입니다: ${String(version)}`);

  const legacy = saveEnvelopeV1Schema.parse(input);
  const tutorialStarted = legacy.gameState.tutorialStep >= 2;

  return saveEnvelopeSchema.parse({
    ...legacy,
    version: 2,
    gameState: {
      ...legacy.gameState,
      prologue: tutorialStarted
        ? {
            currentScene: 6,
            currentNodeId: null,
            completed: true,
            skipped: false,
            companyFounded: true,
            startingFundsGranted: true,
          }
        : {
            currentScene: 1,
            currentNodeId: "prologue_01_city_news",
            completed: false,
            skipped: false,
            companyFounded: false,
            startingFundsGranted: legacy.gameState.company.money > 0,
          },
    },
  });
};
