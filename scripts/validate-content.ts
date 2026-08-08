import { initialContent } from "../src/content/index";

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

const meetingEventIds = new Set(initialContent.staff.flatMap((staff) => staff.meetingEventIds));
if (meetingEventIds.size !== initialContent.staff.length) throw new Error("각 직원은 고유 미팅 이벤트 ID를 가져야 합니다.");

console.log(`콘텐츠 검증 완료: 직원 ${initialContent.staff.length}명, 트렌드 ${initialContent.trends.length}개, 코너 ${initialContent.comedyActs.length}개, 시설 ${initialContent.facilities.length}개, 튜토리얼 ${initialContent.tutorial.steps.length}단계, 프롤로그 ${initialContent.prologueCutscene.nodes.length}노드`);
