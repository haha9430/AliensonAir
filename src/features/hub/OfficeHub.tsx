import type { RefObject } from "react";
import { useFixedDesignScale } from "@/components/layout/useFixedDesignScale";
import { ResourceBar } from "@/features/dashboard/ResourceBar";
import { SystemWorkspace } from "./SystemWorkspace";
import { CurrentObjectivePanel } from "./CurrentObjectivePanel";
import { OfficeZoneAccessibilityLayer } from "./OfficeZoneAccessibilityLayer";
import { OfficeStaffAccessibilityLayer } from "./OfficeStaffAccessibilityLayer";
import { SelectedAlienPanel } from "./SelectedAlienPanel";
import { SystemNavigation } from "./SystemNavigation";
import { ProtagonistAccessibilityLayer } from "./ProtagonistAccessibilityLayer";

interface OfficeHubProps {
  phaserParentRef: RefObject<HTMLDivElement | null>;
  sceneLabel: string;
}

export function OfficeHub({ phaserParentRef, sceneLabel }: OfficeHubProps) {
  const { viewportRef, surfaceStyle } = useFixedDesignScale(1600, 1000);

  return (
    <div className="office-hub-viewport" ref={viewportRef} data-testid="office-hub">
      <div className="office-hub" style={surfaceStyle}>
        <ResourceBar />
        <CurrentObjectivePanel />
        <section className="scene-column" aria-label="외코클 사무실">
          <div className="scene-header">
            <div><span>OFFICE HUB</span><strong>외코클 임시 사무실</strong></div>
            <small>{sceneLabel}</small>
          </div>
          <div className="phaser-stage">
            <div className="phaser-frame" ref={phaserParentRef} aria-label="Phaser 게임 장면" data-scene={sceneLabel} />
            <OfficeZoneAccessibilityLayer />
            <OfficeStaffAccessibilityLayer />
            <ProtagonistAccessibilityLayer />
          </div>
          <SystemWorkspace />
        </section>
        <SelectedAlienPanel />
        <SystemNavigation />
      </div>
    </div>
  );
}
