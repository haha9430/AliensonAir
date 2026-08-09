import rawStaff from "./staff.json";
import rawTrends from "./trends.json";
import rawComedyActs from "./comedyActs.json";
import rawFacilities from "./facilities.json";
import rawPrologueCutscene from "./prologueCutscene.json";
import rawTraits from "./traits.json";
import rawScoutUnlocks from "./scoutUnlocks.json";
import rawScoutContracts from "./scoutContracts.json";
import rawStaffActions from "./staffActions.json";
import rawProtagonist from "./protagonist.json";
import { staffDefinitionsSchema } from "../schemas/staffSchema";
import { trendDefinitionsSchema } from "../schemas/trendSchema";
import { comedyActsSchema } from "../schemas/comedyActSchema";
import { facilitiesSchema } from "../schemas/facilitySchema";
import { cutsceneDefinitionSchema } from "../schemas/cutsceneSchema";
import { traitDefinitionsSchema } from "../schemas/traitSchema";
import { scoutUnlockDefinitionsSchema } from "../schemas/scoutUnlockSchema";
import { scoutContractDefinitionsSchema } from "../schemas/scoutContractSchema";
import { staffActionDefinitionsSchema } from "../schemas/staffActionSchema";
import { protagonistDefinitionSchema } from "../schemas/protagonistSchema";

export const staffDefinitions = staffDefinitionsSchema.parse(rawStaff);
export const trendDefinitions = trendDefinitionsSchema.parse(rawTrends);
export const comedyActDefinitions = comedyActsSchema.parse(rawComedyActs);
export const facilityDefinitions = facilitiesSchema.parse(rawFacilities);
export const prologueCutsceneDefinition = cutsceneDefinitionSchema.parse(rawPrologueCutscene);
export const traitDefinitions = traitDefinitionsSchema.parse(rawTraits);
export const scoutUnlockDefinitions = scoutUnlockDefinitionsSchema.parse(rawScoutUnlocks);
export const scoutContractDefinitions = scoutContractDefinitionsSchema.parse(rawScoutContracts);
export const staffActionDefinitions = staffActionDefinitionsSchema.parse(rawStaffActions);
export const protagonistDefinition = protagonistDefinitionSchema.parse(rawProtagonist);

export const initialContent = {
  staff: staffDefinitions,
  trends: trendDefinitions,
  comedyActs: comedyActDefinitions,
  facilities: facilityDefinitions,
  prologueCutscene: prologueCutsceneDefinition,
  traits: traitDefinitions,
  scoutUnlocks: scoutUnlockDefinitions,
  scoutContracts: scoutContractDefinitions,
  staffActions: staffActionDefinitions,
  protagonist: protagonistDefinition,
} as const;
