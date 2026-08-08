import { expect, test } from "@playwright/test";

test("프롤로그부터 첫 시설 업그레이드 목표까지 완료하고 새로고침으로 복구한다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "새 게임 시작" }).click();
  await expect(page.getByTestId("prologue-cutscene")).toBeVisible();
  await expect(page.getByTestId("cutscene-scene-1")).toBeVisible();
  await page.getByRole("button", { name: "전체 건너뛰기" }).click();
  await page.getByRole("button", { name: "건너뛰고 후보 선택" }).click();
  await expect(page.getByTestId("scouting-panel")).toBeVisible();
  await page.getByRole("button", { name: "선택: 글림" }).click();
  await expect(page.getByTestId("staff-detail-panel")).toBeVisible();

  await page.reload();
  await expect(page.getByTestId("staff-detail-panel")).toBeVisible();
  await page.getByRole("button", { name: "개인 미팅 준비" }).click();
  await page.getByRole("button", { name: "편안한 잡담" }).click();
  await page.getByRole("button", { name: "몸개그 +2" }).click();
  await page.getByRole("button", { name: "미팅 진행" }).click();
  await expect(page.getByTestId("meeting-result")).toBeVisible();
  await page.getByRole("button", { name: "시즌 트렌드 확인" }).click();
  await page.getByRole("button", { name: "첫 영상 편성하기" }).click();
  await page.getByRole("button", { name: /글림.*선택/ }).click();
  await page.getByRole("button", { name: /출입증은 왜 목에 거나요/ }).click();
  await page.getByRole("button", { name: "촬영 시작" }).click();
  await expect(page.getByTestId("performance-panel")).toBeVisible();
  await expect(page.getByTestId("settlement-panel")).toBeVisible({ timeout: 7_000 });
  await page.getByRole("button", { name: "정산 반영하고 해금 확인" }).click();
  await expect(page.getByTestId("general-scouting-panel")).toBeVisible();
  await page.getByRole("button", { name: "첫 시설 목표 확인" }).click();
  await expect(page.getByTestId("facility-goal-panel")).toContainText("촬영 공간 2단계 만들기");
});
