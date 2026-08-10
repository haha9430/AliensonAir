import { expect, test } from "@playwright/test";

const viewports = [
  { name: "desktop-1440x900", width: 1440, height: 900, mobile: false },
  { name: "desktop-1280x720", width: 1280, height: 720, mobile: false },
  { name: "mobile-800x360", width: 800, height: 360, mobile: true },
  { name: "mobile-844x390", width: 844, height: 390, mobile: true },
] as const;

test("지원 해상도에서 최종 에셋, 레이아웃과 핵심 터치 영역을 검수한다", async ({ browser }, testInfo) => {
  test.setTimeout(90_000);
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, isMobile: viewport.mobile, hasTouch: viewport.mobile });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });

    await page.goto("/");
    await expect(page.getByTestId("title-screen")).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`${viewport.name}-title.png`) });
    await page.getByRole("button", { name: "새 게임 시작" }).click();
    await expect(page.getByTestId("prologue-cutscene")).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`${viewport.name}-prologue.png`) });
    await page.getByRole("button", { name: "전체 건너뛰기" }).click();
    await page.getByRole("button", { name: "건너뛰고 시작" }).click();
    await expect(page.getByTestId("office-hub")).toBeVisible();
    if (viewport.mobile) await page.getByRole("button", { name: "선택 외계인" }).click();
    const characterImages = page.locator('img[src*="/assets/characters/original/"]:visible');
    await expect(characterImages).toHaveCount(1);
    for (let index = 0; index < await characterImages.count(); index += 1) {
      const dimensions = await characterImages.nth(index).evaluate((image: HTMLImageElement) => ({ natural: image.naturalWidth / image.naturalHeight, rendered: image.clientWidth / image.clientHeight }));
      expect(dimensions.natural).toBeCloseTo(1.5, 2);
      expect(dimensions.rendered).toBeCloseTo(1.5, 1);
    }
    const visibleCoreButtons = page.locator('.system-navigation button:visible, .settings-button:visible');
    for (let index = 0; index < await visibleCoreButtons.count(); index += 1) {
      const box = await visibleCoreButtons.nth(index).boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect((box?.x ?? -1) + (box?.width ?? viewport.width + 1)).toBeLessThanOrEqual(viewport.width + 1);
    }
    await page.screenshot({ path: testInfo.outputPath(`${viewport.name}-office.png`) });
    await page.getByRole("button", { name: /^기획 ·/ }).click();
    await expect(page.getByTestId("system-panel")).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`${viewport.name}-planning-panel.png`) });
    await page.getByRole("button", { name: "시스템 패널 닫기" }).click();
    expect(errors).toEqual([]);
    await context.close();
  }
});
