import type { HubPanel, HubSystem } from "@/domain/models/GameState";
import type { OfficeZoneId, OfficeZoneTarget } from "@/content/officeZones";
import type { OfficeStaffPlacement } from "@/domain/models/OfficeStaff";

export interface OfficeZoneSyncState {
  selectedSystem: HubSystem | null;
  unlockedSystems: Record<HubSystem, boolean>;
  alertSystem: HubSystem | null;
  workingSystem: HubSystem | null;
  openPanel: HubPanel;
}

export type GameEventMap = {
  "scene:ready": { scene: string };
  "scene:error": { scene: string; message: string };
  "performance:start": { performanceId: string; staffName: string; actName: string; score: number };
  "performance:finished": { performanceId: string };
  "office-zone:hover": { zoneId: OfficeZoneId; target: OfficeZoneTarget; label: string; hovering: boolean };
  "office-zone:focus": { zoneId: OfficeZoneId; focused: boolean };
  "office-zone:select": { zoneId: OfficeZoneId; target: OfficeZoneTarget };
  "office-zone:sync": OfficeZoneSyncState;
  "hub-system:open": { system: HubSystem; source: "office-zone" };
  "hub-panel:open": { panel: "company-summary"; source: "office-zone" };
  "office-staff:hover": { staffId: string; hovering: boolean };
  "office-staff:focus": { staffId: string; focused: boolean };
  "office-staff:select": { staffId: string; source: "office-actor" };
  "office-staff:layout-sync": { placements: readonly OfficeStaffPlacement[] };
  "office-staff:rest": { staffId: string; staminaRecovered: number };
};

type GameEventName = keyof GameEventMap;
type GameEventHandler<K extends GameEventName> = (payload: GameEventMap[K]) => void;

class TypedGameEvents {
  private readonly handlers = new Map<GameEventName, Set<(payload: unknown) => void>>();

  emit<K extends GameEventName>(event: K, payload: GameEventMap[K]) {
    this.handlers.get(event)?.forEach((handler) => handler(payload));
  }

  on<K extends GameEventName>(event: K, handler: GameEventHandler<K>) {
    const handlers = this.handlers.get(event) ?? new Set<(payload: unknown) => void>();
    handlers.add(handler as (payload: unknown) => void);
    this.handlers.set(event, handlers);
  }

  off<K extends GameEventName>(event: K, handler: GameEventHandler<K>) {
    const handlers = this.handlers.get(event);
    handlers?.delete(handler as (payload: unknown) => void);
    if (handlers?.size === 0) this.handlers.delete(event);
  }
}

export const gameEvents = new TypedGameEvents();
