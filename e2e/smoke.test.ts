import { expect, test } from '@playwright/test';

// ─── Homepage ─────────────────────────────────────────────────────────────

test.describe('Homepage', () => {
  test('loads with 200 and shows the shop name', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/Marena/i);
    await expect(page.locator('html')).toHaveAttribute('lang', 'de-CH');
  });

  test('hero section and headline are visible after intro choreography', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    const studioIntro = page.getByTestId('studio-intro');
    await expect(html).toHaveAttribute('data-intro', 'done', { timeout: 4000 });
    await expect(studioIntro).toBeHidden();
    await expect(page.locator('#site-header .site-logo')).toHaveCSS('opacity', '1');

    const hero = page.locator('#hero');
    await expect(hero).toBeVisible();

    const headline = page.locator('main h1');
    await expect(headline).toBeVisible();
    await page.waitForTimeout(800);
    const headlineStyle = await headline.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        opacity: parseFloat(style.opacity),
        textTransform: style.textTransform,
        fontWeight: style.fontWeight,
      };
    });
    expect(headlineStyle.opacity).toBeGreaterThan(0.9);
    expect(headlineStyle.textTransform).toBe('uppercase');
    expect(headlineStyle.fontWeight).toBe('300');

    // Deep hash navigation skips full-screen intro staging
    await page.goto('/#preise');
    await expect(studioIntro).toBeHidden();
    await expect(html).not.toHaveAttribute('data-intro', 'stage');
    await expect(html).not.toHaveAttribute('data-intro', 'fly');

    await page.goto('/');
    await expect(html).toHaveAttribute('data-intro', 'done', { timeout: 4000 });

    // Hero subheadline is disabled by default, eyebrow links to #standort above h1 in orange, 2nd headline line is teal, no LiveStatus pill in hero
    await expect(hero).not.toContainText('Präzise Fades, klare Konturen');
    await expect(hero.locator('a[href$="#oeffnungszeiten"]')).toHaveCount(0);
    const eyebrowLink = hero.locator('a[href="#standort"]', {
      hasText: 'Modern Barbers in Bülach',
    });
    await expect(eyebrowLink).toHaveClass(/text-chair-orange/);
    const h1Box = await headline.boundingBox();
    const eyebrowBox = await eyebrowLink.boundingBox();
    expect(h1Box).not.toBeNull();
    expect(eyebrowBox).not.toBeNull();
    expect(eyebrowBox!.y + eyebrowBox!.height).toBeLessThanOrEqual(h1Box!.y + 4);
    await expect(
      hero.locator('h1 span.text-chair-teal', { hasText: 'Sharp Fades.' })
    ).toBeVisible();
    // Hero renders one clear primary CTA without a redundant secondary button
    await expect(hero.getByTestId('availability-studio')).toBeVisible();
    await expect(hero.getByRole('link', { name: /preise ab/i })).toHaveCount(0);

    // Google reviews link moved out of hero into closing CTA band
    await expect(hero.getByTestId('hero-google-reviews')).toHaveCount(0);
    await expect(hero.getByTestId('google-reviews-link')).toHaveCount(0);

    const closingCta = page.getByTestId('closing-cta-band');
    const reviewsBadge = closingCta.getByTestId('google-reviews-link');
    await expect(reviewsBadge).toBeVisible();
    await expect(reviewsBadge).toContainText('5.0');
    await expect(reviewsBadge).toContainText('46');
  });

  test('core sections, header social links, gallery images, and origin story render cleanly', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('header').getByRole('button', { name: /termin/i })).toHaveCount(0);
    await expect(page.locator('header a[href*="instagram.com"]')).toHaveCount(1);
    await expect(page.locator('header a[href*="tiktok.com"]')).toHaveCount(1);
    await expect(page.locator('header a[href$="#oeffnungszeiten"]')).toHaveCount(0);
    await expect(page.locator('#oeffnungszeiten')).toBeVisible();

    await expect(page.locator('#preise')).toBeVisible();
    await expect(page.locator('#preise h2')).toHaveText('Services & Preise');
    await expect(page.locator('#preise [data-testid="service-select-hint"]')).toHaveCount(0);
    await expect(page.locator('#preise')).not.toContainText('Nur Barzahlung möglich');
    await expect(page.locator('#preise')).not.toContainText(
      'Service auswählen zum Termin vereinbaren'
    );
    const legend = page.locator('#preise [data-testid="prices-barber-legend"]');
    await expect(legend).toBeVisible();
    await expect(legend).toContainText('Angelo');
    await expect(legend).toContainText('Eros');
    await expect(legend).not.toContainText('Master Barber');
    await expect(legend).not.toContainText('Barber');
    await expect(legend.getByTestId('prices-barber-link-angelo')).toHaveAttribute(
      'href',
      '#barber-angelo'
    );
    await expect(legend.getByTestId('prices-barber-link-eros')).toHaveAttribute(
      'href',
      '#barber-eros'
    );
    await expect(page.locator('#barbers #barber-angelo')).toHaveCount(1);
    await expect(page.locator('#barbers #barber-eros')).toHaveCount(1);
    await expect(page.locator('#preise [data-testid="prices-currency-note"]')).toHaveCount(0);
    await expect(page.locator('#preise')).not.toContainText('Alle Preise in CHF');
    // Redundant Zahlungsmittel bar stays hidden while only Bar is enabled
    await expect(page.locator('#preise')).not.toContainText('Zahlungsmittel');

    await expect(page.locator('#cuts')).toHaveCount(0);
    await expect(page.locator('#site-header nav a[href$="#cuts"]')).toHaveCount(0);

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
    const ueber = page.locator('#ueber');
    await expect(standort).toBeVisible();
    const standortBox = await standort.boundingBox();
    const ueberBox = await ueber.boundingBox();
    expect(standortBox).not.toBeNull();
    expect(ueberBox).not.toBeNull();
    expect(standortBox!.y).toBeLessThan(ueberBox!.y);
    const ownerSignoff = ueber.getByTestId('about-owner-signoff');
    await expect(ownerSignoff).toBeVisible();
    await expect(ownerSignoff).toContainText('Angelo Marena');
    await expect(ownerSignoff).toContainText('Inhaber');
    const signoffMetrics = await ownerSignoff.evaluate((el) => {
      const [nameEl, roleEl] = Array.from(el.querySelectorAll('p'));
      return {
        nameY: nameEl.getBoundingClientRect().y,
        roleY: roleEl.getBoundingClientRect().y,
        nameSize: parseFloat(getComputedStyle(nameEl).fontSize),
        roleSize: parseFloat(getComputedStyle(roleEl).fontSize),
      };
    });
    expect(signoffMetrics.roleY).toBeGreaterThan(signoffMetrics.nameY);
    expect(signoffMetrics.nameSize).toBeGreaterThan(signoffMetrics.roleSize);
    await expect(ueber.locator('a[href^="tel:"], a[href^="mailto:"]')).toHaveCount(0);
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
    const closingBand = page.getByTestId('closing-cta-band');
    await expect(closingBand.getByText('Kasernenstrasse 4')).toHaveCount(0);
    const closingContactBar = closingBand.getByTestId('closing-contact-bar');
    await expect(closingContactBar).toBeVisible();
    const contactChannels = closingContactBar.getByTestId('closing-contact-channels');
    await expect(contactChannels.locator('a[href^="tel:"]')).toBeVisible();
    await expect(contactChannels.locator('a[href^="mailto:"]')).toBeVisible();
    await expect(contactChannels.locator('a[href^="https://wa.me/"]')).toContainText('WhatsApp');
    await expect(contactChannels.locator('a[href*="tiktok.com"]')).toContainText('TikTok');
    await expect(contactChannels.locator('a[href*="instagram.com"]')).toContainText('Instagram');
    const followChannels = closingContactBar.getByTestId('closing-follow-channels');
    await expect(followChannels).toContainText('Folge uns auf Instagram & TikTok');
    await expect(followChannels.locator('a[href*="instagram.com"]')).toContainText('@marenacutz');
    await expect(followChannels.locator('a[href*="tiktok.com"]')).toContainText('@marenacutz');
    const closingReviewsLink = closingContactBar.getByTestId('google-reviews-link');
    await expect(closingReviewsLink).toBeVisible();
    await expect(closingReviewsLink).toContainText('Bewerte uns auf Google');
    await expect(closingReviewsLink).toContainText('5.0');
    await expect(closingReviewsLink).toContainText('46');
    await expect(closingReviewsLink).toContainText('↗');
    await expect(page.locator('#hero a[href="#standort"]')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.locator('footer a[href="/#standort"]')).toBeVisible();

    const closingHeadingBox = await closingBand.locator('h2').boundingBox();
    const footerAddressBox = await page.locator('footer a[href="/#standort"]').boundingBox();
    expect(closingHeadingBox).not.toBeNull();
    expect(footerAddressBox).not.toBeNull();
    expect(Math.abs(closingHeadingBox!.x - footerAddressBox!.x)).toBeLessThanOrEqual(1);

    // Internal buttons/links omit navigation arrows; external target="_blank" links keep ↗
    await expect(page.locator('#hero [data-testid="availability-studio"]')).not.toContainText('↗');
    await expect(page.locator('#hero [data-testid="availability-studio"]')).not.toContainText('→');
    await expect(closingBand.getByTestId('google-reviews-link')).toContainText('↗');
    await expect(mapsLink).toContainText('↗');

    // Unified #preise merges shared services into 1 row with colored "CHF <price>" chips on collapsed items
    const preiseSection = page.locator('#preise');
    await expect(preiseSection).toContainText('Angelo');
    await expect(preiseSection).toContainText('Eros');
    await expect(preiseSection).toContainText('Dauerwelle inkl. Haarschnitt');

    const haarschnittRow = preiseSection
      .getByTestId('merged-price-row')
      .filter({ has: page.getByText('Haarschnitt', { exact: true }) });
    await expect(haarschnittRow).toHaveCount(1);
    await expect(haarschnittRow).toContainText('CHF 45');
    await expect(haarschnittRow).toContainText('CHF 35');
    await expect(haarschnittRow.getByTestId('price-row-duration')).toHaveCount(0);
    const haarschnittChips = haarschnittRow.locator('[data-testid^="price-quick-book-"]');
    await expect(haarschnittChips).toHaveCount(2);
    await expect(haarschnittChips.nth(0)).toHaveAttribute('data-chair-accent', 'teal');
    await expect(haarschnittChips.nth(0)).toHaveClass(/text-chair-teal/);
    await expect(haarschnittChips.nth(1)).toHaveAttribute('data-chair-accent', 'pink');
    await expect(haarschnittChips.nth(1)).toHaveClass(/text-chair-pink/);
    await expect(
      haarschnittChips.locator('span.bg-chair-teal, span.bg-chair-pink, span.bg-chair-orange')
    ).toHaveCount(0);
    await expect(preiseSection.getByTestId('price-row-detail')).toHaveCount(0);

    const collapsedTitleSize = await haarschnittRow
      .getByTestId('price-row-title')
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));

    // Clicking product row grows title, hides header duration, scrolls headline below header, keeps 3-line booking buttons (with CHF price, duration, next slot) + photo + description, and no "Beliebiger Barber"
    const haarschnittDetail = haarschnittRow.getByTestId('price-row-detail');
    await expect(async () => {
      if (!(await haarschnittDetail.isVisible())) {
        await haarschnittRow.getByTestId('price-row-toggle').click();
      }
      await expect(haarschnittDetail).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 6000 });
    await expect(haarschnittRow.getByTestId('price-row-duration')).toHaveCount(0);
    await expect(haarschnittRow.locator('[data-testid^="price-quick-book-"]')).toHaveCount(0);
    const haarschnittVideo = haarschnittDetail.getByTestId('service-detail-video');
    await expect(haarschnittVideo).toBeVisible();
    await expect(haarschnittVideo).toHaveAttribute('src', '/videos/service-schnitt.mp4');
    const videoProps = await haarschnittVideo.evaluate((el: HTMLVideoElement) => ({
      muted: el.muted,
      loop: el.loop,
    }));
    expect(videoProps.muted).toBe(true);
    expect(videoProps.loop).toBe(true);
    await expect(haarschnittDetail).toContainText('Präziser Haarschnitt');
    await expect(haarschnittDetail).toContainText('Bei Angelo buchen');
    await expect(haarschnittDetail).toContainText('Bei Eros buchen');
    await expect(haarschnittDetail).not.toContainText('Beliebiger Barber');
    await expect(haarschnittDetail.locator('[data-testid^="service-link-any-"]')).toHaveCount(0);
    await expect(haarschnittDetail).not.toContainText('→');

    const angeloBookBtn = haarschnittDetail.locator('[data-testid^="service-link-angelo-"]');
    const erosBookBtn = haarschnittDetail.locator('[data-testid^="service-link-eros-"]');
    await expect(angeloBookBtn).toContainText('CHF 45');
    await expect(erosBookBtn).toContainText('CHF 35');
    await expect(angeloBookBtn.getByTestId('service-link-duration')).toContainText('30 min');
    await expect(erosBookBtn.getByTestId('service-link-duration')).toContainText('30 min');
    await expect(angeloBookBtn.getByTestId('service-link-availability')).toBeVisible();
    await expect(erosBookBtn.getByTestId('service-link-availability')).toBeVisible();
    const threeLineMetrics = await angeloBookBtn.evaluate((btn) => {
      const label = btn.querySelector('span');
      const duration = btn.querySelector('[data-testid="service-link-duration"]');
      const availability = btn.querySelector('[data-testid="service-link-availability"]');
      return {
        labelY: label ? label.getBoundingClientRect().y : 0,
        durationY: duration ? duration.getBoundingClientRect().y : 0,
        availabilityY: availability ? availability.getBoundingClientRect().y : 0,
      };
    });
    expect(threeLineMetrics.durationY).toBeGreaterThan(threeLineMetrics.labelY);
    expect(threeLineMetrics.availabilityY).toBeGreaterThan(threeLineMetrics.durationY);

    const detailAlignMetrics = await haarschnittDetail.evaluate((detail) => {
      const media = detail.querySelector('video, img')!;
      const btn = detail.querySelector('[data-testid^="service-link-angelo-"]')!;
      return {
        imgBottom: media.getBoundingClientRect().bottom,
        btnBottom: btn.getBoundingClientRect().bottom,
      };
    });
    expect(
      Math.abs(detailAlignMetrics.btnBottom - detailAlignMetrics.imgBottom)
    ).toBeLessThanOrEqual(2);

    await expect(async () => {
      const scrollMetrics = await haarschnittRow.evaluate((row) => {
        const headerBottom =
          document.getElementById('site-header')?.getBoundingClientRect().bottom ?? 0;
        return { headerBottom, rowTop: row.getBoundingClientRect().top };
      });
      expect(scrollMetrics.rowTop).toBeGreaterThanOrEqual(scrollMetrics.headerBottom - 4);
      expect(scrollMetrics.rowTop).toBeLessThanOrEqual(scrollMetrics.headerBottom + 32);
    }).toPass({ timeout: 4000 });

    const expandedTitleSize = await haarschnittRow
      .getByTestId('price-row-title')
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(expandedTitleSize).toBeGreaterThan(collapsedTitleSize);

    await haarschnittRow.getByTestId('price-row-toggle').click();
    await expect(preiseSection.getByTestId('price-row-detail')).toHaveCount(0);
    await expect(haarschnittRow.getByTestId('price-row-duration')).toHaveCount(0);
    await expect(haarschnittRow.locator('[data-testid^="price-quick-book-"]')).toHaveCount(2);

    const exclusiveRow = preiseSection
      .getByTestId('merged-price-row')
      .filter({ hasText: 'Haarschnitt inkl. Vollbart' });
    await expect(exclusiveRow).toHaveCount(1);
    await expect(exclusiveRow).toContainText('CHF 60');
    const exclusiveQuickBook = exclusiveRow.getByTestId('price-quick-book-angelo-pvgoejpc9ucae1w0');
    await expect(exclusiveQuickBook).toBeVisible();
    await expect(exclusiveQuickBook).toHaveAttribute('data-chair-accent', 'teal');
    await expect(exclusiveQuickBook).toHaveClass(/text-chair-teal/);
    await expect(exclusiveQuickBook).toHaveClass(/border-outline-variant/);

    // Clicking a barber in #preise legend scrolls to and reveals their profile in #barbers
    await legend.getByTestId('prices-barber-link-angelo').click();
    await expect(async () => {
      const angeloBox = await page.locator('#barbers #barber-angelo').boundingBox();
      expect(angeloBox).not.toBeNull();
      expect(angeloBox!.y).toBeLessThan(900);
    }).toPass({ timeout: 3000 });

    // Barber name + position lockup matches unified flush-left alignment in #barbers
    const barbersPosAlign = await page.locator('#barbers').evaluate((el) => {
      const square = el.querySelector('.bg-chair-teal')!;
      const heading = el.querySelector('h3')!;
      const pos = heading.parentElement?.nextElementSibling as HTMLElement | null;
      return {
        squareX: square.getBoundingClientRect().x,
        posX: pos ? pos.getBoundingClientRect().x : -1,
      };
    });
    expect(Math.abs(barbersPosAlign.posX - barbersPosAlign.squareX)).toBeLessThanOrEqual(1);
  });

  test('section anchor jump aligns cleanly without double divider gap and highlights active nav link', async ({
    page,
  }) => {
    await page.goto('/');

    const preiseLink = page.locator('#site-header nav a[href$="#preise"]');
    await preiseLink.click();

    await expect(preiseLink).toHaveAttribute('data-active', 'true');

    await expect(async () => {
      const metrics = await page.evaluate(() => {
        const header = document.getElementById('site-header')!;
        const preise = document.getElementById('preise')!;
        return {
          headerBottom: header.getBoundingClientRect().bottom,
          preiseTop: preise.getBoundingClientRect().top,
        };
      });
      // Section top lands right under header bottom edge so the prior section's bottom border
      // aligns under the header border instead of showing two close parallel lines.
      expect(metrics.preiseTop).toBeLessThanOrEqual(metrics.headerBottom + 1.5);
      expect(metrics.headerBottom - metrics.preiseTop).toBeLessThanOrEqual(4);
    }).toPass({ timeout: 4000 });

    const scrollProgress = page.getByTestId('scroll-progress');
    await expect(scrollProgress).toBeAttached();
    await expect(scrollProgress).not.toHaveClass(/via-chair-pink/);
    const readScaleX = () =>
      scrollProgress.evaluate((el) => el.getBoundingClientRect().width / window.innerWidth);
    await expect(async () => {
      expect(await readScaleX()).toBeGreaterThan(0.05);
    }).toPass({ timeout: 4000 });
    await page.locator('footer').scrollIntoViewIfNeeded();
    await expect(async () => {
      expect(await readScaleX()).toBeGreaterThan(0.85);
    }).toPass({ timeout: 4000 });
  });

  test('barber 3-photo mini carousel opens gallery drawer cleanly', async ({ page }) => {
    await page.goto('/');
    await page.locator('#barbers').scrollIntoViewIfNeeded();

    const angeloTrigger = page.getByTestId('barber-gallery-trigger-angelo');
    await expect(angeloTrigger).toBeVisible();
    await expect(angeloTrigger).not.toContainText('↗');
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
    await expect(drawer.getByTestId('booking-open-policies')).toHaveCount(0);
    await expect(drawer).not.toContainText('Nur Barzahlung möglich');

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
    await expect(heroBadge).toContainText('Über 10 verfügbar, nächster:');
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
    await expect(drawer.locator('h2')).toContainText('Termin wählen');
    await expect(drawer.getByTestId('booking-open-policies')).toHaveCount(0);
    await expect(drawer).not.toContainText('Nur Barzahlung möglich');
    // Direct barber deep-link collapses barber row and shows direct service list (no dropdown)
    await expect(drawer.locator('#booking-service-select')).toHaveCount(0);
    await expect(drawer.getByTestId('drawer-selected-barber')).toContainText('Eros');
    await expect(
      drawer.getByTestId('drawer-selected-barber').locator('[data-chair-accent="pink"]')
    ).toHaveClass(/bg-chair-pink/);
    await expect(drawer.getByTestId('booking-service-picker')).toBeVisible();
    const erosHaarschnittOption = drawer
      .getByTestId('drawer-service-option')
      .filter({ hasText: 'Haarschnitt' })
      .first();
    await expect(erosHaarschnittOption).toContainText('CHF 35');
    await expect(erosHaarschnittOption).not.toContainText('35 CHF');

    // Selecting service collapses service list and opens calendar + slots
    await erosHaarschnittOption.click();
    await expect(drawer.getByTestId('drawer-selected-service')).toContainText('Haarschnitt');
    await expect(drawer.getByTestId('booking-service-picker')).toHaveCount(0);
    await expect(drawer.getByRole('button', { name: /10:30/ })).toBeVisible();

    await drawer.getByRole('button', { name: /10:30/ }).click();
    const checkoutBtn = drawer.getByTestId('booking-continue-checkout');
    await expect(checkoutBtn).toHaveText('Weiter');
    await expect(checkoutBtn).not.toContainText('Haarschnitt');
    await expect(checkoutBtn).not.toContainText('10:30');

    // Clicking "Weiter" opens summary + policies screen with "Akzeptieren" before customer details
    await checkoutBtn.click();
    const policiesSummary = drawer.getByTestId('booking-policies-summary');
    await expect(policiesSummary).toContainText('Eros');
    await expect(policiesSummary).toContainText('Haarschnitt');
    await expect(policiesSummary).toContainText('10:30');
    await expect(drawer).toContainText('Nur Barzahlung möglich');
    await expect(drawer.getByTestId('booking-accept-policies')).toContainText('Akzeptieren');
    await drawer.getByTestId('booking-policies-back').click();
    await expect(drawer.getByRole('button', { name: /10:30/ })).toBeVisible();

    const portalLink = drawer.getByTestId('booking-portal-cta');
    await expect(portalLink).toContainText('Oder direkt auf localsearch buchen');
    await expect(portalLink).toHaveAttribute(
      'href',
      new RegExp(
        `staff_id=kg807exysq8ze1p9&service_id=p8elzfyucg67fzpy&select_date=${expectedSelectDate}`
      )
    );

    // Clicking selected barber row expands barber chooser including "Beliebiger Barber" + portraits
    await drawer.getByTestId('drawer-selected-barber').click();
    await expect(drawer.getByTestId('drawer-barber-any')).toContainText('Beliebiger Barber');
    await expect(drawer.getByTestId('drawer-barber-any')).toContainText('Wer zuerst frei ist');
    await expect(drawer.getByTestId('drawer-barber-angelo')).toContainText('13:30');
    await expect(drawer.getByTestId('drawer-barber-eros')).toContainText('09:00');
    await expect(
      drawer.getByTestId('drawer-barber-angelo').locator('[data-chair-accent="teal"]')
    ).toHaveClass(/bg-chair-teal/);
    await expect(
      drawer.getByTestId('drawer-barber-eros').locator('[data-chair-accent="pink"]')
    ).toHaveClass(/bg-chair-pink/);
    await drawer.getByTestId('drawer-barber-any').click();
    await expect(drawer.getByTestId('drawer-selected-barber')).toContainText('Beliebiger Barber');
    await drawer
      .getByTestId('drawer-service-option')
      .filter({ hasText: 'Haarschnitt' })
      .first()
      .click();
    await expect(
      drawer.getByTestId('booking-times-section').getByRole('button', { name: /13:30/ })
    ).toBeVisible();

    // Direct service linking from #preise: expand product accordion and pick Angelo or Eros
    await page.getByRole('button', { name: /schlie(ss|ß)en|close/i }).click();
    await expect(drawer).not.toBeVisible();

    await page.locator('#preise').scrollIntoViewIfNeeded();
    const beardToggle = page
      .locator('#preise')
      .getByTestId('price-row-toggle')
      .filter({ hasText: 'Haarschnitt inkl. Vollbart' });
    await beardToggle.scrollIntoViewIfNeeded();
    await beardToggle.hover();
    await expect(
      page.locator('#preise [data-testid="service-bg-preview"][data-active="true"]')
    ).toHaveCount(1);
    await beardToggle.click();
    const serviceLink = page.getByTestId('service-link-angelo-pvgoejpc9ucae1w0');
    await expect(serviceLink).toBeVisible();
    // Product-specific availability filter: Vollbart mock returns 0 slots (not Angelo's 4 Haarschnitt slots)
    await expect(serviceLink.getByTestId('service-link-availability')).toContainText(
      'Aktuell ausgebucht'
    );
    await serviceLink.click();

    await expect(drawer).toBeVisible();
    await expect(drawer.getByTestId('drawer-selected-barber')).toContainText('Angelo Marena');
    await expect(drawer.getByTestId('drawer-selected-service')).toContainText(
      'Haarschnitt inkl. Vollbart'
    );
    await expect(drawer.getByTestId('booking-portal-cta')).toHaveAttribute(
      'href',
      /staff_id=tiewr2m7o653xe55&service_id=pvgoejpc9ucae1w0/
    );
    // Regular service without inquiryOnEmpty should NOT show the email inquiry button when empty
    await expect(drawer.getByTestId('booking-inquiry-cta')).toHaveCount(0);

    // Click collapsed service row to expand list and pick inquiryOnEmpty service (Dauerwelle)
    await drawer.getByTestId('drawer-selected-service').click();
    await drawer
      .getByTestId('drawer-service-option')
      .filter({ hasText: /dauerwelle/i })
      .first()
      .click();
    const inquiryBtn = drawer.getByTestId('booking-inquiry-cta');
    await expect(inquiryBtn).toBeVisible();
    await expect(inquiryBtn).toContainText('Andere Termine auf Anfrage');
    await expect(inquiryBtn).toHaveAttribute(
      'href',
      /^mailto:marenacutz@gmail\.com\?subject=.*Dauerwelle/
    );

    // Expanding Haarschnitt shows 3rd line live availability for Angelo & Eros and clicking Eros's CHF 35 button preselects Eros + Haarschnitt
    await page.getByRole('button', { name: /schlie(ss|ß)en|close/i }).click();
    await expect(drawer).not.toBeVisible();
    const haarschnittToggle = page.locator(
      '#preise [data-testid="price-row-toggle"][data-service-key="haarschnitt"]'
    );
    await haarschnittToggle.scrollIntoViewIfNeeded();
    await haarschnittToggle.click();
    const angeloCutPriceBtn = page.getByTestId('service-link-angelo-u7jk5evrqos611wh');
    const erosCutPriceBtn = page.getByTestId('service-link-eros-p8elzfyucg67fzpy');
    await expect(angeloCutPriceBtn).toBeVisible();
    await expect(erosCutPriceBtn).toBeVisible();
    await expect(angeloCutPriceBtn).toContainText('CHF 45');
    await expect(erosCutPriceBtn).toContainText('CHF 35');
    await expect(angeloCutPriceBtn.getByTestId('service-link-availability')).toContainText(
      '4 verfügbar, nächster:'
    );
    await expect(angeloCutPriceBtn.getByTestId('service-link-availability')).toContainText('13:30');
    await expect(erosCutPriceBtn.getByTestId('service-link-availability')).toContainText(
      '8 verfügbar, nächster:'
    );
    await expect(erosCutPriceBtn.getByTestId('service-link-availability')).toContainText('09:00');
    await erosCutPriceBtn.click();
    await expect(drawer).toBeVisible();
    await expect(drawer.getByTestId('drawer-selected-barber')).toContainText('Eros');
    await expect(drawer.getByTestId('drawer-selected-service')).toContainText('Haarschnitt');
    await expect(drawer.getByTestId('booking-portal-cta')).toHaveAttribute(
      'href',
      /staff_id=kg807exysq8ze1p9&service_id=p8elzfyucg67fzpy/
    );
  });

  test('scrolls mobile iPhone drawer on calendar date select so calendar and times stay visible together', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' });
    const [y, m, d] = today.split('-').map(Number);
    const futureDate1 = new Date(Date.UTC(y, m - 1, d + 2)).toISOString().slice(0, 10);
    const futureDate2 = new Date(Date.UTC(y, m - 1, d + 3)).toISOString().slice(0, 10);

    await page.route('**/api/booking/summary*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          fetchedAt: new Date().toISOString(),
          windowDays: 21,
          totalSlots: 3,
          nextSlot: {
            date: futureDate1,
            startTime: `${futureDate1}T10:00:00+01:00`,
            time: '10:00',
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
              totalSlots: 2,
              nextSlot: {
                date: futureDate1,
                startTime: `${futureDate1}T10:00:00+01:00`,
                time: '10:00',
              },
            },
            {
              staffId: 'kg807exysq8ze1p9',
              displayName: 'Eros (Erosfadez)',
              slugHint: 'eros',
              defaultServiceId: 'p8elzfyucg67fzpy',
              defaultServiceName: 'Haarschnitt',
              totalSlots: 1,
              nextSlot: {
                date: futureDate2,
                startTime: `${futureDate2}T11:00:00+01:00`,
                time: '11:00',
              },
            },
          ],
        }),
      })
    );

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

    await page.route('**/api/booking/availability*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          serviceId: 'u7jk5evrqos611wh',
          staffId: 'tiewr2m7o653xe55',
          timeZone: 'Europe/Zurich',
          startDate: today,
          endDate: futureDate2,
          fetchedAt: new Date().toISOString(),
          totalSlots: 3,
          nextSlot: {
            date: futureDate1,
            startTime: `${futureDate1}T10:00:00+01:00`,
            time: '10:00',
          },
          days: {
            [futureDate1]: [
              {
                startTime: `${futureDate1}T10:00:00+01:00`,
                time: '10:00',
                staffId: 'tiewr2m7o653xe55',
                durationMinutes: 30,
                spotsOpen: 1,
              },
            ],
            [futureDate2]: [
              {
                startTime: `${futureDate2}T11:00:00+01:00`,
                time: '11:00',
                staffId: 'tiewr2m7o653xe55',
                durationMinutes: 30,
                spotsOpen: 1,
              },
              {
                startTime: `${futureDate2}T14:30:00+01:00`,
                time: '14:30',
                staffId: 'tiewr2m7o653xe55',
                durationMinutes: 30,
                spotsOpen: 1,
              },
            ],
          },
        }),
      })
    );

    await page.goto('/');
    const studioHeroCta = page.getByTestId('availability-studio').first();
    await expect(studioHeroCta.getByTestId('hero-availability-line')).toBeVisible();
    await studioHeroCta.click();

    const drawer = page.getByRole('dialog');
    await expect(drawer.getByTestId('drawer-barber-any')).toBeVisible();
    await drawer.getByTestId('drawer-barber-any').click();

    await expect(drawer.getByTestId('booking-service-picker')).toBeVisible();
    await drawer.getByTestId('drawer-service-option').first().click();

    await expect(drawer.getByTestId('booking-calendar-section')).toBeVisible();
    const scroller = drawer.locator('[data-drawer-scroll]');
    const dayCell = drawer.locator(`[data-slot="calendar-day"][data-value="${futureDate2}"]`);
    await expect(dayCell).toBeVisible();
    await dayCell.click();

    await expect(drawer.getByRole('button', { name: '14:30' })).toBeVisible();
    await expect(async () => {
      const state = await scroller.evaluate((el) => {
        const cal = el.querySelector('[data-testid="booking-calendar-section"]')!;
        const times = el.querySelector('[data-testid="booking-times-section"]')!;
        const sr = el.getBoundingClientRect();
        const cr = cal.getBoundingClientRect();
        const tr = times.getBoundingClientRect();
        return {
          scrollTop: el.scrollTop,
          calendarVisible: cr.bottom > sr.top && cr.top < sr.bottom,
          timesVisible: tr.top < sr.bottom - 20 && tr.bottom > sr.top,
        };
      });
      expect(state.scrollTop).toBeGreaterThan(0);
      expect(state.calendarVisible).toBe(true);
      expect(state.timesVisible).toBe(true);
    }).toPass({ timeout: 4000 });

    // Selecting a time slot gently scrolls the primary continue CTA into comfortable view
    await drawer.getByRole('button', { name: '14:30' }).click();
    await expect(drawer.getByTestId('booking-continue-checkout')).toBeInViewport();

    // Closing drawer and tapping a collapsed bordered price box directly on iPhone (375x812) books that barber+service
    await page.getByRole('button', { name: /schlie(ss|ß)en|close/i }).click();
    await expect(drawer).not.toBeVisible();
    const erosCollapsedPriceBtn = page.getByTestId('price-quick-book-eros-p8elzfyucg67fzpy');
    await erosCollapsedPriceBtn.scrollIntoViewIfNeeded();
    await expect(erosCollapsedPriceBtn).toBeVisible();
    await erosCollapsedPriceBtn.click();
    await expect(drawer).toBeVisible();
    await expect(drawer.getByTestId('drawer-selected-barber')).toContainText('Eros');
    await expect(drawer.getByTestId('drawer-selected-service')).toContainText('Haarschnitt');
  });

  test('completes direct booking for new customers, OTP booking for returning customers, and offers prefilled backup on error', async ({
    page,
  }) => {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' });
    const [y, m, d] = today.split('-').map(Number);
    const futureDate1 = new Date(Date.UTC(y, m - 1, d + 2)).toISOString().slice(0, 10);
    const [f1y, f1m, f1d] = futureDate1.split('-');
    const expectedSelectDate = `${f1m}${f1d}${f1y}`;

    await page.route('**/api/booking/summary*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          fetchedAt: new Date().toISOString(),
          windowDays: 21,
          totalSlots: 1,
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
              totalSlots: 1,
              nextSlot: {
                date: futureDate1,
                startTime: `${futureDate1}T13:30:00+01:00`,
                time: '13:30',
              },
            },
          ],
        }),
      })
    );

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
                  approvalMode: 'immediate',
                },
              ],
            },
          ],
        }),
      })
    );

    await page.route('**/api/booking/availability*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          serviceId: 'u7jk5evrqos611wh',
          staffId: 'tiewr2m7o653xe55',
          timeZone: 'Europe/Zurich',
          startDate: today,
          endDate: futureDate1,
          fetchedAt: new Date().toISOString(),
          totalSlots: 1,
          nextSlot: {
            date: futureDate1,
            startTime: `${futureDate1}T13:30:00+01:00`,
            time: '13:30',
          },
          days: {
            [futureDate1]: [
              {
                startTime: `${futureDate1}T13:30:00+01:00`,
                time: '13:30',
                staffId: 'tiewr2m7o653xe55',
                durationMinutes: 30,
                spotsOpen: 1,
              },
            ],
          },
        }),
      })
    );

    await page.route('**/api/booking/form*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          supported: true,
          unsupportedRequiredLabels: [],
          fields: {
            email: {
              id: 'f_email',
              type: 'email',
              label: 'E-Mail',
              required: true,
              defaultValue: '',
            },
            firstname: {
              id: 'f_first',
              type: 'firstname',
              label: 'Vorname',
              required: true,
              defaultValue: '',
            },
            lastname: {
              id: 'f_last',
              type: 'lastname',
              label: 'Nachname',
              required: true,
              defaultValue: '',
            },
            phone: {
              id: 'f_phone',
              type: 'phone',
              label: 'Telefon',
              required: false,
              defaultValue: '',
            },
            optIn: {
              id: 'f_optin',
              type: 'opt-in',
              label: 'Newsletter',
              required: false,
              defaultValue: false,
            },
          },
          policyText: 'Nur Barzahlung',
        }),
      })
    );

    let bookingMode: 'success' | 'error' = 'success';
    let lastBookPayload: Record<string, unknown> | null = null;
    const authCalls: Array<{ action?: string; contact?: string; code?: string }> = [];

    await page.route('**/api/booking/check-client', async (route) => {
      const body = JSON.parse(route.request().postData() || '{}') as { email?: string };
      const requireLogin = body.email === 'returning@example.ch';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ requireLogin }),
      });
    });

    await page.route('**/api/booking/auth', async (route) => {
      const body = JSON.parse(route.request().postData() || '{}') as {
        action?: string;
        contact?: string;
        code?: string;
      };
      authCalls.push(body);
      if (body.action === 'send') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ ok: true, sent: 'sms', maskedTarget: '+41 79 *** 45 67' }),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          token: 'jwt_verified_123',
          client: {
            id: 'cli_999',
            email: 'returning@example.ch',
            firstName: 'Lukas',
            lastName: 'Meier',
            phone: '+41 79 555 45 67',
          },
        }),
      });
    });

    await page.route('**/api/booking/book', async (route) => {
      lastBookPayload = JSON.parse(route.request().postData() || '{}') as Record<string, unknown>;
      if (bookingMode === 'error') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ ok: false, errorCode: 'UPSTREAM_ERROR' }),
        });
      }
      const contact = (lastBookPayload.contact || {}) as { email?: string };
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          bookingId: 'bk_123',
          state: 'confirmed',
          startTime: `${futureDate1}T13:30:00+01:00`,
          email: contact.email || 'neu@example.ch',
        }),
      });
    });

    await page.goto('/');

    // 1) New customer direct booking (opens directly on barber chooser -> select barber -> select service -> calendar)
    const studioHeroCta = page.getByTestId('availability-studio').first();
    await expect(studioHeroCta.getByTestId('hero-availability-line')).toBeVisible();
    await studioHeroCta.click();
    const drawer = page.getByRole('dialog');
    await drawer.getByTestId('drawer-barber-angelo').click();
    await drawer.getByTestId('drawer-service-option').filter({ hasText: 'Haarschnitt' }).click();
    await drawer.getByTestId('booking-continue-checkout').click();
    await drawer.getByTestId('booking-accept-policies').click();

    await expect(drawer.locator('h2')).toHaveText('Deine Angaben');
    await expect(
      drawer
        .getByTestId('booking-details-form')
        .locator('[role="checkbox"], input[type="checkbox"]')
    ).toHaveCount(0);
    await expect(drawer).not.toContainText(/Werbeaktionen|Aktuelle Informationen/i);
    await drawer.getByTestId('booking-input-email').fill('neu@example.ch');
    await drawer.getByTestId('booking-input-firstname').fill('Max');
    await drawer.getByTestId('booking-input-lastname').fill('Muster');
    await drawer.getByTestId('booking-input-phone').fill('+41 79 123 45 67');
    await drawer.getByTestId('booking-submit-btn').click();

    await expect(drawer.getByTestId('booking-confirmation')).toBeVisible();
    await expect(drawer.getByTestId('booking-confirmation')).toContainText('Angelo Marena');
    await expect(drawer.getByTestId('booking-confirmation')).toContainText('Haarschnitt');
    await expect(drawer.getByTestId('booking-confirmation')).toContainText('13:30');
    await expect(drawer.getByTestId('booking-confirmation')).toContainText('neu@example.ch');
    expect(lastBookPayload?.staffId).toBe('tiewr2m7o653xe55');
    expect(lastBookPayload?.serviceId).toBe('u7jk5evrqos611wh');
    await drawer.getByTestId('booking-done-btn').click();
    await expect(drawer).not.toBeVisible();

    // 2) Returning customer OTP booking
    await page.getByTestId('availability-studio').first().click();
    await drawer.getByTestId('drawer-barber-angelo').click();
    await drawer.getByTestId('drawer-service-option').filter({ hasText: 'Haarschnitt' }).click();
    await drawer.getByTestId('booking-continue-checkout').click();
    await drawer.getByTestId('booking-accept-policies').click();

    await drawer.getByTestId('booking-input-email').fill('returning@example.ch');
    await drawer.getByTestId('booking-input-email').blur();

    const otpPanel = drawer.getByTestId('booking-otp-panel');
    await expect(otpPanel).toBeVisible();
    await drawer.getByTestId('booking-otp-send-sms').click();
    await expect(otpPanel).toContainText('+41 79 *** 45 67');
    await drawer.locator('#booking-otp-code').fill('123456');
    await drawer.getByTestId('booking-otp-verify').click();

    await expect(drawer.getByTestId('booking-otp-verified')).toBeVisible();
    await drawer.getByTestId('booking-submit-btn').click();

    await expect(drawer.getByTestId('booking-confirmation')).toBeVisible();
    await expect(drawer.getByTestId('booking-confirmation')).toContainText('returning@example.ch');
    expect(lastBookPayload?.clientToken).toBe('jwt_verified_123');
    expect(lastBookPayload?.clientId).toBe('cli_999');
    await drawer.getByTestId('booking-done-btn').click();

    // 2b) Upfront "Schon Kunde?" login with Swiss local phone number (without +41)
    authCalls.length = 0;
    await page.getByTestId('availability-studio').first().click();
    await drawer.getByTestId('drawer-barber-angelo').click();
    await drawer.getByTestId('drawer-service-option').filter({ hasText: 'Haarschnitt' }).click();
    await drawer.getByTestId('booking-continue-checkout').click();
    await drawer.getByTestId('booking-accept-policies').click();

    await drawer.getByTestId('booking-otp-logout').click();
    await drawer.getByTestId('booking-input-email').fill('');
    await drawer.getByTestId('booking-input-firstname').fill('');
    await drawer.getByTestId('booking-input-lastname').fill('');
    await drawer.getByTestId('booking-input-phone').fill('');

    await expect(drawer.getByTestId('booking-returning-toggle-bar')).toBeVisible();
    await drawer.getByTestId('booking-returning-toggle').click();
    await drawer.getByTestId('booking-otp-contact').fill('079 555 45 67');
    await drawer.getByTestId('booking-otp-send-sms').click();
    await expect(drawer.getByTestId('booking-otp-panel')).toContainText('+41 79 *** 45 67');

    await drawer.locator('#booking-otp-code').fill('654321');
    await drawer.getByTestId('booking-otp-verify').click();

    await expect(drawer.getByTestId('booking-otp-verified')).toBeVisible();
    await expect(drawer.getByTestId('booking-input-email')).toHaveValue('returning@example.ch');
    await expect(drawer.getByTestId('booking-input-firstname')).toHaveValue('Lukas');
    await expect(drawer.getByTestId('booking-input-lastname')).toHaveValue('Meier');
    await expect(drawer.getByTestId('booking-input-phone')).toHaveValue('+41 79 555 45 67');
    expect(authCalls).toEqual([
      { action: 'send', contact: '+41795554567', byEmail: false, locale: 'de' },
      { action: 'verify', contact: '+41795554567', code: '654321', locale: 'de' },
    ]);

    await drawer.getByTestId('booking-submit-btn').click();
    await expect(drawer.getByTestId('booking-confirmation')).toBeVisible();
    await drawer.getByTestId('booking-done-btn').click();

    // 3) Upstream error offers prefilled localsearch backup CTA
    bookingMode = 'error';
    await page.getByTestId('availability-studio').first().click();
    await drawer.getByTestId('drawer-barber-angelo').click();
    await drawer.getByTestId('drawer-service-option').filter({ hasText: 'Haarschnitt' }).click();
    await drawer.getByTestId('booking-continue-checkout').click();
    await drawer.getByTestId('booking-accept-policies').click();

    await drawer.getByTestId('booking-input-email').fill('backup@example.ch');
    await drawer.getByTestId('booking-input-firstname').fill('Anna');
    await drawer.getByTestId('booking-input-lastname').fill('Test');
    await drawer.getByTestId('booking-submit-btn').click();

    const errorBox = drawer.getByTestId('booking-submit-error');
    await expect(errorBox).toBeVisible();
    const fallbackCta = errorBox.getByTestId('booking-fallback-portal-cta');
    await expect(fallbackCta).toHaveAttribute(
      'href',
      new RegExp(
        `staff_id=tiewr2m7o653xe55&service_id=u7jk5evrqos611wh&select_date=${expectedSelectDate}.*first_name=Anna&last_name=Test&email=backup%40example\\.ch`
      )
    );
  });
});

