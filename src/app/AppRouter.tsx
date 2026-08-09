import { TitleScreen } from "@/features/dashboard/TitleScreen";
import { PrologueCutscene } from "@/features/story/PrologueCutscene";
import { useGameStore } from "@/store/gameStore";
import { selectScreen } from "@/store/selectors";
import { GameShell } from "./GameShell";

export function AppRouter() {
  const screen = useGameStore(selectScreen);
  const isPlayingPrologue = useGameStore((state) => !state.prologue.completed || state.prologue.replaying);
  if (screen === "title") return <TitleScreen />;
  return isPlayingPrologue ? <PrologueCutscene /> : <GameShell />;
}
