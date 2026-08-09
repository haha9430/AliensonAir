import { describe, expect, it } from "vitest";
import { staffDefinitions } from "@/content";
import { getFirstGeneralScoutCandidates, getInitialCandidateDefinitions } from "@/domain/services/scoutingService";

describe("공식 캐릭터 스카우트", () => {
  it("첫 후보를 01, 04, 05 순서로 제공한다", () => {
    expect(getInitialCandidateDefinitions(staffDefinitions).map((staff) => staff.id)).toEqual([
      "character_01", "character_04", "character_05",
    ]);
  });

  it("첫 일반 스카우트에는 미고용 character_02만 제공한다", () => {
    expect(getFirstGeneralScoutCandidates(staffDefinitions, ["character_01"]).map((staff) => staff.id)).toEqual(["character_02"]);
    expect(getFirstGeneralScoutCandidates(staffDefinitions, ["character_02"])).toEqual([]);
  });

  it("중반·후반 캐릭터는 미확정 해금 전 후보에서 제외한다", () => {
    const candidates = getFirstGeneralScoutCandidates(staffDefinitions, []);
    expect(candidates.some((staff) => ["character_03", "character_06", "character_07"].includes(staff.id))).toBe(false);
  });
});
