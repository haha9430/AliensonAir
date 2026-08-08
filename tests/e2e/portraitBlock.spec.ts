import { expect, test } from "@playwright/test";

test("모바일 세로에서는 회전 안내만 표시한다", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("기기를 가로로 돌려주세요")).toBeVisible();
  await expect(page.getByTestId("title-screen")).toBeHidden();
});
