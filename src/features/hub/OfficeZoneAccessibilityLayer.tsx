import type { CSSProperties } from "react";
import { OFFICE_SCENE_HEIGHT, OFFICE_SCENE_WIDTH, OFFICE_ZONE_DEFINITIONS } from "@/content/officeZones";
import { gameEvents } from "@/game/bridge/gameEvents";
import { useGameStore } from "@/store/gameStore";

export function OfficeZoneAccessibilityLayer() {
  const openSystem = useGameStore((state) => state.openHubSystem);
  const openPanel = useGameStore((state) => state.openHubPanel);

  return (
    <div className="office-zone-accessibility" aria-label="사무실 공간 바로가기">
      {OFFICE_ZONE_DEFINITIONS.map((zone) => {
        const style = {
          left: `${zone.bounds.x / OFFICE_SCENE_WIDTH * 100}%`,
          top: `${zone.bounds.y / OFFICE_SCENE_HEIGHT * 100}%`,
          width: `${zone.bounds.width / OFFICE_SCENE_WIDTH * 100}%`,
          height: `${zone.bounds.height / OFFICE_SCENE_HEIGHT * 100}%`,
        } satisfies CSSProperties;
        const activate = () => zone.target === "company-summary" ? openPanel("company-summary") : openSystem(zone.target);
        return (
          <button
            key={zone.id}
            type="button"
            className="office-zone-accessibility__button"
            style={style}
            data-zone-id={zone.id}
            aria-label={`${zone.label} 열기`}
            onFocus={() => gameEvents.emit("office-zone:focus", { zoneId: zone.id, focused: true })}
            onBlur={() => gameEvents.emit("office-zone:focus", { zoneId: zone.id, focused: false })}
            onKeyDown={(event) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              activate();
            }}
            onClick={activate}
          />
        );
      })}
    </div>
  );
}
