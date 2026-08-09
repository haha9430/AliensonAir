import { describe, expect, it } from "vitest";
import { initialContent } from "@/content";
import { FOUNDER_STAFF_IDS } from "@/domain/services/founderBootstrap";

describe("콘텐츠 검증", () => {
  it("공식 직원 7명과 창립 멤버 3명을 구분한다", () => {
    expect(initialContent.staff.map((staff) => staff.id)).toEqual(Array.from({ length: 7 }, (_, index) => `character_0${index + 1}`));
    expect(initialContent.staff.filter((staff) => staff.availability === "founder").map((staff) => staff.id)).toEqual([...FOUNDER_STAFF_IDS]);
  });

  it("창립 멤버는 스카우트 해금·계약 콘텐츠에 포함하지 않는다", () => {
    expect(initialContent.scoutUnlocks.map((rule) => rule.characterId)).toEqual(["character_02", "character_03", "character_06", "character_07"]);
    expect(initialContent.scoutContracts.map((contract) => contract.characterId)).toEqual(["character_02", "character_03", "character_06", "character_07"]);
  });

  it("프롤로그는 연결된 16컷이며 마지막 컷만 시작 입력을 가진다", () => {
    expect(initialContent.prologueCutscene.cuts).toHaveLength(16);
    initialContent.prologueCutscene.cuts.forEach((cut, index) => {
      expect(cut.cutNumber).toBe(index + 1);
      expect(index === 15 ? cut.nextCutId : cut.nextCutId).toBe(index === 15 ? null : initialContent.prologueCutscene.cuts[index + 1].id);
    });
    expect(initialContent.prologueCutscene.cuts[15].startPrompt).toBe(true);
  });

  it("인간 주인공은 별도 player_producer 정의다", () => {
    expect(initialContent.protagonist).toMatchObject({ id: "character_main", role: "player_producer" });
    expect(initialContent.staff.some((staff) => staff.id === initialContent.protagonist.id)).toBe(false);
  });
});
