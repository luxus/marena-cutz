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

    // Hero subheadline is disabled by default, eyebrow links to #standort below h1 in orange, 2nd headline line is teal, no LiveStatus pill in hero, and buttons stack vertically
    await expect(hero).not.toContainText('Präzise Fades, klare Konturen');
    await expect(hero.locator('a[href$="#oeffnungszeiten"]')).toHaveCount(0);
    const eyebrowLink = hero.locator('a[href="#standort"]', {
      hasText: 'Bülach · Kasernenstrasse 4',
    });
    await expect(eyebrowLink).toHaveClass(/text-accent/);
    const h1Box = await headline.boundingBox();
    const eyebrowBox = await eyebrowLink.boundingBox();
    expect(h1Box).not.toBeNull();
    expect(eyebrowBox).not.toBeNull();
    expect(eyebrowBox!.y).toBeGreaterThanOrEqual(h1Box!.y + h1Box!.height - 4);
    await expect(
      hero.locator('h1 span.text-chair-teal', { hasText: 'Sharp Fades.' })
    ).toBeVisible();
    const heroTerminBox = await hero.getByTestId('availability-studio').boundingBox();
    const heroPreiseBox = await hero.getByRole('link', { name: /preise ab/i }).boundingBox();
    expect(heroTerminBox).not.toBeNull();
    expect(heroPreiseBox).not.toBeNull();
    expect(heroTerminBox!.y + heroTerminBox!.height).toBeLessThanOrEqual(heroPreiseBox!.y + 1);
  });

  test('core sections, header social links, gallery images, and origin story render cleanly', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('header a[href*="instagram.com"]')).toHaveCount(1);
    await expect(page.locator('header a[href*="tiktok.com"]')).toHaveCount(1);
    await expect(page.locator('header a[href$="#oeffnungszeiten"]')).toHaveCount(0);
    await expect(page.locator('#oeffnungszeiten')).toBeVisible();

    await expect(page.locator('#preise')).toBeVisible();
    await expect(page.locator('#preise [data-testid="service-select-hint"]').first()).toContainText(
      'Service auswählen zum Termin vereinbaren'
    );
    // Standalone CHF pill next to Nur Barzahlung möglich was removed
    await expect(
      page.locator('#preise > div > div').first().locator('span', { hasText: /^CHF$/ })
    ).toHaveCount(0);
    // Redundant Zahlungsmittel bar stays hidden while only Bar is enabled
    await expect(page.locator('#preise')).not.toContainText('Zahlungsmittel');

    await expect(page.locator('#cuts')).toBeVisible();
    await page.locator('#cuts').scrollIntoViewIfNeeded();
    const cutImages = page.locator('#cuts .grid img');
    await expect(cutImages).toHaveCount(6);
    for (let i = 0; i < 6; i++) {
      await expect(cutImages.nth(i)).toBeVisible();
    }

    await expect(page.locator('#barbers')).toBeVisible();
    await expect(page.locator('#barbers a[href="#preise"]')).toHaveCount(0);
    await expect(page.locator('#ueber')).toBeVisible();
    const timeline = page.getByTestId('studio-timeline');
    await expect(timeline).toBeVisible();
    await expect(timeline).toContainText('2025');
    await expect(timeline).toContainText('Herbst 2025');
    await expect(timeline).toContainText('Eros');
    await expect(timeline).toContainText('Sommer 2026');

    const standort = page.locator('#standort');
    await expect(standort).toBeVisible();
    await expect(standort.locator('#oeffnungszeiten')).toBeVisible();
    // Section header no longer repeats Kasernenstrasse 4 (only appears once inside the map badge)
    await expect(standort.locator('h2').locator('..').getByText('Kasernenstrasse 4')).toHaveCount(
      0
    );

    const parkingBtn = standort.getByRole('button', { name: /hinweise: anreise & parken/i });
    const mapsLink = standort.getByRole('link', { name: /in google maps öffnen/i });
    await expect(parkingBtn).toBeVisible();
    await expect(mapsLink).toBeVisible();

    const parkingBox = await parkingBtn.boundingBox();
    const mapsBox = await mapsLink.boundingBox();
    expect(parkingBox).not.toBeNull();
    expect(mapsBox).not.toBeNull();
    expect(Math.abs(parkingBox!.height - mapsBox!.height)).toBeLessThanOrEqual(1);

    await parkingBtn.hover();
    const hoverColors = await parkingBtn.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, color: cs.color };
    });
    expect(hoverColors.bg).not.toBe(hoverColors.color);

    await expect(page.getByTestId('closing-booking-cta')).toBeVisible();
    await expect(page.locator('#hero a[href="#standort"]')).toBeVisible();
    await expect(
      page.locator('main a[href="#standort"]', { hasText: 'Kasernenstrasse 4' }).last()
    ).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.locator('footer a[href="/#standort"]')).toBeVisible();

    // Both Angelo and Eros services are visible upfront without tabs or collapsed accordions
    await expect(page.locator('#preise')).toContainText('Angelo');
    await expect(page.locator('#preise')).toContainText('45 CHF');
    await expect(page.locator('#preise')).toContainText('Dauerwelle inkl. Haarschnitt');
    await expect(page.locator('#preise')).toContainText('Eros');
    await expect(page.locator('#preise')).toContainText('35 CHF');
  });

  test('barber 3-photo mini carousel opens gallery drawer cleanly', async ({ page }) => {
    await page.goto('/');
    await page.locator('#barbers').scrollIntoViewIfNeeded();

    const angeloTrigger = page.getByTestId('barber-gallery-trigger-angelo');
    await expect(angeloTrigger).toBeVisible();
    const angeloCard = angeloTrigger.locator('..');
    await expect(angeloCard.getByTestId('barber-mini-carousel-thumb')).toHaveCount(3);
    await expect(page.getByTestId('barber-gallery-trigger-eros')).toBeVisible();

    const drawer = page.getByRole('dialog');
    await expect(async () => {
      if (!(await drawer.isVisible())) {
        await angeloTrigger.click();
      }
      await expect(drawer).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 6000 });
    await expect(drawer.locator('h2')).toHaveText('Galerie');
    await expect(drawer.getByRole('button', { name: /buchen/i })).toHaveCount(0);
    await expect(drawer.getByTestId('gallery-photo-counter')).toHaveText('1 / 4');

    await drawer.getByTestId('gallery-next-btn').click();
    await expect(drawer.getByTestId('gallery-photo-counter')).toHaveText('2 / 4');

    await page.getByRole('button', { name: /galerie schliessen/i }).click();
    await expect(drawer).not.toBeVisible();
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

    const trigger = page.getByRole('button', { name: /hinweise: anreise & parken/i });
    await trigger.scrollIntoViewIfNeeded();
    await expect(trigger).toBeVisible();
    await trigger.click();

    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText('Kurzparkplätze');

    await page.getByRole('button', { name: /schlie(ss|ß)en|close/i }).click();
    await expect(drawer).not.toBeVisible();
  });

  test('displays live availability badges and opens calendar drawer with deep-link', async ({
    page,
  }) => {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' });
    const [y, m, d] = today.split('-').map(Number);
    const futureDate1 = new Date(Date.UTC(y, m - 1, d + 2)).toISOString().slice(0, 10);
    const futureDate2 = new Date(Date.UTC(y, m - 1, d + 4)).toISOString().slice(0, 10);
    const [f2y, f2m, f2d] = futureDate2.split('-');
    const expectedSelectDate = `${f2m}${f2d}${f2y}`;

    let releaseSummary!: () => void;
    const summaryGate = new Promise<void>((resolve) => {
      releaseSummary = resolve;
    });

    await page.route('**/api/booking/summary*', async (route) => {
      await summaryGate;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          fetchedAt: new Date().toISOString(),
          windowDays: 28,
          totalSlots: 12,
          nextSlot: {
            date: futureDate1,
            startTime: `${futureDate1}T13:30:00+01:00`,
            time: '13:30',
            staffId: 'tiewr2m7o653xe55',
            staffName: 'Angelo Marena',
            serviceId: 'u7jk5evrqos611wh',
            serviceName: 'Haarschnitt',
          },
          barbers: [
            {
              staffId: 'tiewr2m7o653xe55',
              displayName: 'Angelo Marena',
              slugHint: 'angelo',
              defaultServiceId: 'u7jk5evrqos611wh',
              defaultServiceName: 'Haarschnitt',
              totalSlots: 4,
              nextSlot: {
                date: futureDate1,
                startTime: `${futureDate1}T13:30:00+01:00`,
                time: '13:30',
              },
            },
            {
              staffId: 'kg807exysq8ze1p9',
              displayName: 'Eros (Erosfadez)',
              slugHint: 'eros',
              defaultServiceId: 'p8elzfyucg67fzpy',
              defaultServiceName: 'Haarschnitt',
              totalSlots: 8,
              nextSlot: {
                date: futureDate2,
                startTime: `${futureDate2}T09:00:00+01:00`,
                time: '09:00',
              },
            },
          ],
        }),
      });
    });

    await page.route('**/api/booking/catalog*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          businessId: 'oezm3ma1ibdv58pj',
          fetchedAt: new Date().toISOString(),
          staff: [
            {
              id: 'tiewr2m7o653xe55',
              displayName: 'Angelo Marena',
              slugHint: 'angelo',
              photoUrl: null,
              role: 'admin',
              services: [
                {
                  id: 'u7jk5evrqos611wh',
                  categoryId: '8b4063kss2zt0ucp',
                  categoryName: 'Herren',
                  categoryPosition: 1,
                  name: 'Haarschnitt',
                  duration: 30,
                  price: 45,
                  currency: 'CHF',
                  hasDescription: false,
                },
                {
                  id: 'pvgoejpc9ucae1w0',
                  categoryId: '8b4063kss2zt0ucp',
                  categoryName: 'Herren',
                  categoryPosition: 1,
                  name: 'Haarschnitt inkl. Vollbart',
                  duration: 60,
                  price: 60,
                  currency: 'CHF',
                  hasDescription: true,
                },
                {
                  id: 'k54s7ohf4i631w6l',
                  categoryId: 'btb22sov7pnvnnql',
                  categoryName: 'Perm & Color',
                  categoryPosition: 4,
                  name: 'Dauerwelle inkl. Haarschnitt',
                  duration: 150,
                  price: 190,
                  currency: 'CHF',
                  hasDescription: false,
                },
              ],
            },
            {
              id: 'kg807exysq8ze1p9',
              displayName: 'Eros (Erosfadez)',
              slugHint: 'eros',
              photoUrl: null,
              role: 'user',
              services: [
                {
                  id: 'p8elzfyucg67fzpy',
                  categoryId: 'cbt5t3xvq1b90pc6',
                  categoryName: 'Herren (Eros)',
                  categoryPosition: 1,
                  name: 'Haarschnitt',
                  duration: 30,
                  price: 35,
                  currency: 'CHF',
                  hasDescription: false,
                },
              ],
            },
          ],
        }),
      })
    );

    await page.route('**/api/booking/availability*', (route) => {
      const reqUrl = new URL(route.request().url());
      const staffId = reqUrl.searchParams.get('staffId') ?? 'tiewr2m7o653xe55';
      const serviceId = reqUrl.searchParams.get('serviceId') ?? 'u7jk5evrqos611wh';
      const isEmptyPerm = serviceId === 'k54s7ohf4i631w6l';
      const isEmptyRegular = serviceId === 'pvgoejpc9ucae1w0';
      const isEros = staffId === 'kg807exysq8ze1p9';

      if (isEmptyPerm || isEmptyRegular) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            serviceId,
            staffId,
            timeZone: 'Europe/Zurich',
            startDate: today,
            endDate: futureDate2,
            fetchedAt: new Date().toISOString(),
            totalSlots: 0,
            nextSlot: null,
            days: {},
          }),
        });
      }

      const days = isEros
        ? {
            [futureDate2]: [
              {
                startTime: `${futureDate2}T09:00:00+01:00`,
                time: '09:00',
                staffId,
                durationMinutes: 30,
                spotsOpen: 1,
              },
              {
                startTime: `${futureDate2}T10:30:00+01:00`,
                time: '10:30',
                staffId,
                durationMinutes: 30,
                spotsOpen: 1,
              },
            ],
          }
        : {
            [futureDate1]: [
              {
                startTime: `${futureDate1}T13:30:00+01:00`,
                time: '13:30',
                staffId,
                durationMinutes: 30,
                spotsOpen: 1,
              },
            ],
          };

      const firstDate = isEros ? futureDate2 : futureDate1;
      const firstTime = isEros ? '09:00' : '13:30';

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          serviceId,
          staffId,
          timeZone: 'Europe/Zurich',
          startDate: today,
          endDate: futureDate2,
          fetchedAt: new Date().toISOString(),
          totalSlots: isEros ? 2 : 1,
          nextSlot: {
            date: firstDate,
            startTime: `${firstDate}T${firstTime}:00+01:00`,
            time: firstTime,
          },
          days,
        }),
      });
    });

    await page.goto('/');

    const heroBadge = page.getByTestId('availability-studio').first();
    await expect(heroBadge).toBeVisible();
    await expect(heroBadge.getByTestId('hero-availability-loading')).toContainText(
      'Suche nach dem nächsten Termin'
    );
    const loadingHeight = (await heroBadge.boundingBox())?.height ?? 0;

    releaseSummary();

    await expect(heroBadge).toContainText('Termin buchen');
    await expect(heroBadge).toContainText('Über 10 verfügbar');
    await expect(heroBadge).toContainText('13:30');
    const loadedHeight = (await heroBadge.boundingBox())?.height ?? 0;
    expect(Math.abs(loadedHeight - loadingHeight)).toBeLessThanOrEqual(1);
    await expect(heroBadge.getByTestId('availability-teal-square')).toHaveClass(/bg-chair-teal/);
    const heroLineHeightRatio = await heroBadge
      .getByTestId('hero-availability-line')
      .evaluate((el) => {
        const cs = getComputedStyle(el);
        const lh = parseFloat(cs.lineHeight) || 16;
        return el.getBoundingClientRect().height / lh;
      });
    expect(heroLineHeightRatio).toBeLessThan(2.0);

    await page.locator('#barbers').scrollIntoViewIfNeeded();
    const angeloBadge = page.getByTestId('availability-barber-angelo');
    await expect(angeloBadge).toBeVisible();
    await expect(angeloBadge).toContainText('Bei Angelo buchen');
    await expect(angeloBadge).toContainText('4 verfügbar');
    await expect(angeloBadge).toContainText('13:30');

    const erosBadge = page.getByTestId('availability-barber-eros');
    await erosBadge.scrollIntoViewIfNeeded();
    await expect(erosBadge).toBeVisible();
    await expect(erosBadge).toContainText('Bei Eros buchen');
    await expect(erosBadge).toContainText('8 verfügbar');
    await expect(erosBadge).toContainText('09:00');
    await expect(erosBadge.getByTestId('availability-teal-square')).toHaveClass(/bg-chair-teal/);

    await erosBadge.click();

    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(drawer.locator('h2')).toContainText('Wichtige Hinweise zur Terminbuchung');
    await expect(drawer).toContainText('Nur Barzahlung möglich');
    await expect(drawer).not.toContainText('09:00');
    await expect(drawer).not.toContainText('Ausgewählt');

    const acceptBtn = drawer.getByTestId('booking-accept-policies');
    await expect(acceptBtn).toBeVisible();
    await acceptBtn.click();

    await expect(drawer.locator('h2')).toContainText('Termin wählen');
    await expect(drawer).not.toContainText('Nur Barzahlung möglich');
    await expect(drawer).not.toContainText('freie Termine');
    await expect(drawer).not.toContainText('Über 10 freie Termine');
    await expect(drawer.getByTestId('drawer-barber-angelo')).toContainText('13:30');
    await expect(drawer.getByTestId('drawer-barber-eros')).toContainText('09:00');
    await expect(
      drawer.getByTestId('drawer-barber-angelo').locator('[data-chair-accent="teal"]')
    ).toHaveClass(/bg-chair-teal/);
    await expect(
      drawer.getByTestId('drawer-barber-eros').locator('[data-chair-accent="orange"]')
    ).toHaveClass(/bg-chair-orange/);
    await expect(drawer.getByRole('button', { name: /10:30/ })).toBeVisible();

    await drawer.getByRole('button', { name: /10:30/ }).click();
    const portalLink = drawer.getByTestId('booking-portal-cta');
    await expect(portalLink).toContainText('Buchung auf localsearch abschliessen');
    await expect(portalLink).toContainText('Haarschnitt');
    await expect(portalLink).toContainText('10:30');
    await expect(portalLink).toHaveAttribute(
      'href',
      new RegExp(
        `staff_id=kg807exysq8ze1p9&service_id=p8elzfyucg67fzpy&select_date=${expectedSelectDate}`
      )
    );

    // Direct service linking from #preise preselects barber & service after policy confirmation
    await page.getByRole('button', { name: /schlie(ss|ß)en|close/i }).click();
    await expect(drawer).not.toBeVisible();

    await page.locator('#preise').scrollIntoViewIfNeeded();
    const serviceRow = page.getByTestId('service-link-angelo-pvgoejpc9ucae1w0');
    await serviceRow.scrollIntoViewIfNeeded();
    await serviceRow.hover();
    await expect(
      page.locator('#preise [data-testid="service-bg-preview"][data-active="true"]')
    ).toHaveCount(1);
    await serviceRow.click();

    await expect(drawer).toBeVisible();
    await expect(drawer).not.toContainText('Haarschnitt inkl. Vollbart');
    await drawer.getByTestId('booking-accept-policies').click();
    await expect(drawer.locator('#booking-service-select')).toHaveValue('pvgoejpc9ucae1w0');
    await expect(drawer.getByTestId('booking-portal-cta')).toHaveAttribute(
      'href',
      /staff_id=tiewr2m7o653xe55&service_id=pvgoejpc9ucae1w0/
    );
    // Regular service without inquiryOnEmpty should NOT show the email inquiry button when empty
    await expect(drawer.getByTestId('booking-inquiry-cta')).toHaveCount(0);

    // Selecting an inquiryOnEmpty service (Dauerwelle) with 0 slots reveals the mailto inquiry CTA
    await drawer.locator('#booking-service-select').selectOption('k54s7ohf4i631w6l');
    const inquiryBtn = drawer.getByTestId('booking-inquiry-cta');
    await expect(inquiryBtn).toBeVisible();
    await expect(inquiryBtn).toContainText('Andere Termine auf Anfrage');
    await expect(inquiryBtn).toHaveAttribute(
      'href',
      /^mailto:marenacutz@gmail\.com\?subject=.*Dauerwelle/
    );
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

    const toggleBtn = page.locator('footer').getByRole('button', { name: /hellmodus|light mode/i });
    await expect(
      page.locator('header').getByRole('button', { name: /hellmodus|light mode/i })
    ).toHaveCount(0);
    await expect(page.locator('header a[data-locale-choice]')).toHaveCount(0);
    await toggleBtn.scrollIntoViewIfNeeded();
    await expect(toggleBtn).toBeVisible();
    await toggleBtn.click();

    await expect(html).toHaveAttribute('data-mode', 'light');
    await expect(html).toHaveClass(/light/);
    await expect(lightImg).toBeVisible();
    await expect(darkImg).toBeHidden();
    await expect(lightImg).toHaveAttribute('src', /about-salon-hero\.png/);

    const cookies = await page.context().cookies();
    expect(cookies.find((c) => c.name === 'theme')?.value).toBe('light');

    const toDarkBtn = page
      .locator('footer')
      .getByRole('button', { name: /dunkelmodus|dark mode/i });
    await toDarkBtn.scrollIntoViewIfNeeded();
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
      if (check.path === '/en') {
        await expect(page.getByTestId('availability-barber-eros')).toBeVisible();
      }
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

  test('prompts non-German first-time visitors to switch or stay in German', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'languages', { get: () => ['fr-CH', 'en'] });
      Object.defineProperty(navigator, 'language', { get: () => 'fr-CH' });
    });

    await page.goto('/');
    const prompt = page.getByTestId('locale-prompt');
    await expect(prompt).toBeVisible();
    await expect(prompt).toContainText('Afficher cette page en français');

    await page.getByTestId('locale-prompt-stay').click();
    await expect(prompt).not.toBeVisible();

    await page.reload();
    await expect(prompt).not.toBeVisible();
  });

  test('switches to English when user accepts first-visit locale prompt', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'languages', { get: () => ['en-US'] });
      Object.defineProperty(navigator, 'language', { get: () => 'en-US' });
    });

    await page.goto('/');
    const prompt = page.getByTestId('locale-prompt');
    await expect(prompt).toBeVisible();
    await expect(prompt).toContainText('View this page in English?');

    await page.getByTestId('locale-prompt-switch').click();
    await page.waitForURL(/\/en\/?$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    const savedChoice = await page.evaluate(() => localStorage.getItem('mc-locale-choice'));
    expect(savedChoice).toBe('en');
    await context.close();
  });
});

