import { expect, test } from '@playwright/test';

// ─── Homepage ─────────────────────────────────────────────────────────────

test.describe('Homepage', () => {
  test('loads with 200 and shows the shop name', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/Marena/i);
  });

  test('hero section and headline are visible', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('#hero');
    await expect(hero).toBeVisible();

    const headline = page.locator('main h1');
    await expect(headline).toBeVisible();
    await page.waitForTimeout(500);
    const opacity = await headline.evaluate((el) => parseFloat(getComputedStyle(el).opacity));
    expect(opacity).toBeGreaterThan(0.9);
  });

  test('core sections and visible barber prices render upfront', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('#preise')).toBeVisible();
    await expect(page.locator('#cuts')).toBeVisible();
    await expect(page.locator('#barbers')).toBeVisible();
    await expect(page.locator('#ueber')).toBeVisible();
    await expect(page.locator('#standort')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();

    // Both Angelo and Eros services are visible upfront without collapsed accordions
    await expect(page.locator('#preise')).toContainText('Angelo');
    await expect(page.locator('#preise')).toContainText('45 CHF');
    await expect(page.locator('#preise')).toContainText('Dauerwelle inkl. Haarschnitt');
    await expect(page.locator('#preise')).toContainText('Eros');
    await expect(page.locator('#preise')).toContainText('35 CHF');
  });
});

// ─── Booking & Parking Drawers ─────────────────────────────────────────────

test.describe('Booking and parking drawers', () => {
  test('booking drawer opens and closes cleanly', async ({ page }) => {
    await page.goto('/');

    const trigger = page.getByRole('button', { name: /termin buchen/i }).first();
    await expect(trigger).toBeVisible();
    await trigger.click();

    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText('Nur Barzahlung möglich');

    await page.getByRole('button', { name: /schließen/i }).click();
    await expect(drawer).not.toBeVisible();
  });

  test('parking drawer opens and closes cleanly', async ({ page }) => {
    await page.goto('/');

    const trigger = page.getByRole('button', { name: /anfahrt & parken/i });
    await trigger.scrollIntoViewIfNeeded();
    await expect(trigger).toBeVisible();
    await trigger.click();

    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText('Kurzparkplätze');

    await page.getByRole('button', { name: /schließen/i }).click();
    await expect(drawer).not.toBeVisible();
  });
});

// ─── Light / Dark toggle ───────────────────────────────────────────────────

test.describe('Light/dark toggle', () => {
  test('defaults to studio light mode and toggles data-mode', async ({ page }) => {
    await page.goto('/');

    const toggleBtn = page.getByRole('button', { name: /hell- oder dunkelmodus/i });
    await toggleBtn.scrollIntoViewIfNeeded();
    await expect(toggleBtn).toBeVisible();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'studio');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');

    await toggleBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');

    await toggleBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
  });
});

// ─── Legal pages & EmDash Admin ────────────────────────────────────────────

test.describe('Legal pages and EmDash CMS', () => {
  test('impressum loads', async ({ page }) => {
    const res = await page.goto('/impressum');
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('datenschutz loads', async ({ page }) => {
    const res = await page.goto('/datenschutz');
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('emdash admin route responds with setup or admin UI', async ({ page }) => {
    const res = await page.goto('/_emdash/admin');
    expect(res?.status()).toBeLessThan(400);
    expect(page.url()).toContain('/_emdash/admin');
  });
});
