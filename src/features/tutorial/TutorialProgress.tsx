import { tutorialDefinition } from "@/content";
import { useGameStore } from "@/store/gameStore";

export function TutorialProgress() {
  const step = useGameStore((state) => state.tutorialStep);
  const current = tutorialDefinition.steps[step - 1];
  return <section className="tutorial-progress" aria-label="튜토리얼 진행"><div><span>TUTORIAL</span><strong>{step} / 10</strong></div><div><strong>{current.title}</strong><small>{current.description}</small></div><div className="progress-track"><i style={{ width: `${step * 10}%` }} /></div></section>;
}
