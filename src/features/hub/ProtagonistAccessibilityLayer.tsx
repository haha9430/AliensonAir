import type { CSSProperties } from "react";
import { getProtagonistAnchor, type ProtagonistActivity } from "@/content/protagonistPresentation";
import { OFFICE_SCENE_HEIGHT, OFFICE_SCENE_WIDTH } from "@/content/officeZones";
import { gameEvents } from "@/game/bridge/gameEvents";
import { useGameStore } from "@/store/gameStore";

export function ProtagonistAccessibilityLayer() {
  const activeView = useGameStore((state) => state.activeView);
  const selectedSystem = useGameStore((state) => state.hub.selectedSystem);
  const activity: ProtagonistActivity = activeView === "performance" || selectedSystem === "filming"
    ? "shooting"
    : selectedSystem === "planning" ? "planning" : "managing";
  const anchor = getProtagonistAnchor(activity);
  const style = {
    left: `${anchor.x / OFFICE_SCENE_WIDTH * 100}%`,
    top: `${anchor.y / OFFICE_SCENE_HEIGHT * 100}%`,
  } satisfies CSSProperties;
  const label = activity === "planning" ? "기획 중" : activity === "shooting" ? "촬영 지휘 중" : "회사 관리 중";
  const activate = () => gameEvents.emit("office-protagonist:select", { source: "accessibility" });

  return (
    <div className="office-protagonist-accessibility" aria-label="인간 프로듀서">
      <button
        type="button"
        style={style}
        aria-label={`인간 프로듀서, ${label}, 회사 현황 열기`}
        onFocus={() => gameEvents.emit("office-protagonist:focus", { focused: true })}
        onBlur={() => gameEvents.emit("office-protagonist:focus", { focused: false })}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          activate();
        }}
        onClick={activate}
      />
    </div>
  );
}
