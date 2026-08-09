import { describe, expect, it } from "vitest";
import { traitDefinitions } from "@/content";
import type { PerformanceResult } from "@/domain/models/Performance";
import type { TraitDefinition } from "@/domain/models/Trait";
import {
  applyMeetingTraitModifiers,
  applyPerformanceTraitModifiers,
  applyTraitStatModifiers,
  getTraitsByIds,
} from "@/domain/services/traitSystem";
import { calculateEffectiveStats } from "@/domain/systems/trendSystem";
import { trendDefinitions } from "@/content";

const context = { contentTags: ["reaction"], performerCount: 1, expectedRange: { min: 40, max: 55 } };
const baseResult: PerformanceResult = {
  performanceId: "test",
  seed: 1,
  expectedRange: context.expectedRange,
  laughter: 50,
  quality: 50,
  stability: 50,
  buzz: 50,
  fanConversion: 50,
  revenue: 100,
  fansGained: 100,
  reputationGained: 2,
  companyExperienceGained: 20,
  staffExperienceGained: 20,
  fatigueChange: 20,
  moodChange: 2,
  causes: [],
  modifiers: [],
  settlementApplied: false,
};

describe("캐릭터 특성 계산", () => {
  it("특성이 없으면 기본값과 빈 breakdown을 유지한다", () => {
    expect(applyTraitStatModifiers({ popularity: 50, humor: 50, charisma: 50 }, [], context)).toEqual({
      stats: { popularity: 50, humor: 50, charisma: 50 },
      modifiers: [],
    });
  });

  it("단일 특성을 적용하고 breakdown의 최종값과 실제 값을 일치시킨다", () => {
    const traits = getTraitsByIds(["trait_trend_sense"], traitDefinitions);
    const result = applyTraitStatModifiers({ popularity: 48, humor: 50, charisma: 42 }, traits, context);
    expect(result.stats.humor).toBe(54);
    expect(result.modifiers).toMatchObject([{ sourceId: "trait_trend_sense", before: 50, after: 54 }]);
    expect(result.modifiers.at(-1)?.after).toBe(result.stats.humor);
  });

  it("여러 modifier를 priority 순서로 적용하고 마지막에 clamp·반올림한다", () => {
    const traits: TraitDefinition[] = [{
      id: "trait_test",
      name: "테스트",
      description: "테스트",
      effectStatus: "provisional",
      deferredEffectDescriptions: [],
      effects: [
        { id: "effect_second", trigger: "effective_stats", condition: { type: "always" }, target: "stat.humor", scope: "self", operation: "multiply", value: 1.5, priority: 20, uiDescription: "곱", implementationStatus: "active" },
        { id: "effect_first", trigger: "effective_stats", condition: { type: "always" }, target: "stat.humor", scope: "self", operation: "add", value: 10, priority: 10, uiDescription: "합", implementationStatus: "active" },
      ],
    }];
    const result = applyTraitStatModifiers({ popularity: 1, humor: 63, charisma: 2 }, traits, context);
    expect(result.stats.humor).toBe(100);
    expect(result.modifiers.map((modifier) => [modifier.before, modifier.after])).toEqual([[63, 73], [73, 100]]);
  });

  it("체력 부족 상태에서도 특성→트렌드→컨디션 순서를 결정론적으로 유지한다", () => {
    const traits = getTraitsByIds(["trait_on_site_adaptation"], traitDefinitions);
    const input = [{ popularity: 20, humor: 60, charisma: 60 }, { mood: 50, fatigue: 60, confidence: 50, relationship: 10, focus: 3 }, trendDefinitions[0], traits] as const;
    const first = calculateEffectiveStats(...input);
    const second = calculateEffectiveStats(...input);
    expect(first).toEqual(second);
    expect(first.modifiers[0]).toMatchObject({ target: "stat.popularity", before: 20, after: 25 });
    expect(first.effective.popularity).toBeLessThan(25);
  });

  it("지원형 특성은 2인 이상에서 자신과 팀원 대상 피로에만 적용된다", () => {
    const support = getTraitsByIds(["trait_mood_buffer"], traitDefinitions);
    expect(applyPerformanceTraitModifiers(baseResult, [{ staffId: "character_06", traits: support }], context).fatigueChange).toBe(20);
    const teamContext = { ...context, performerCount: 2 };
    const result = applyPerformanceTraitModifiers(baseResult, [
      { staffId: "character_06", traits: support },
      { staffId: "character_01", traits: [] },
    ], teamContext);
    expect(result.fatigueChange).toBe(18);
    expect(result.modifiers[0]).toMatchObject({ sourceId: "trait_mood_buffer", before: 20, after: 18 });
  });

  it("장단점과 성장 특성을 실제 공연 결과에 함께 기록한다", () => {
    const star = getTraitsByIds(["trait_star_aura"], traitDefinitions);
    const late = getTraitsByIds(["trait_late_bloomer"], traitDefinitions);
    const result = applyPerformanceTraitModifiers(baseResult, [
      { staffId: "character_03", traits: star },
      { staffId: "character_07", traits: late },
    ], { ...context, performerCount: 2 });
    expect(result.fatigueChange).toBe(22);
    expect(result.staffExperienceGained).toBe(23);
    expect(result.modifiers.map((modifier) => modifier.sourceId)).toEqual(["trait_late_bloomer", "trait_star_aura"]);
  });

  it("회복형 특성은 긍정적인 미팅 기분 변화만 보정한다", () => {
    const recovery = getTraitsByIds(["trait_photosynthesis_recovery"], traitDefinitions);
    const positive = applyMeetingTraitModifiers({ activityId: "chat", growthStat: "humor", focusCost: 1, statGain: 2, moodChange: 8, confidenceChange: 3, relationshipChange: 2, modifiers: [] }, recovery, context);
    const negative = applyMeetingTraitModifiers({ ...positive, moodChange: -2, modifiers: [] }, recovery, context);
    expect(positive.moodChange).toBe(9);
    expect(negative.moodChange).toBe(-2);
  });
});