// ─── SEO, Structured Data, Responsive Viewports & Full-Height Drawers ──────

test.describe('SEO, responsive viewports and full-height drawers', () => {
  test('renders deduplicated SEO tags, BarberShop JSON-LD, and localized noindex 404', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.locator('head meta[name="description"]')).toHaveCount(1);
    await expect(page.locator('head meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('head meta[name="twitter:title"]')).toHaveCount(1);
    await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);

    const hreflangs = await page
      .locator('head link[rel="alternate"][hreflang]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('hreflang')));
    expect(hreflangs.length).toBeGreaterThanOrEqual(4);
    expect(new Set(hreflangs).size).toBe(hreflangs.length);

    const jsonLdScripts = await page
      .locator('head script[type="application/ld+json"]')
      .allTextContents();
    const parsedSchemas = jsonLdScripts.map((raw) => JSON.parse(raw) as { '@type'?: string });
    expect(parsedSchemas.some((s) => s['@type'] === 'BarberShop')).toBe(true);

    const res404 = await page.goto('/en/does-not-exist-404');
    expect(res404?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('head meta[name="robots"][content*="noindex"]')).toHaveCount(1);
    await expect(page.locator('head link[rel="alternate"][hreflang]')).toHaveCount(0);
    await expect(page.locator('h1')).toContainText('Page not found');
  });

  test('provides navigation on tablet (820x1024) and full-height drawers on mobile (375x812)', async ({
    browser,
  }) => {
    const tabletCtx = await browser.newContext({ viewport: { width: 820, height: 1024 } });
    const tabletPage = await tabletCtx.newPage();
    await tabletPage.goto('/');
    const mobileNav = tabletPage.getByRole('navigation', { name: /mobilnavigation/i });
    await expect(mobileNav).toBeVisible();
    await tabletCtx.close();

    const mobileCtx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const mobilePage = await mobileCtx.newPage();
    await mobilePage.goto('/');

    const hasHorizontalOverflow = await mobilePage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);

    await mobilePage.getByTestId('availability-studio').first().click();
    const bookingDialog = mobilePage.getByRole('dialog');
    await expect(bookingDialog).toBeVisible();
    await expect
      .poll(async () => (await bookingDialog.boundingBox())?.y ?? 999)
      .toBeLessThanOrEqual(2);
    const bookingBox = await bookingDialog.boundingBox();
    expect(bookingBox).not.toBeNull();
    expect(bookingBox!.height).toBeGreaterThanOrEqual(800);

    await mobilePage.keyboard.press('Escape');
    await expect(bookingDialog).not.toBeVisible();

    await mobilePage.locator('#barbers').scrollIntoViewIfNeeded();
    await mobilePage.getByTestId('barber-gallery-trigger-angelo').click();
    const galleryDialog = mobilePage.getByRole('dialog');
    await expect(galleryDialog).toBeVisible();
    await expect
      .poll(async () => (await galleryDialog.boundingBox())?.y ?? 999)
      .toBeLessThanOrEqual(2);
    const galleryBox = await galleryDialog.boundingBox();
    expect(galleryBox).not.toBeNull();
    expect(galleryBox!.height).toBeGreaterThanOrEqual(800);
    await mobileCtx.close();
  });
});
