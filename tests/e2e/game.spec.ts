import { expect, test } from "@playwright/test";

/**
 * E2E với camera giả (fake device): vào thẳng game, kiểm tra video, không request ra ngoài origin.
 */
const BENIGN = /TensorFlow Lite XNNPACK delegate for CPU/;

test("vào thẳng camera: video chạy, không request ngoài origin", async ({ page }) => {
  test.setTimeout(60_000);
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && !BENIGN.test(message.text()))
      consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  const externalRequests: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (
      !url.startsWith("https://localhost:4173/") &&
      !url.startsWith("data:") &&
      !url.startsWith("blob:")
    ) {
      externalRequests.push(url);
    }
  });

  await page.goto("/");
  // Vào thẳng game: không cần bấm "Bắt đầu".
  await expect(page.locator("#game")).toBeVisible({ timeout: 15000 });
  expect(await page.locator("#game").getAttribute("data-state")).toBe("WAITING");

  const video = page.locator("#camera-video");
  // Máy chậm có thể tự hạ độ phân giải → stream restart và videoWidth về 0 trong chốc lát.
  // Poll cả điều kiện "có khung hình và đang phát" thay vì đọc một lần.
  await expect
    .poll(
      () =>
        video.evaluate((el) => {
          const e = el as HTMLVideoElement;
          return e.videoWidth > 0 && !e.paused;
        }),
      { timeout: 30_000 },
    )
    .toBe(true);

  expect(externalRequests).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test("luồng chơi bằng bàn phím: chờ → quay → bắt → lật → giới thiệu → quay lại", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && !BENIGN.test(message.text()))
      consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  await page.goto("/");
  await expect(page.locator("#game")).toBeVisible({ timeout: 15_000 });
  const game = page.locator("#game");

  // WAITING --OPEN--> SPINNING (camera giả không có tay → ảnh quay được kiểm tra ở test dưới).
  await page.keyboard.press("Space");
  await expect(game).toHaveAttribute("data-state", "SPINNING");

  // SPINNING --FIST--> CAUGHT: tuyệt đối không lộ con vật.
  await page.keyboard.press("KeyF");
  await expect(game).toHaveAttribute("data-state", "CAUGHT");
  await expect(page.locator("#card")).toHaveClass(/is-mystery/);
  expect(await page.locator("#animal-image").getAttribute("src")).toBeNull();

  // CAUGHT --OPEN--> REVEAL
  await page.keyboard.press("Space");
  await expect(game).toHaveAttribute("data-state", "REVEAL");
  // Sau khi dừng/lật thẻ: dùng ảnh gốc CÓ NỀN thay vì ảnh tách nền lúc quay.
  await expect(page.locator("#animal-image")).toHaveAttribute("src", /\/original\/card-.*\.webp$/);
  await expect(page.locator("#animal-name")).not.toBeEmpty();
  // Chốt chỉ chọn trong 4 con có poster gốc để kéo poster luôn hoạt động.
  expect(["Bồ nông", "Cá sấu hoa cà", "Hổ Đông Dương", "Mi Langbian"]).toContain(
    await page.locator("#animal-name").textContent(),
  );

  // REVEAL --SWIPE_LR--> INTRO
  await page.keyboard.press("ArrowRight");
  await expect(game).toHaveAttribute("data-state", "INTRO");
  await expect(page.locator("#intro-image")).toHaveAttribute("src", /_2\.webp/);

  // INTRO --SWIPE_RL--> REVEAL
  await page.keyboard.press("ArrowLeft");
  await expect(game).toHaveAttribute("data-state", "REVEAL");

  // REVEAL --FIST--> SPINNING
  await page.keyboard.press("KeyF");
  await expect(game).toHaveAttribute("data-state", "SPINNING");

  expect(consoleErrors).toEqual([]);
});

test.describe("chế độ không camera", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("quay dùng ảnh tách nền, lật thẻ dùng ảnh gốc có nền", async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto("/");
    await expect(page.locator("#start-screen")).toBeVisible({ timeout: 15_000 });
    await page.locator("#btn-start-no-camera").click();
    await expect(page.locator("#game")).toBeVisible({ timeout: 15_000 });
    const game = page.locator("#game");

    // Chế độ bàn phím luôn coi là "có tay" → slot quay ngay.
    await page.keyboard.press("Space");
    await expect(game).toHaveAttribute("data-state", "SPINNING");
    await expect(page.locator("#animal-image")).toHaveAttribute("src", /\/assets\/[^/]+\.webp$/);

    await page.keyboard.press("KeyF");
    await expect(game).toHaveAttribute("data-state", "CAUGHT");
    await page.keyboard.press("Space");
    await expect(game).toHaveAttribute("data-state", "REVEAL");
    await expect(page.locator("#animal-image")).toHaveAttribute(
      "src",
      /\/original\/card-.*\.webp$/,
    );
  });
});

test("chặn fetch ra ngoài origin", async ({ page }) => {
  const blocked: string[] = [];
  page.on("requestfailed", (request) => {
    const url = request.url();
    if (url.startsWith("https://") && !url.startsWith("https://localhost:")) blocked.push(url);
  });
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (url.startsWith("https://") && !url.startsWith("https://localhost:")) {
      await route.abort();
    } else {
      await route.continue();
    }
  });
  await page.goto("/");
  await expect(page.locator("#game")).toBeVisible({ timeout: 15000 });
  expect(blocked).toEqual([]);
});
