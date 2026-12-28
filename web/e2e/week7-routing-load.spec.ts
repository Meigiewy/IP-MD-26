import { expect, test } from '@playwright/test';

test('loads layout and resources from the Web mock', async ({ page }) => {
  await page.goto('/week7');

  await expect(
    page.getByRole('heading', { name: 'รายการ Resources' })
  ).toBeVisible();

  await expect(
    page.getByRole('link', { name: 'หน้าหลัก' })
  ).toBeVisible();

  await expect(
    page.getByRole('link', { name: 'บัญชี' })
  ).toBeVisible();

  await expect(page.getByText('USB-C Adapter')).toBeVisible();
  await expect(page.getByText('Wireless Keyboard')).toBeVisible();

  await expect(
    page.getByText('สถานะ: ยังไม่ได้เข้าสู่ระบบ')
  ).toBeVisible();
});

test('demo login changes UI state and can sign out', async ({ page }) => {
  await page.goto('/week7');

  await page.getByRole('button', { name: 'Login' }).click();

  await expect(
    page.getByText('สถานะ: เข้าสู่ระบบแล้ว')
  ).toBeVisible();

  await page.getByRole('button', { name: 'Logout' }).click();

  await expect(
    page.getByText('สถานะ: ยังไม่ได้เข้าสู่ระบบ')
  ).toBeVisible();
});

test('account preview is directly accessible and not protected', async ({ page }) => {
  await page.goto('/week7/account');

  await expect(
    page.getByRole('heading', { name: 'บัญชีผู้ใช้' })
  ).toBeVisible();

  await expect(
    page.getByText('หน้านี้เป็นเพียงตัวอย่าง ยังไม่มีระบบตรวจสอบสิทธิ์จริง')
  ).toBeVisible();
});

test('shows empty state from an empty fixture on client navigation', async ({ page }) => {
  await page.goto('/week7/account');

  await page.route('**/week7/resources.json', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]'
    })
  );

  await page.getByRole('link', { name: 'หน้าหลัก' }).click();

  await expect(
    page.getByText('ไม่พบ resources ใน mock')
  ).toBeVisible();
});

test('shows an HTTP error for a missing fixture response', async ({ page }) => {
  await page.goto('/week7/account');

  await page.route('**/week7/resources.json', route =>
    route.fulfill({
      status: 404,
      contentType: 'text/plain',
      body: 'not found'
    })
  );

  await page.getByRole('link', { name: 'หน้าหลัก' }).click();

  await expect(page.getByText('HTTP 404')).toBeVisible();
});

test('shows a network error when the fixture request is aborted', async ({ page }) => {
  await page.goto('/week7/account');

  await page.route('**/week7/resources.json', route => route.abort());

  await page.getByRole('link', { name: 'หน้าหลัก' }).click();

  await expect(
    page.getByText('โหลดข้อมูลตัวอย่างไม่สำเร็จ')
  ).toBeVisible();
});

test('rejects JSON with the wrong shape', async ({ page }) => {
  await page.goto('/week7/account');

  await page.route('**/week7/resources.json', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[{"id":"bad","code":"BAD","name":"Broken","isActive":"yes"}]'
    })
  );

  await page.getByRole('link', { name: 'หน้าหลัก' }).click();

  await expect(
    page.getByText('ข้อมูลตัวอย่างไม่ตรงรูปแบบ')
  ).toBeVisible();

  await expect(page.getByText('Broken')).toHaveCount(0);
});
