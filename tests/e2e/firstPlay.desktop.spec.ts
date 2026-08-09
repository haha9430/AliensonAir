import { expect, test, type Page } from "@playwright/test";

async function enterFounderDayOne(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "새 게임 시작" }).click();
  await page.getByRole("button", { name: "전체 건너뛰기" }).click();
  await page.getByRole("button", { name: "건너뛰고 시작" }).click();
  await expect(page.getByTestId("office-hub")).toBeVisible();
}

test("Day 1에서 강제 단계 없이 시스템을 자유롭게 열고 첫 업로드 후 스카우트를 해금한다", async ({ page }) => {
  await enterFounderDayOne(page);
  const menu = page.getByRole("navigation", { name: "시스템 메뉴" });
  for (const label of ["외계인", "행동", "촬영"]) {
    await menu.getByRole("button", { name: new RegExp(`^${label}`) }).click();
    await expect(page.getByTestId("system-panel")).toBeVisible();
    await page.getByRole("button", { name: "시스템 패널 닫기" }).click();
  }
  await menu.getByRole("button", { name: /^기획/ }).click();
  await page.getByRole("button", { name: "출연 선택: 헤드폰 젤리형" }).click();
  await page.getByRole("button", { name: /출입증은 왜 목에 거나요/ }).click();
  await expect(page.getByRole("button", { name: "편성 저장" })).toBeEnabled();
  await page.getByRole("button", { name: "편성 저장" }).press("Enter");
  await menu.getByRole("button", { name: /^촬영/ }).click();
  await expect(page.getByRole("heading", { name: "외계인의 지구 첫 출근!" })).toBeVisible();
  await page.getByRole("button", { name: "인터넷 영상 촬영 시작" }).press("Enter");
  await expect(page.getByTestId("settlement-panel")).toBeVisible({ timeout: 12_000 });
  await page.getByRole("button", { name: "정산 반영" }).press("Enter");
  await expect(page.getByRole("button", { name: "정산 반영 완료" })).toBeDisabled();
  await menu.getByRole("button", { name: /^외계인/ }).click();
  await page.getByTestId("system-panel").getByRole("button", { name: "스카우트" }).click();
  await expect(page.getByTestId("general-scouting-panel")).toBeVisible();
  await expect(page.locator('[data-character-id="character_02"]')).toHaveAttribute("data-unlocked", "true");
  await page.reload();
  await expect(page.getByTestId("office-hub")).toBeVisible();
  for (const id of ["character_01", "character_04", "character_05"]) await expect(page.locator(`[data-staff-id="${id}"]`)).toBeVisible();
  await menu.getByRole("button", { name: /^외계인/ }).click();
  await page.getByTestId("system-panel").getByRole("button", { name: "스카우트" }).click();
  await expect(page.locator('[data-character-id="character_02"]')).toHaveAttribute("data-unlocked", "true");
});

test("키보드로 창립 멤버를 선택해도 직원 정보와 선택 상태가 동기화된다", async ({ page }) => {
  await enterFounderDayOne(page);
  const founder = page.locator('[data-staff-id="character_05"]');
  await founder.focus();
  await founder.press("Space");
  await expect(founder).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("selected-alien-panel")).toContainText("촉각 청년형");
});
