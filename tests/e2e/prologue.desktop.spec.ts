import { expect, test, type Page } from "@playwright/test";

const founders = ["외눈 마술사형", "헤드폰 젤리형", "촉각 청년형"];

async function startNewGame(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "새 게임 시작" }).click();
  await expect(page.getByTestId("prologue-cutscene")).toBeVisible();
}

async function skipPrologue(page: Page) {
  await page.getByRole("button", { name: "전체 건너뛰기" }).click();
  await page.getByRole("button", { name: "건너뛰고 시작" }).click();
  await expect(page.getByTestId("office-hub")).toBeVisible();
}

async function expectFounderDayOne(page: Page) {
  await expect(page.getByText("5,000 G")).toBeVisible();
  for (const founder of founders) {
    await expect(page.getByRole("button", { name: new RegExp(`^${founder}, .*선택$`) })).toBeVisible();
  }
}

test("16컷 프롤로그를 순서대로 재생한 뒤 CLICK TO START로 Day 1에 진입한다", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await startNewGame(page);
  for (let cut = 1; cut <= 15; cut += 1) {
    await expect(page.getByTestId(`prologue-cut-${cut}`)).toBeVisible();
    await page.getByTestId(`prologue-cut-${cut}`).getByRole("button", { name: "다음" }).click();
    await expect(page.getByTestId(`prologue-cut-${cut + 1}`)).toBeVisible();
  }
  await expect(page.getByTestId("prologue-cut-16")).toContainText("CLICK TO START");
  await page.getByRole("button", { name: "CLICK TO START" }).click();
  await expect(page.getByTestId("office-hub")).toBeVisible();
  await expect(page.getByLabel("Phaser 게임 장면")).toHaveAttribute("data-scene", "OfficeScene");
  await expectFounderDayOne(page);
});

test("프롤로그 건너뛰기는 정상 재생과 같은 창립 멤버 Day 1 상태를 만든다", async ({ page }) => {
  await startNewGame(page);
  await skipPrologue(page);
  await expectFounderDayOne(page);
  await expect(page.getByTestId("system-panel")).toBeHidden();
  await page.reload();
  await expect(page.getByTestId("prologue-cutscene")).toBeHidden();
  await expect(page.getByTestId("office-hub")).toBeVisible();
  await expectFounderDayOne(page);
});

test("프롤로그 다시 보기는 현재 세이브를 초기화하지 않는다", async ({ page }) => {
  await startNewGame(page);
  await skipPrologue(page);
  await page.getByRole("button", { name: "내 책상 열기" }).press("Enter");
  await page.getByRole("button", { name: "16컷 프롤로그 다시 보기" }).click();
  await expect(page.getByTestId("prologue-cutscene")).toBeVisible();
  await page.getByRole("button", { name: "다시 보기 종료" }).first().click();
  await page.getByRole("dialog", { name: "프롤로그 다시 보기를 종료할까요?" }).getByRole("button", { name: "다시 보기 종료" }).click();
  await expect(page.getByTestId("office-hub")).toBeVisible();
  await expectFounderDayOne(page);
});
