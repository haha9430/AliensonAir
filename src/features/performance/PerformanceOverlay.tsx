import { comedyActDefinitions, staffDefinitions } from "@/content";
import { useGameStore } from "@/store/gameStore";

export function PerformanceOverlay() {
  const plan = useGameStore((state) => state.performancePlan);
  const staff = staffDefinitions.find((item) => item.id === plan?.performerIds[0]);
  const act = comedyActDefinitions.find((item) => item.id === plan?.actIds[0]);
  return <div className="performance-overlay" data-testid="performance-panel"><span className="recording-dot" /> 자동 촬영 중 · {staff?.name} · {act?.name}</div>;
}
