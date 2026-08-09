import { expect, test, type Page } from "@playwright/test";

const expectedScenes = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6];

const advanceDialogue = async (page: Page) => {
  const button = page.locator(".cutscene-dialogue > button");
  if ((await button.textContent()) === "텍스트 모두 표시") await button.click();
  await button.click();
  await page.waitForTimeout(320);
};

test("프롤로그 장면 1~6을 진행하고 실제 후보 선택 튜토리얼로 연결한다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "새 게임 시작" }).click();
  await page.getByLabel("텍스트 속도").selectOption("12");

  for (let index = 0; index < expectedScenes.length; index += 1) {
    await expect(page.getByTestId(`cutscene-scene-${expectedScenes[index]}`)).toBeVisible();

    if (index === 3) {
      await page.waitForTimeout(200);
      await page.reload();
      await expect(page.getByTestId("cutscene-scene-2")).toBeVisible();
    }

    await advanceDialogue(page);
  }

  await expect(page.getByTestId("prologue-cutscene")).toBeHidden();
  await expect(page.getByTestId("office-hub")).toBeVisible();
  await expect(page.getByTestId("scouting-panel")).toBeHidden();
  await expect(page.getByText("5,000 G")).toBeVisible();

  await page.getByRole("navigation", { name: "시스템 메뉴" }).getByRole("button", { name: /^외계인 / }).click();
  await expect(page.getByTestId("scouting-panel")).toBeVisible();

  await page.reload();
  await expect(page.getByTestId("prologue-cutscene")).toBeHidden();
  await expect(page.getByTestId("office-hub")).toBeVisible();
  await expect(page.getByTestId("scouting-panel")).toBeHidden();
});
