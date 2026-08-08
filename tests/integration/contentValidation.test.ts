import { describe, expect, it } from "vitest";
import { initialContent } from "@/content";

describe("초기 콘텐츠", () => {
  it("직원 3명, 첫 트렌드, 10단계 튜토리얼을 검증한다", () => {
    expect(initialContent.staff).toHaveLength(3);
    expect(initialContent.trends).toHaveLength(1);
    expect(initialContent.tutorial.steps.map((step) => step.order)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
  });

  it("초기 직원 정의에 고정 역할을 두지 않는다", () => {
    initialContent.staff.forEach((staff) => {
      expect("role" in staff).toBe(false);
    });
  });

  it("프롤로그 컷신이 장면 1부터 6까지 순서대로 연결된다", () => {
    const cutscene = initialContent.prologueCutscene;
    const nodesById = new Map(cutscene.nodes.map((node) => [node.id, node]));
    const visitedScenes: number[] = [];
    const visitedNodes = new Set<string>();
    let nodeId: string | null = cutscene.firstNodeId;

    while (nodeId) {
      expect(visitedNodes.has(nodeId)).toBe(false);
      visitedNodes.add(nodeId);
      const node = nodesById.get(nodeId);
      expect(node).toBeDefined();
      if (!node) break;
      visitedScenes.push(node.sceneNumber);
      nodeId = node.nextNodeId;
    }

    expect([...new Set(visitedScenes)]).toEqual([1, 2, 3, 4, 5, 6]);
    expect(visitedNodes.size).toBe(cutscene.nodes.length);
    expect(cutscene.nodes.at(-1)?.text).toBe("외계인 코미디 제작사 — 외코클, 영업 시작!");
  });
});
