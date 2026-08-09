import { expect, test, type Locator, type Page } from "@playwright/test";

async function clickScenePoint(page: Page, canvas: Locator, x: number, y: number) {
  const box = await canvas.boundingBox();
  if (!box) throw new Error("OfficeScene canvas를 찾을 수 없습니다.");
  await page.mouse.click(box.x + box.width * (x / 1280), box.y + box.height * (y / 720));
}

async function enterOffice(page: Page) {
  await page.goto("/?debugZones=1");
  await page.getByRole("button", { name: "새 게임 시작" }).click();
  await page.getByRole("button", { name: "전체 건너뛰기" }).click();
  await page.getByRole("button", { name: "건너뛰고 시작" }).click();
}

test("Office 구역과 하단 메뉴가 같은 자유형 시스템 패널을 연다", async ({ page }) => {
  await enterOffice(page);
  const frame = page.getByLabel("Phaser 게임 장면");
  await expect(frame).toHaveAttribute("data-scene", "OfficeScene");
  const canvas = frame.locator("canvas");
  await clickScenePoint(page, canvas, 240, 490);
  await expect(page.getByTestId("scheduling-panel")).toBeVisible();
  await page.getByRole("button", { name: "시스템 패널 닫기" }).click();
  await page.getByRole("button", { name: "회의 공간 열기" }).press("Enter");
  await expect(page.getByTestId("staff-detail-panel")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("system-panel")).toBeHidden();
});

test("인간 프로듀서는 직원과 분리된 접근 경로로 회사 현황을 연다", async ({ page }) => {
  await enterOffice(page);
  const producer = page.getByRole("button", { name: /인간 프로듀서, .*회사 현황 열기/ });
  await producer.focus();
  await producer.press("Enter");
  await expect(page.getByRole("heading", { name: "회사 현황" })).toBeVisible();
  const staff = page.locator('[data-staff-id="character_01"]');
  await staff.press("Enter");
  await expect(page.getByTestId("selected-alien-panel")).toContainText("외눈 마술사형");
});
