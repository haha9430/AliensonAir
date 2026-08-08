import { saveEnvelopeSchema, saveEnvelopeV1Schema } from "@/schemas/saveSchema";

export const migrateSaveEnvelope = (input: unknown) => {
  const version = typeof input === "object" && input !== null && "version" in input ? input.version : undefined;

  if (version === 2) return saveEnvelopeSchema.parse(input);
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