// ─── Dark / Light toggle & dual hero image swap ────────────────────────────

test.describe('Dark/Light toggle and hero image swap', () => {
  test('defaults to dark pale mode and swaps hero image cleanly on toggle', async ({ page }) => {
    await page.goto('/');

    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'pale');
    await expect(html).toHaveAttribute('data-mode', 'dark');
    await expect(html).toHaveAttribute('data-font', 'hubot-sans');
    await expect(html).toHaveAttribute('data-logo-accent', 'orange');
    await expect(html).toHaveClass(/dark/);
    await expect(page.locator('head link[href*="cdn.jsdelivr.net"]')).toHaveCount(0);
    await expect(
      page.locator('head link[rel="preload"][href="/fonts/Hubot-Sans.woff2"]')
    ).toHaveCount(1);
    await expect(
      page.locator('head link[rel="preload"][as="image"][href="/images/salon-hero-new.webp"]')
    ).toHaveCount(1);

    const darkImg = page.locator('#hero img.hero-img--dark, #hero img.emdash-image--dark');
    const lightImg = page.locator('#hero img.hero-img--light, #hero img.emdash-image--light');
    await expect(darkImg).toBeVisible();
    await expect(lightImg).toBeHidden();
    await expect(darkImg).toHaveAttribute('src', /salon-hero-new\.webp/);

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
    await expect(lightImg).toHaveAttribute('src', /about-salon-hero\.webp/);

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

  test('switches between pale and studio theme presets and font switcher persists across reload', async ({
    page,
  }) => {
    await page.goto('/');

    const html = page.locator('html');
    const body = page.locator('body');
    await expect(html).toHaveAttribute('data-theme', 'pale');
    await expect(html).toHaveAttribute('data-mode', 'dark');
    await expect(html).toHaveAttribute('data-font', 'hubot-sans');
    await expect(html).toHaveAttribute('data-logo-accent', 'orange');
    await expect(body).toHaveCSS('background-color', 'rgb(19, 19, 19)');

    const headerLogoTint = page.locator('header [data-testid="logo-subtext-tint"]');
    const footerLogoTint = page.locator('footer [data-testid="logo-subtext-tint"]');
    const headerDefaultDarkLogo = page.locator(
      'header img.brand-logo__variant--default.brand-logo__img--dark'
    );
    const headerOverpassDarkLogo = page.locator(
      'header img.brand-logo__variant--overpass.brand-logo__img--dark'
    );
    const headerOverpassLightLogo = page.locator(
      'header img.brand-logo__variant--overpass.brand-logo__img--light'
    );
    await expect(headerDefaultDarkLogo).toBeVisible();
    await expect(headerOverpassDarkLogo).toBeHidden();
    await expect(headerLogoTint).toHaveCSS('background-color', 'rgb(255, 182, 139)');
    await expect(footerLogoTint).toHaveCSS('background-color', 'rgb(255, 182, 139)');

    // Switch logo subtext color to teal and verify both header & footer logos update
    await page.getByTestId('logo-accent-teal').scrollIntoViewIfNeeded();
    await page.getByTestId('logo-accent-teal').click();
    await expect(html).toHaveAttribute('data-logo-accent', 'teal');
    await expect(headerLogoTint).toHaveCSS('background-color', 'rgb(166, 212, 208)');
    await expect(footerLogoTint).toHaveCSS('background-color', 'rgb(166, 212, 208)');

    // Switch font in default Pale Dark mode first to ensure [data-theme="pale"][data-mode="dark"] does not override font CSS variables
    await page.getByTestId('font-switcher').scrollIntoViewIfNeeded();
    await page.getByTestId('font-switcher').click();
    await page.getByTestId('font-option-space-grotesk').click();
    await expect(html).toHaveAttribute('data-font', 'space-grotesk');
    await expect(page.locator('head link[data-font-sheet="space-grotesk"]')).toHaveCount(1);
    const bodyFontInPale = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    const headingFontInPale = await page.evaluate(
      () => getComputedStyle(document.querySelector('h1')!).fontFamily
    );
    expect(bodyFontInPale).toContain('Space Grotesk');
    expect(headingFontInPale).toContain('Space Grotesk');

    const softBtn = page.getByTestId('theme-option-soft');
    await softBtn.scrollIntoViewIfNeeded();
    await softBtn.click();

    await expect(html).toHaveAttribute('data-theme', 'soft');
    await expect(body).toHaveCSS('background-color', 'rgb(20, 20, 21)');
    await expect(headerLogoTint).toHaveCSS('background-color', 'rgb(132, 169, 166)');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'soft');
    await expect(body).toHaveCSS('background-color', 'rgb(20, 20, 21)');

    const modeBtn = page.getByTestId('mode-switcher');
    await modeBtn.scrollIntoViewIfNeeded();
    await expect(async () => {
      if ((await html.getAttribute('data-mode')) !== 'light') {
        await modeBtn.click();
      }
      await expect(html).toHaveAttribute('data-mode', 'light', { timeout: 500 });
    }).toPass();
    await expect(body).toHaveCSS('background-color', 'rgb(243, 243, 241)');
    await modeBtn.click();
    await expect(html).toHaveAttribute('data-mode', 'dark');

    const studioBtn = page.getByTestId('theme-option-studio');
    await studioBtn.scrollIntoViewIfNeeded();
    await studioBtn.click();

    await expect(html).toHaveAttribute('data-theme', 'studio');
    await expect(body).toHaveCSS('background-color', 'rgb(11, 11, 12)');

    // Switch font via footer dropdown switcher and verify on-demand stylesheet injection
    await page.getByTestId('font-switcher').click();
    await page.getByTestId('font-option-overpass').click();
    await expect(html).toHaveAttribute('data-font', 'overpass');
    await expect(page.locator('head link[data-font-sheet="overpass"]')).toHaveCount(1);
    const overpassBodyFont = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    expect(overpassBodyFont).toContain('Overpass');
    await expect(headerOverpassDarkLogo).toBeVisible();
    await expect(headerDefaultDarkLogo).toBeHidden();
    await expect(headerOverpassLightLogo).toBeHidden();
    expect(await headerLogoTint.evaluate((el) => getComputedStyle(el).maskImage)).toContain(
      'logo-overpass.webp'
    );

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'studio');
    await expect(html).toHaveAttribute('data-mode', 'dark');
    await expect(html).toHaveAttribute('data-font', 'overpass');
    await expect(headerOverpassDarkLogo).toBeVisible();
    await expect(headerDefaultDarkLogo).toBeHidden();
    await expect(html).toHaveAttribute('data-logo-accent', 'teal');
    await expect(headerLogoTint).toHaveCSS('background-color', 'rgb(32, 178, 163)');
    await expect(footerLogoTint).toHaveCSS('background-color', 'rgb(32, 178, 163)');
    await expect(body).toHaveCSS('background-color', 'rgb(11, 11, 12)');
    await expect(page.locator('head link[data-font-sheet="overpass"]')).toHaveCount(1);

    await modeBtn.scrollIntoViewIfNeeded();
    await expect(async () => {
      if ((await html.getAttribute('data-mode')) !== 'light') {
        await modeBtn.click();
      }
      await expect(html).toHaveAttribute('data-mode', 'light', { timeout: 500 });
    }).toPass();
    await expect(body).toHaveCSS('background-color', 'rgb(245, 244, 240)');
    await expect(headerOverpassLightLogo).toBeVisible();
    await expect(headerOverpassDarkLogo).toBeHidden();

    await modeBtn.click();
    await expect(html).toHaveAttribute('data-mode', 'dark');

    await page.getByTestId('theme-option-pale').click();
    await expect(html).toHaveAttribute('data-theme', 'pale');
    await expect(body).toHaveCSS('background-color', 'rgb(19, 19, 19)');

    await page.getByTestId('font-switcher').click();
    await page.getByTestId('font-option-gantari').click();
    await expect(html).toHaveAttribute('data-font', 'gantari');
    await expect(headerDefaultDarkLogo).toBeVisible();
    await expect(headerOverpassDarkLogo).toBeHidden();
    await expect(page.locator('head link[data-font-sheet="gantari"]')).toHaveCount(1);
  });
});

