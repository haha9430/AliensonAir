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
  ...initialContent.scoutContracts.map((contract) => contract.id),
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

const traitIds = initialContent.traits.map((trait) => trait.id);
const effectIds = initialContent.traits.flatMap((trait) => trait.effects.map((effect) => effect.id));
if (new Set(traitIds).size !== 7 || new Set(effectIds).size !== effectIds.length) {
  throw new Error("캐릭터 특성 7개와 효과 ID는 중복 없이 정의되어야 합니다.");
}
if (initialContent.staff.some((staff) => staff.traitIds.length !== 1 || !traitIds.includes(staff.traitIds[0]))) {
  throw new Error("모든 공식 캐릭터는 정확히 하나의 등록된 특성을 참조해야 합니다.");
}
if (initialContent.traits.some((trait) => trait.effectStatus !== "provisional")) {
  throw new Error("현재 캐릭터 특성 효과는 모두 provisional이어야 합니다.");
}

const unlockIds = initialContent.scoutUnlocks.map((unlock) => unlock.characterId);
if (unlockIds.join(",") !== officialIds.join(",") || initialContent.scoutUnlocks.some((unlock) => unlock.status !== "provisional")) {
  throw new Error("스카우트 해금 규칙은 공식 7명 순서로 존재하고 모두 provisional이어야 합니다.");
}

const expectedContractCosts = new Map([
  ["initial_character_01", 0], ["initial_character_04", 0], ["initial_character_05", 0],
  ["standard_character_01_return", 15000], ["standard_character_02", 5000],
  ["standard_character_03", 75000], ["standard_character_04_return", 15000],
  ["standard_character_05_return", 15000], ["standard_character_06", 30000],
  ["standard_character_07", 35000],
]);
if (initialContent.scoutContracts.length !== expectedContractCosts.size
  || initialContent.scoutContracts.some((contract) => expectedContractCosts.get(contract.id) !== contract.contractCost)
  || initialContent.scoutContracts.some((contract) => contract.costStatus !== "provisional")) {
  throw new Error("스카우트 계약 10개와 provisional 비용표가 기획 기준과 일치해야 합니다.");
}

const restAction = initialContent.staffActions.find((action) => action.id === "rest");
if (!restAction || restAction.status !== "provisional" || restAction.companyEnergyCost !== 5 || restAction.baseStaminaRecovery !== 20) {
  throw new Error("휴식 행동은 provisional 회사 에너지 5, 기본 체력 회복 20이어야 합니다.");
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

console.log(`콘텐츠 검증 완료: 직원 ${initialContent.staff.length}명, 특성 ${initialContent.traits.length}개, 스카우트 규칙 ${initialContent.scoutUnlocks.length}개, 계약 ${initialContent.scoutContracts.length}개, 직원 행동 ${initialContent.staffActions.length}개, 트렌드 ${initialContent.trends.length}개, 코너 ${initialContent.comedyActs.length}개, 시설 ${initialContent.facilities.length}개, 튜토리얼 ${initialContent.tutorial.steps.length}단계, 프롤로그 ${initialContent.prologueCutscene.nodes.length}노드`);
