import { initialContent } from "../src/content/index";
import { access } from "node:fs/promises";
import { FIRST_GENERAL_SCOUT_ID, INITIAL_CANDIDATE_IDS } from "../src/domain/services/scoutingService";

const ids = [
  ...initialContent.staff.map((staff) => staff.id),
  ...initialContent.trends.map((trend) => trend.id),
  initialContent.tutorial.id,
  ...initialContent.comedyActs.map((act) => act.id),
  ...initialContent.facilities.map((facility) => facility.id),
  initialContent.prologueCutscene.id,
  ...initialContent.prologueCutscene.nodes.map((node) => node.id),
];

if (new Set(ids).size !== ids.length) {
  throw new Error("콘텐츠 ID가 중복되었습니다.");
}

const officialIds = Array.from({ length: 7 }, (_, index) => `character_0${index + 1}`);
if (initialContent.staff.length !== 7 || initialContent.staff.map((staff) => staff.id).join(",") !== officialIds.join(",")) {
  throw new Error("공식 캐릭터 로스터는 character_01~07 순서의 정확히 7명이어야 합니다.");
}

const assetKeys = initialContent.staff.map((staff) => staff.assetKey);
if (new Set(assetKeys).size !== assetKeys.length || initialContent.staff.some((staff) => staff.assetKey !== staff.id)) {
  throw new Error("공식 캐릭터 assetKey는 중복 없이 캐릭터 ID와 일치해야 합니다.");
}

const initialCandidates = initialContent.staff.filter((staff) => staff.availability === "initial_candidate").map((staff) => staff.id);
if (initialCandidates.join(",") !== INITIAL_CANDIDATE_IDS.join(",")) throw new Error("초기 후보는 character_01, 04, 05여야 합니다.");
if (initialContent.staff.filter((staff) => staff.availability === "first_scout").map((staff) => staff.id).join(",") !== FIRST_GENERAL_SCOUT_ID) {
  throw new Error("첫 일반 스카우트 후보는 character_02여야 합니다.");
}
if (initialContent.staff.some((staff) => staff.nameStatus !== "provisional" || staff.balanceStatus !== "provisional")) {
  throw new Error("현재 공식 캐릭터 이름과 초기 밸런스는 모두 provisional이어야 합니다.");
}

await Promise.all(officialIds.map((id) => access(new URL(`../art-source/characters/references/${id}.png`, import.meta.url))));

console.log(`콘텐츠 검증 완료: 직원 ${initialContent.staff.length}명, 트렌드 ${initialContent.trends.length}개, 코너 ${initialContent.comedyActs.length}개, 시설 ${initialContent.facilities.length}개, 튜토리얼 ${initialContent.tutorial.steps.length}단계, 프롤로그 ${initialContent.prologueCutscene.nodes.length}노드`);
