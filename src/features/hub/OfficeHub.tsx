import type { RefObject } from "react";
import { ResourceBar } from "@/features/dashboard/ResourceBar";
import { TutorialWorkspace } from "@/features/tutorial/TutorialWorkspace";
import { CompanySummaryBar } from "./CompanySummaryBar";
import { CurrentObjectivePanel } from "./CurrentObjectivePanel";
import { SystemNavigation } from "./SystemNavigation";

interface OfficeHubProps {
  phaserParentRef: RefObject<HTMLDivElement | null>;
  sceneLabel: string;
}

export function OfficeHub({ phaserParentRef, sceneLabel }: OfficeHubProps) {
  return (
    <div className="office-hub" data-testid="office-hub">
      <ResourceBar />
      <CurrentObjectivePanel />
      <section className="scene-column" aria-label="외코클 사무실">
        <div className="scene-header">
          <div><span>OFFICE HUB</span><strong>외코클 임시 사무실</strong></div>
          <small>{sceneLabel}</small>
        </div>
        <div className="phaser-frame" ref={phaserParentRef} aria-label="Phaser 게임 장면" />
        <TutorialWorkspace />
      </section>
      <SystemNavigation />
      <CompanySummaryBar />
    </div>
  );
}
