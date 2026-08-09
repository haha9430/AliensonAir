import type { CSSProperties } from "react";
import { OFFICE_SCENE_HEIGHT, OFFICE_SCENE_WIDTH } from "@/content/officeZones";
import { getOfficeActivityLabel } from "@/domain/services/officeStaffLayout";
import { gameEvents } from "@/game/bridge/gameEvents";
import { useGameStore } from "@/store/gameStore";
import { useOfficeStaffLayout } from "./useOfficeStaffLayout";

export function OfficeStaffAccessibilityLayer() {
  const placements = useOfficeStaffLayout();
  const selectStaff = useGameStore((state) => state.selectStaff);

  return (
    <div className="office-staff-accessibility" aria-label="사무실 직원 선택">
      {placements.map((staff) => {
        const style = {
          left: `${staff.x / OFFICE_SCENE_WIDTH * 100}%`,
          top: `${staff.y / OFFICE_SCENE_HEIGHT * 100}%`,
        } satisfies CSSProperties;
        const activate = () => selectStaff(staff.staffId);
        return (
          <button
            key={staff.staffId}
            type="button"
            className="office-staff-accessibility__button"
            style={style}
            data-staff-id={staff.staffId}
            aria-label={`${staff.name}, ${getOfficeActivityLabel(staff.activity)}, 선택`}
            aria-pressed={staff.selected}
            onFocus={() => gameEvents.emit("office-staff:focus", { staffId: staff.staffId, focused: true })}
            onBlur={() => gameEvents.emit("office-staff:focus", { staffId: staff.staffId, focused: false })}
            onPointerUp={(event) => {
              if (event.pointerType !== "touch") return;
              event.preventDefault();
              activate();
            }}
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
