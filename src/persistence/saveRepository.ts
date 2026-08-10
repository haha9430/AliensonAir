import type { GameState } from "@/domain/models/GameState";
import { saveEnvelopeSchema } from "@/schemas/saveSchema";
import { AUTOSAVE_STORE, openGameDatabase } from "./database";
import { migrateSaveEnvelope } from "./migrations";

export type PersistedGameState = Omit<GameState, "saveStatus" | "hydrated" | "hub"> & {
  hub?: GameState["hub"];
};

const AUTOSAVE_ID = "autosave_tutorial";
let autosaveMutationQueue: Promise<void> = Promise.resolve();

const enqueueAutosaveMutation = (mutation: () => Promise<void>) => {
  const next = autosaveMutationQueue.then(mutation, mutation);
  autosaveMutationQueue = next.catch(() => undefined);
  return next;
};

export const toPersistedGameState = (state: GameState): PersistedGameState => {
  const persisted = { ...state };
  Reflect.deleteProperty(persisted, "saveStatus");
  Reflect.deleteProperty(persisted, "hydrated");
  Reflect.deleteProperty(persisted, "hub");
  return persisted as PersistedGameState;
};

export const saveAutosave = async (state: GameState) => {
  const snapshot = toPersistedGameState(state);
  return enqueueAutosaveMutation(async () => {
    const database = await openGameDatabase();
    const now = new Date().toISOString();
    const previous = await loadAutosaveEnvelope();
    const envelope = saveEnvelopeSchema.parse({
      version: 6,
      slotId: AUTOSAVE_ID,
      createdAt: previous?.createdAt ?? now,
      savedAt: now,
      playTimeSeconds: 0,
      buildVersion: import.meta.env.VITE_BUILD_VERSION ?? "development",
      gameState: snapshot,
    });

    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(AUTOSAVE_STORE, "readwrite");
      transaction.objectStore(AUTOSAVE_STORE).put(envelope);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("자동 저장에 실패했습니다."));
    });
  });
};

const loadAutosaveEnvelope = async () => {
  const database = await openGameDatabase();
  return new Promise<ReturnType<typeof saveEnvelopeSchema.parse> | null>((resolve, reject) => {
    const request = database.transaction(AUTOSAVE_STORE, "readonly").objectStore(AUTOSAVE_STORE).get(AUTOSAVE_ID);
    request.onsuccess = () => resolve(request.result ? migrateSaveEnvelope(request.result) : null);
    request.onerror = () => reject(request.error ?? new Error("자동 저장을 불러올 수 없습니다."));
  });
};

export const loadAutosave = async (): Promise<PersistedGameState | null> => {
  const envelope = await loadAutosaveEnvelope();
  return envelope?.gameState as PersistedGameState | null;
};

export const clearAutosave = async () => {
  return enqueueAutosaveMutation(async () => {
    const database = await openGameDatabase();
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(AUTOSAVE_STORE, "readwrite");
      transaction.objectStore(AUTOSAVE_STORE).delete(AUTOSAVE_ID);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("자동 저장을 삭제할 수 없습니다."));
    });
  });
};
