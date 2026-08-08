import Phaser from "phaser";

export type GameEventMap = {
  "scene:ready": { scene: string };
  "scene:error": { scene: string; message: string };
  "performance:start": { performanceId: string; staffName: string; actName: string; score: number };
  "performance:finished": { performanceId: string };
};

type GameEventName = keyof GameEventMap;
type GameEventHandler<K extends GameEventName> = (payload: GameEventMap[K]) => void;

class TypedGameEvents {
  private readonly emitter = new Phaser.Events.EventEmitter();

  emit<K extends GameEventName>(event: K, payload: GameEventMap[K]) {
    this.emitter.emit(event, payload);
  }

  on<K extends GameEventName>(event: K, handler: GameEventHandler<K>) {
    this.emitter.on(event, handler);
  }

  off<K extends GameEventName>(event: K, handler: GameEventHandler<K>) {
    this.emitter.off(event, handler);
  }
}

export const gameEvents = new TypedGameEvents();
