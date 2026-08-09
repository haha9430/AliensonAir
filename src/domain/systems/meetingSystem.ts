import type { MeetingResult } from "../models/GameState";
import type { StaffState } from "../models/Staff";
import type { StatKey } from "../models/StaffStats";
import { applyStatGrowth } from "./statGrowthSystem";

export const MEETING_ACTIVITIES = {
  casual_chat: {
    id: "casual_chat",
    name: "편안한 잡담",
    description: "지구 생활의 어려움을 듣고 긴장을 풀어줍니다.",
    focusCost: 1,
    moodChange: 8,
    confidenceChange: 3,
    relationshipChange: 6,
  },
  rehearsal_feedback: {
    id: "rehearsal_feedback",
    name: "짧은 리허설",
    description: "작은 시도를 함께 점검하며 무대 자신감을 키웁니다.",
    focusCost: 2,
    moodChange: -2,
    confidenceChange: 9,
    relationshipChange: 4,
  },
  idea_exchange: {
    id: "idea_exchange",
    name: "아이디어 교환",
    description: "서로의 문화에서 웃음이 될 소재를 찾아봅니다.",
    focusCost: 2,
    moodChange: 4,
    confidenceChange: 5,
    relationshipChange: 8,
  },
} as const;

export type MeetingActivityId = keyof typeof MEETING_ACTIVITIES;

const clamp = (value: number) => Math.max(0, Math.min(100, value));

export const conductMeeting = (
  staff: StaffState,
  activityId: MeetingActivityId,
  growthStat: StatKey,
  modifyResult?: (result: MeetingResult) => MeetingResult,
): { staff: StaffState; result: MeetingResult } => {
  const activity = MEETING_ACTIVITIES[activityId];
  if (staff.condition.focus < activity.focusCost) throw new Error("집중도가 부족합니다.");

  const baseResult: MeetingResult = {
    activityId,
    growthStat,
    focusCost: activity.focusCost,
    statGain: 2,
    moodChange: activity.moodChange,
    confidenceChange: activity.confidenceChange,
    relationshipChange: activity.relationshipChange,
    modifiers: [],
  };
  const result = modifyResult ? modifyResult(baseResult) : baseResult;

  return {
    result,
    staff: {
      ...staff,
      baseStats: applyStatGrowth(staff.baseStats, growthStat, result.statGain),
      condition: {
        ...staff.condition,
        focus: staff.condition.focus - activity.focusCost,
        mood: clamp(staff.condition.mood + activity.moodChange),
        confidence: clamp(staff.condition.confidence + activity.confidenceChange),
        relationship: clamp(staff.condition.relationship + activity.relationshipChange),
      },
    },
  };
};
