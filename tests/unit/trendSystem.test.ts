import { describe, expect, it } from "vitest";
import { trendDefinitions } from "@/content";
import { calculateEffectiveStats } from "@/domain/systems/trendSystem";

describe("시즌 트렌드", () => {
  it("유효 능력치만 계산하고 기본 능력치를 영구 변경하지 않는다", () => {
    const base = { popularity: 47, humor: 50, charisma: 45 };
    const snapshot = { ...base };
    const result = calculateEffectiveStats(base, { mood: 55, fatigue: 8, confidence: 56, relationship: 20, focus: 2 }, trendDefinitions[0]);
    expect(base).toEqual(snapshot);
    expect(result.base).toEqual(snapshot);
    expect(result.effective).not.toEqual(snapshot);
  });
});
