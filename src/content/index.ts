import rawStaff from "./staff.json";
import rawTrends from "./trends.json";
import rawTutorial from "./tutorial.json";
import rawComedyActs from "./comedyActs.json";
import rawFacilities from "./facilities.json";
import rawPrologueCutscene from "./prologueCutscene.json";
import { staffDefinitionsSchema } from "../schemas/staffSchema";
import { trendDefinitionsSchema } from "../schemas/trendSchema";
import { tutorialDefinitionSchema } from "../schemas/tutorialSchema";
import { comedyActsSchema } from "../schemas/comedyActSchema";
import { facilitiesSchema } from "../schemas/facilitySchema";
import { cutsceneDefinitionSchema } from "../schemas/cutsceneSchema";

export const staffDefinitions = staffDefinitionsSchema.parse(rawStaff);
export const trendDefinitions = trendDefinitionsSchema.parse(rawTrends);
export const tutorialDefinition = tutorialDefinitionSchema.parse(rawTutorial);
export const comedyActDefinitions = comedyActsSchema.parse(rawComedyActs);
export const facilityDefinitions = facilitiesSchema.parse(rawFacilities);
export const prologueCutsceneDefinition = cutsceneDefinitionSchema.parse(rawPrologueCutscene);

export const initialContent = {
  staff: staffDefinitions,
  trends: trendDefinitions,
  tutorial: tutorialDefinition,
  comedyActs: comedyActDefinitions,
  facilities: facilityDefinitions,
  prologueCutscene: prologueCutsceneDefinition,
} as const;
