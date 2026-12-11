
import { test, expect } from '@playwright/test';

test('โหลดรายการสินค้าสำเร็จ', async ({ page }) => {
  await page.goto('/week6');
  await page.getByRole('button', { name: 'โหลดรายการ' }).click();

  await expect(page.getByText('USB-C Adapter')).toBeVisible();
  await expect(page.getByText('HDMI Cable')).toBeVisible();
  await expect(page.getByText('Legacy Charger')).toBeVisible();
});

test('แสดงข้อความเมื่อไม่มีข้อมูล', async ({ page }) => {
  await page.route('**/week6/resources.json', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([])
    })
  );

  await page.goto('/week6');
  await page.getByRole('button', { name: 'โหลดรายการ' }).click();

  await expect(page.getByText('ไม่พบรายการ')).toBeVisible();
});

test('แสดง HTTP 404 เมื่อโหลดไม่สำเร็จ', async ({ page }) => {
  await page.route('**/week6/resources.json', (route) =>
    route.fulfill({
      status: 404,
      body: 'Not Found'
    })
  );

  await page.goto('/week6');
  await page.getByRole('button', { name: 'โหลดรายการ' }).click();

  await expect(page.getByRole('alert')).toContainText('HTTP 404');
});

test('แสดง Network Error เมื่อเชื่อมต่อไม่ได้', async ({ page }) => {
  await page.route('**/week6/resources.json', (route) =>
    route.abort()
  );

  await page.goto('/week6');
  await page.getByRole('button', { name: 'โหลดรายการ' }).click();

  await expect(page.getByRole('alert')).toContainText('เชื่อมต่อไม่ได้');
});

test('ปฏิเสธข้อมูลที่ไม่ตรงรูปแบบ', async ({ page }) => {
  await page.route('**/week6/resources.json', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 'r-001',
          code: 'E-USB-C',
          name: 'USB-C Adapter',
          isActive: 'yes'
        }
      ])
    })
  );

  await page.goto('/week6');
  await page.getByRole('button', { name: 'โหลดรายการ' }).click();

  await expect(page.getByRole('alert')).toContainText('ข้อมูลไม่ตรงรูปแบบ');
});
