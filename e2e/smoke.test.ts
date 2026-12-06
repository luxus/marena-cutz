import { expect, test } from '@playwright/test';

// ─── Homepage ─────────────────────────────────────────────────────────────

test.describe('Homepage', () => {
  test('loads with 200 and shows the shop name', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/Marena/i);
    await expect(page.locator('html')).toHaveAttribute('lang', 'de-CH');
  });

  test('hero section and headline are visible', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('#hero');
    await expect(hero).toBeVisible();

    const headline = page.locator('main h1');
    await expect(headline).toBeVisible();
    await page.waitForTimeout(450);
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

    // Both Angelo and Eros services are visible upfront without tabs or collapsed accordions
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

    const trigger = page.getByRole('button', { name: /termin/i }).first();
    await expect(trigger).toBeVisible();
    await trigger.click();

    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText('Nur Barzahlung möglich');

    await page.getByRole('button', { name: /schlie(ss|ß)en|close/i }).click();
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

    await page.getByRole('button', { name: /schlie(ss|ß)en|close/i }).click();
    await expect(drawer).not.toBeVisible();
  });
});

// ─── Dark / Light toggle & dual hero image swap ────────────────────────────

test.describe('Dark/Light toggle and hero image swap', () => {
  test('defaults to dark obsidian mode and swaps hero image cleanly on toggle', async ({
    page,
  }) => {
    await page.goto('/');

    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'studio');
    await expect(html).toHaveAttribute('data-mode', 'dark');
    await expect(html).toHaveClass(/dark/);

    const darkImg = page.locator('#hero img.hero-img--dark, #hero img.emdash-image--dark');
    const lightImg = page.locator('#hero img.hero-img--light, #hero img.emdash-image--light');
    await expect(darkImg).toBeVisible();
    await expect(lightImg).toBeHidden();
    await expect(darkImg).toHaveAttribute('src', /salon-hero-new\.png/);

    const toggleBtn = page.getByRole('button', { name: /hellmodus|light mode/i }).first();
    await expect(toggleBtn).toBeVisible();
    await toggleBtn.click();

    await expect(html).toHaveAttribute('data-mode', 'light');
    await expect(html).toHaveClass(/light/);
    await expect(lightImg).toBeVisible();
    await expect(darkImg).toBeHidden();
    await expect(lightImg).toHaveAttribute('src', /about-salon-hero\.png/);

    const cookies = await page.context().cookies();
    expect(cookies.find((c) => c.name === 'theme')?.value).toBe('light');

    const toDarkBtn = page.getByRole('button', { name: /dunkelmodus|dark mode/i }).first();
    await toDarkBtn.click();
    await expect(html).toHaveAttribute('data-mode', 'dark');
    await expect(html).toHaveClass(/dark/);
    await expect(darkImg).toBeVisible();
  });
});

// ─── Multilang (DE / EN / FR / IT) ─────────────────────────────────────────

test.describe('Multilingual routes', () => {
  test('serves localized homepages for EN, FR, IT', async ({ page }) => {
    for (const check of [
      { path: '/en', lang: 'en', heading: 'Precision & Pricing' },
      { path: '/fr', lang: 'fr-CH', heading: 'Précision & Tarifs' },
      { path: '/it', lang: 'it-CH', heading: 'Precisione & Prezzi' },
    ]) {
      const res = await page.goto(check.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', check.lang);
      await expect(page.locator('#preise')).toContainText(check.heading);
    }
  });

  test('serves localized legal pages and EmDash admin UI', async ({ page }) => {
    for (const route of [
      { path: '/impressum', title: 'Impressum' },
      { path: '/datenschutz', title: 'Datenschutz' },
      { path: '/en/impressum', title: 'Imprint' },
      { path: '/fr/datenschutz', title: 'Confidentialité' },
      { path: '/it/impressum', title: 'Note legali' },
    ]) {
      const res = await page.goto(route.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toContainText(route.title);
    }

    const adminRes = await page.goto('/_emdash/admin');
    expect(adminRes?.status()).toBeLessThan(400);
    expect(page.url()).toContain('/_emdash/admin');
  });
});
