export type OfficeStaffActivity =
  | "idle"
  | "planning"
  | "meeting"
  | "shooting"
  | "managing"
  | "resting"
  | "away";

export interface OfficeStaffPresentation {
  staffId: string;
  name: string;
  activity: OfficeStaffActivity;
  mood: number;
  staminaCurrent: number;
  staminaMax: number;
  selected: boolean;
}

export interface OfficeStaffPlacement extends OfficeStaffPresentation {
  anchorId: string;
  zoneId: string;
  x: number;
  y: number;
  facing: "left" | "right" | "front" | "back";
}
