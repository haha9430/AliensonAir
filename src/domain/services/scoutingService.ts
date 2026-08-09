
import type { StaffDefinition } from "../../schemas/staffSchema";

export const INITIAL_CANDIDATE_IDS = ["character_01", "character_04", "character_05"] as const;
export const FIRST_GENERAL_SCOUT_ID = "character_02" as const;

export const getInitialCandidateDefinitions = (definitions: readonly StaffDefinition[]) => {
  const byId = new Map(definitions.map((definition) => [definition.id, definition]));
  return INITIAL_CANDIDATE_IDS.flatMap((id) => {
    const definition = byId.get(id);
    return definition ? [definition] : [];
  });
};

export const getFirstGeneralScoutCandidates = (
  definitions: readonly StaffDefinition[],
  hiredIds: readonly string[],
) => definitions.filter((definition) =>
  definition.id === FIRST_GENERAL_SCOUT_ID &&
  definition.availability === "first_scout" &&
  !hiredIds.includes(definition.id),
);
