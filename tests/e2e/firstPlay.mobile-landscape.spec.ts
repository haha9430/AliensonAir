import { expect, test } from "@playwright/test";

test("800×360 모바일 가로에서 터치로 프롤로그를 건너뛰고 창립 멤버와 메뉴를 이용한다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "새 게임 시작" }).tap();
  await page.getByRole("button", { name: "전체 건너뛰기" }).tap();
  await page.getByRole("button", { name: "건너뛰고 시작" }).tap();
  await expect(page.getByText("기기를 가로로 돌려주세요")).toBeHidden();
  await expect(page.getByTestId("office-hub")).toBeVisible();
  const menu = page.getByRole("navigation", { name: "시스템 메뉴" });
  await expect(menu.getByRole("button")).toHaveCount(5);
  const founder = page.locator('[data-staff-id="character_04"]');
  await founder.tap({ force: true });
  await expect(founder).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("selected-alien-panel")).toContainText("헤드폰 젤리형");
  await menu.getByRole("button", { name: /^행동/ }).tap();
  await expect(page.getByTestId("rest-action-panel")).toBeVisible();
  await page.getByRole("button", { name: "시스템 패널 닫기" }).tap();
  await expect(page.getByTestId("system-panel")).toBeHidden();
});
