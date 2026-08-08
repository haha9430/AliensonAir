import { useEffect, type ReactNode } from "react";
import { useGameStore } from "@/store/gameStore";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const hydrated = useGameStore((state) => state.hydrated);
  const hydrateFromAutosave = useGameStore((state) => state.hydrateFromAutosave);

  useEffect(() => {
    void hydrateFromAutosave();
  }, [hydrateFromAutosave]);

  if (!hydrated) return <div className="boot-loading">저장 데이터를 확인하는 중…</div>;
  return children;
}
