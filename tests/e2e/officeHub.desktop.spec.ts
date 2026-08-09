import { expect, test, type Locator, type Page } from "@playwright/test";

async function clickScenePoint(page: Page, canvas: Locator, x: number, y: number) {
  const box = await canvas.boundingBox();
  if (!box) throw new Error("OfficeScene canvas를 찾을 수 없습니다.");
  await page.mouse.click(box.x + box.width * (x / 1280), box.y + box.height * (y / 720));
}

test("OfficeScene 공간 구역으로 잠금 안내와 시스템 패널을 연다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "새 게임 시작" }).click();
  await page.getByRole("button", { name: "전체 건너뛰기" }).click();
  await page.getByRole("button", { name: "건너뛰고 후보 선택" }).click();

  const frame = page.getByLabel("Phaser 게임 장면");
  await expect(frame).toHaveAttribute("data-scene", "OfficeScene");
  const canvas = frame.locator("canvas");
  await expect(canvas).toBeVisible();

  await clickScenePoint(page, canvas, 240, 490);
  await expect(page.getByText("직원과 첫 개인 미팅을 마치면 기획 메뉴가 열립니다.")).toBeVisible();
  await page.getByRole("button", { name: "닫기" }).click();

  await clickScenePoint(page, canvas, 545, 250);
  await expect(page.getByTestId("scouting-panel")).toBeVisible();
  await page.getByRole("button", { name: "패널 닫기" }).click();
  await expect(page.getByTestId("system-panel")).toBeHidden();
  await expect(frame).toHaveAttribute("data-scene", "OfficeScene");
});

test("최종 HUD 메뉴, 내 책상, 상점과 선택 외계인 패널이 연결된다", async ({ page }) => {
  await page.goto("/?debugZones=1");
  await page.getByRole("button", { name: "새 게임 시작" }).click();
  await page.getByRole("button", { name: "전체 건너뛰기" }).click();
  await page.getByRole("button", { name: "건너뛰고 후보 선택" }).click();

  const menu = page.getByRole("navigation", { name: "시스템 메뉴" });
  await expect(menu.getByRole("button")).toHaveCount(5);
  for (const label of ["기획", "촬영", "외계인", "행동", "상점"]) {
    await expect(menu.getByRole("button", { name: new RegExp(`^${label}`) })).toBeVisible();
  }

  await page.getByRole("button", { name: "내 책상 열기" }).press("Enter");
  await expect(page.getByTestId("company-summary-panel")).toBeVisible();
  await page.getByRole("button", { name: "패널 닫기" }).click();

  await menu.getByRole("button", { name: /^상점 / }).click();
  await expect(page.getByTestId("shop-panel")).toContainText("상점 기능은 준비 중입니다.");
  await page.getByRole("button", { name: "패널 닫기" }).click();

  await menu.getByRole("button", { name: /^외계인 / }).click();
  await page.getByRole("button", { name: "첫 직원으로 선택: 외눈 마술사형" }).click();
  const selectedAlien = page.getByTestId("selected-alien-panel");
  const staffShortcut = page.getByRole("button", { name: "외눈 마술사형, 대기 중, 선택" });
  await expect(staffShortcut).toBeVisible();
  await staffShortcut.press("Enter");
  await expect(selectedAlien).toContainText("외눈 마술사형");
  await expect(selectedAlien).toContainText("인기");
  await expect(selectedAlien).toContainText("유머");
  await expect(selectedAlien).toContainText("카리스마");
  await expect(selectedAlien).toContainText("체력70 / 70");
  await expect(selectedAlien).toContainText("무대 장악");

  const canvas = page.getByLabel("Phaser 게임 장면").locator("canvas");
  await clickScenePoint(page, canvas, 455, 410);
  await expect(page.getByTestId("company-summary-panel")).toHaveCount(0);
  await expect(staffShortcut).toHaveAttribute("aria-pressed", "true");

  await selectedAlien.getByRole("button", { name: "상세 정보" }).click();
  await page.getByRole("button", { name: "패널 닫기" }).click();
  await expect(staffShortcut).toHaveAttribute("aria-pressed", "true");
});
