import { expect, test } from "@playwright/test";

test("800px 이상 모바일 가로에서 전체 튜토리얼을 탭으로 완료한다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "새 게임 시작" }).click();
  await expect(page.getByTestId("prologue-cutscene")).toBeVisible();
  await page.getByRole("button", { name: "전체 건너뛰기" }).click();
  await page.getByRole("button", { name: "건너뛰고 후보 선택" }).click();
  await page.getByRole("button", { name: "선택: 모루" }).click();
  await page.getByRole("button", { name: "개인 미팅 준비" }).click();
  await page.getByRole("button", { name: "아이디어 교환" }).click();
  await page.getByRole("button", { name: "똑똑함 +2" }).click();
  await page.getByRole("button", { name: "미팅 진행" }).click();
  await page.getByRole("button", { name: "시즌 트렌드 확인" }).click();
  await page.getByRole("button", { name: "첫 영상 편성하기" }).click();
  await page.getByRole("button", { name: /모루.*선택/ }).click();
  await page.getByRole("button", { name: /점심 메뉴 자동 번역 사고/ }).click();
  await page.getByRole("button", { name: "촬영 시작" }).click();
  await expect(page.getByTestId("settlement-panel")).toBeVisible({ timeout: 7_000 });
  await page.getByRole("button", { name: "정산 반영하고 해금 확인" }).click();
  await page.getByRole("button", { name: "첫 시설 목표 확인" }).click();
  await expect(page.getByTestId("facility-goal-panel")).toBeVisible();
  await expect(page.getByText("기기를 가로로 돌려주세요")).toBeHidden();
});
