import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/week8");
});

test("สั่งซื้อสำเร็จและคำนวณราคารวมถูกต้อง", async ({ page }) => {
  let requestBody: unknown;

  page.on("request", (request) => {
    if (request.url().includes("/api/week8/orders")) {
      requestBody = request.postDataJSON();
    }
  });

  await page.getByLabel("จำนวน (1–99)").fill("2");
  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

  await expect(page.getByRole("heading", { name: "สรุปคำสั่งซื้อ" }))
    .toBeVisible();
  await expect(page.getByText("ยอดรวม: 258 บาท")).toBeVisible();

  expect(requestBody).toEqual({
    productId: "notebook-001",
    quantity: 2,
  });
});

test("ไม่ส่งคำขอเมื่อกรอกจำนวนไม่ถูกต้อง", async ({ page }) => {
  let requestSent = false;

  page.on("request", (request) => {
    if (request.url().includes("/api/week8/orders")) {
      requestSent = true;
    }
  });

  await page.getByLabel("จำนวน (1–99)").fill("0");
  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

  await expect(page.getByRole("alert")).toContainText(
    "กรุณากรอกจำนวนเต็มตั้งแต่ 1–99",
  );
  expect(requestSent).toBe(false);
});

test("API ปฏิเสธจำนวนที่เกินกำหนดด้วย 422", async ({ page }) => {
  const response = await page.request.post("/api/week8/orders", {
    data: {
      productId: "notebook-001",
      quantity: 100,
    },
  });

  expect(response.status()).toBe(422);
});

test("ระหว่างส่งคำสั่งซื้อ ปุ่มจะถูกปิดใช้งาน", async ({ page }) => {
  let releaseResponse!: () => void;

  const responseGate = new Promise<void>((resolve) => {
    releaseResponse = resolve;
  });

  await page.route("**/api/week8/orders", async (route) => {
    await responseGate;

    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        orderId: "mock-test",
        orderStatus: "pending",
        paymentStatus: "unpaid",
        product: {
          id: "notebook-001",
          name: "สมุด",
          price: 129,
        },
        quantity: 1,
        lineTotal: 129,
        total: 129,
      }),
    });
  });

  const submitButton = page.getByRole("button", {
    name: "กำลังส่ง...",
  });

  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

  await expect(page.getByRole("status")).toContainText(
    "กำลังส่งคำสั่งซื้อ",
  );
  await expect(submitButton).toBeDisabled();

  releaseResponse();

  await expect(page.getByRole("heading", { name: "สรุปคำสั่งซื้อ" }))
    .toBeVisible();
});

test("เมื่อ Server ตอบ HTTP 500 ยังคงข้อมูลในฟอร์มไว้", async ({ page }) => {
  await page.route("**/api/week8/orders", async (route) => {
    await route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({
        message: "Server มีปัญหา",
      }),
    });
  });

  await page.getByLabel("จำนวน (1–99)").fill("3");
  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

  await expect(page.getByRole("alert")).toContainText("Server มีปัญหา");
  await expect(page.getByLabel("จำนวน (1–99)")).toHaveValue("3");
});

test("เมื่อ Network Error ยังคงข้อมูลในฟอร์มไว้", async ({ page }) => {
  await page.route("**/api/week8/orders", async (route) => {
    await route.abort();
  });

  await page.getByLabel("จำนวน (1–99)").fill("4");
  await page.getByRole("button", { name: "ส่งคำสั่งซื้อ" }).click();

  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByLabel("จำนวน (1–99)")).toHaveValue("4");
});
