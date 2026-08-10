import { lazy, Suspense } from "react";
import { TitleScreen } from "@/features/dashboard/TitleScreen";
import { PrologueCutscene } from "@/features/story/PrologueCutscene";
import { useGameStore } from "@/store/gameStore";
import { selectScreen } from "@/store/selectors";

const GameShell = lazy(() => import("./GameShell").then((module) => ({ default: module.GameShell })));

export function AppRouter() {
  const screen = useGameStore(selectScreen);
  const isPlayingPrologue = useGameStore((state) => !state.prologue.completed || state.prologue.replaying);
  if (screen === "title") return <TitleScreen />;
  return isPlayingPrologue ? <PrologueCutscene /> : <Suspense fallback={<div className="boot-loading">사무실을 준비하는 중…</div>}><GameShell /></Suspense>;
}