// ─── Multilang (DE / EN / FR / IT) ─────────────────────────────────────────

test.describe('Multilingual routes', () => {
  test('serves localized homepages for EN, FR, IT', async ({ page }) => {
    for (const check of [
      { path: '/en', lang: 'en', heading: 'Services & Pricing' },
      { path: '/fr', lang: 'fr-CH', heading: 'Prestations & Tarifs' },
      { path: '/it', lang: 'it-CH', heading: 'Servizi & Prezzi' },
    ]) {
      const res = await page.goto(check.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', check.lang);
      await expect(page.locator('#preise')).toContainText(check.heading);
      if (check.path === '/en') {
        await expect(page.getByTestId('availability-barber-eros')).toBeVisible();
        await expect(page.getByTestId('google-reviews-link')).toContainText(
          '5.0 average across 46 Google reviews'
        );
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
    const parsedSchemas = jsonLdScripts.map(
      (raw) =>
        JSON.parse(raw) as {
          '@type'?: string;
          aggregateRating?: { ratingValue?: number; reviewCount?: number };
        }
    );
    const barberShop = parsedSchemas.find((s) => s['@type'] === 'BarberShop');
    expect(barberShop).toBeDefined();
    expect(barberShop?.aggregateRating?.ratingValue).toBe(5);
    expect(barberShop?.aggregateRating?.reviewCount).toBe(46);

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

    const mobileDockLabels = await mobilePage
      .locator('[data-mobile-dock] > *')
      .evaluateAll((els) => els.map((el) => el.textContent?.trim() ?? ''));
    expect(mobileDockLabels).toEqual(['Preise', 'Barbers', 'Standort', 'Über uns']);

    const hasHorizontalOverflow = await mobilePage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);

    const bookingDialog = mobilePage.getByRole('dialog');
    await expect(async () => {
      if (!(await bookingDialog.isVisible())) {
        await mobilePage.getByTestId('availability-studio').first().click();
      }
      await expect(bookingDialog).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 6000 });
    await expect
      .poll(async () => (await bookingDialog.boundingBox())?.y ?? 999)
      .toBeLessThanOrEqual(2);
    const bookingBox = await bookingDialog.boundingBox();
    expect(bookingBox).not.toBeNull();
    expect(bookingBox!.height).toBeGreaterThanOrEqual(800);

    await mobilePage.keyboard.press('Escape');
    await expect(bookingDialog).not.toBeVisible();

    await mobilePage.locator('#barbers').scrollIntoViewIfNeeded();
    const galleryDialog = mobilePage.getByRole('dialog');
    await expect(async () => {
      if (!(await galleryDialog.isVisible())) {
        await mobilePage.getByTestId('barber-gallery-trigger-angelo').click();
      }
      await expect(galleryDialog).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 6000 });
    await expect
      .poll(async () => (await galleryDialog.boundingBox())?.y ?? 999)
      .toBeLessThanOrEqual(2);
    const galleryBox = await galleryDialog.boundingBox();
    expect(galleryBox).not.toBeNull();
    expect(galleryBox!.height).toBeGreaterThanOrEqual(800);
    await mobileCtx.close();
  });
});
