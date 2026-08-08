import type { FacilityGoal } from "../models/Facility";

export const createFirstFacilityGoal = (): FacilityGoal => ({
  id: "goal_first_filming_room_upgrade",
  facilityId: "facility_filming_room_01",
  title: "촬영 공간 2단계 만들기",
  description: "첫 영상의 반응을 이어가기 위해 조명과 방음 장비를 보강하세요.",
  requiredMoney: 6_500,
  unlockConditions: ["첫 인터넷 영상 정산 완료", "일반 스카우트 해금"],
  completed: false,
});
