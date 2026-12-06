import { describe, expect, it } from 'vitest';
import {
  buildInquiryMailto,
  buildLocalsearchDeepLink,
  formatNextSlotLabel,
  formatSelectDateParam,
  matchStaffSlugHint,
  normalizeAvailabilities,
  pickDefaultService,
  type BookingService,
} from '../booking';
import { detectSuggestedLocale, getUiStrings } from '../i18n';

describe('booking helpers', () => {
  it('formats YYYY-MM-DD as MMDDYYYY for vCita select_date param', () => {
    expect(formatSelectDateParam('2026-12-16')).toBe('12162026');
    expect(formatSelectDateParam('2027-01-05')).toBe('01052027');
    expect(formatSelectDateParam('invalid')).toBe('');
  });

  it('builds localsearch deep-links with staff, service, and select_date', () => {
    expect(
      buildLocalsearchDeepLink({
        staffId: 'tiewr2m7o653xe55',
        serviceId: 'u7jk5evrqos611wh',
        date: '2026-12-16',
      })
    ).toBe(
      'https://one.localsearch.ch/portal/oezm3ma1ibdv58pj#/schedule?o=ZGlyZWN0&isWidget=false&staff_id=tiewr2m7o653xe55&service_id=u7jk5evrqos611wh&select_date=12162026'
    );

    expect(
      buildLocalsearchDeepLink({
        staffId: 'tiewr2m7o653xe55',
      })
    ).toBe(
      'https://one.localsearch.ch/portal/oezm3ma1ibdv58pj#/schedule?o=ZGlyZWN0&isWidget=false&staff_id=tiewr2m7o653xe55'
    );

    expect(
      buildLocalsearchDeepLink({
        fallbackUrl: 'https://example.com/fallback',
      })
    ).toBe('https://example.com/fallback');
  });

  it('normalizes availability map, filters closed spots, sorts slots, and finds earliest slot', () => {
    const result = normalizeAvailabilities(
      {
        '2026-12-16': [
          {
            staff_id: 'tiewr2m7o653xe55',
            spots_open: 1,
            start_time: '2026-12-16T11:30:00+01:00',
            duration_minutes: 30,
          },
          {
            staff_id: 'tiewr2m7o653xe55',
            spots_open: 0,
            start_time: '2026-12-16T10:30:00+01:00',
            duration_minutes: 30,
          },
          {
            staff_id: 'tiewr2m7o653xe55',
            spots_open: 1,
            start_time: '2026-12-16T11:00:00+01:00',
            duration_minutes: 30,
          },
        ],
        '2026-12-08': [
          {
            staff_id: 'tiewr2m7o653xe55',
            spots_open: 1,
            start_time: '2026-12-08T13:30:00+01:00',
            duration_minutes: 30,
          },
        ],
        '2026-12-09': [
          {
            staff_id: 'tiewr2m7o653xe55',
            spots_open: 0,
            start_time: '2026-12-09T09:00:00+01:00',
            duration_minutes: 30,
          },
        ],
      },
      'fallback'
    );

    expect(Object.keys(result.days)).toEqual(['2026-12-08', '2026-12-16']);
    expect(result.days['2026-12-16'].map((s) => s.time)).toEqual(['11:00', '11:30']);
    expect(result.totalSlots).toBe(3);
    expect(result.nextSlot).toEqual({
      date: '2026-12-08',
      startTime: '2026-12-08T13:30:00+01:00',
      time: '13:30',
    });
  });

  it('derives staff slug hints and picks Haarschnitt as default service', () => {
    expect(matchStaffSlugHint('Angelo Marena')).toBe('angelo');
    expect(matchStaffSlugHint('Eros (Erosfadez)')).toBe('eros');

    const services: BookingService[] = [
      {
        id: 'svc-1',
        categoryId: 'cat-1',
        categoryName: 'Herren',
        categoryPosition: 1,
        name: 'Vollbart mit Übergang',
        duration: 15,
        price: 20,
        currency: 'CHF',
        hasDescription: false,
      },
      {
        id: 'svc-2',
        categoryId: 'cat-1',
        categoryName: 'Herren',
        categoryPosition: 1,
        name: 'Haarschnitt',
        duration: 30,
        price: 45,
        currency: 'CHF',
        hasDescription: false,
      },
    ];

    expect(pickDefaultService(services)?.id).toBe('svc-2');
    expect(pickDefaultService([services[0]])?.id).toBe('svc-1');
    expect(pickDefaultService([])).toBeUndefined();
  });

  it('formats next slot labels for today, tomorrow, and future dates in DE/EN/FR/IT', () => {
    // 2026-12-06T12:00:00Z = 2026-12-06 13:00 in Europe/Zurich
    const now = new Date('2026-12-06T12:00:00Z');

    expect(formatNextSlotLabel('2026-12-06', '14:00', 'de', now)).toBe('Heute · 14:00');
    expect(formatNextSlotLabel('2026-12-07', '09:30', 'de', now)).toBe('Morgen · 09:30');
    expect(formatNextSlotLabel('2026-12-06', '14:00', 'en', now)).toBe('Today · 14:00');
    expect(formatNextSlotLabel('2026-12-07', '09:30', 'fr', now)).toBe('Demain · 09:30');
    expect(formatNextSlotLabel('2026-12-07', '09:30', 'it', now)).toBe('Domani · 09:30');

    const futureDe = formatNextSlotLabel('2026-12-16', '11:00', 'de', now);
    expect(futureDe).toContain('16');
    expect(futureDe).toContain('11:00');
  });

  it('caps slot counts above 10 with localized "Over 10" labels', () => {
    expect(getUiStrings('de').booking.slotsCount(1)).toBe('1 freier Termin');
    expect(getUiStrings('de').booking.slotsCount(10)).toBe('10 freie Termine');
    expect(getUiStrings('de').booking.slotsCount(11)).toBe('Über 10 freie Termine');
    expect(getUiStrings('de').booking.slotsCount(193)).toBe('Über 10 freie Termine');

    expect(getUiStrings('en').booking.slotsCount(8)).toBe('8 open slots');
    expect(getUiStrings('en').booking.slotsCount(12)).toBe('Over 10 open slots');
    expect(getUiStrings('fr').booking.slotsCount(12)).toBe('Plus de 10 créneaux libres');
    expect(getUiStrings('it').booking.slotsCount(12)).toBe('Oltre 10 posti liberi');
  });

  it('detects suggested locale only on de when browser prefers fr, en, or it', () => {
    expect(detectSuggestedLocale(['fr-CH', 'en'], 'de')).toBe('fr');
    expect(detectSuggestedLocale(['en-US', 'de'], 'de')).toBe('en');
    expect(detectSuggestedLocale(['it-CH'], 'de')).toBe('it');
    expect(detectSuggestedLocale(['de-CH', 'en'], 'de')).toBeNull();
    expect(detectSuggestedLocale(['es-ES', 'en-GB'], 'de')).toBe('en');
    expect(detectSuggestedLocale(['es-ES'], 'de')).toBeNull();
    expect(detectSuggestedLocale(['en-US'], 'en')).toBeNull();
  });

  it('builds localized mailto inquiry links with encoded subject and body', () => {
    const deHref = buildInquiryMailto({
      email: 'marenacutz@gmail.com',
      barberName: 'Angelo Marena',
      serviceName: 'Dauerwelle inkl. Haarschnitt',
      locale: 'de',
    });
    expect(deHref.startsWith('mailto:marenacutz@gmail.com?subject=')).toBe(true);
    expect(deHref).not.toContain('+');
    const decodedDe = decodeURIComponent(deHref);
    expect(decodedDe).toContain('Terminanfrage — Dauerwelle inkl. Haarschnitt — Angelo Marena');
    expect(decodedDe).toContain('Wunschtage / Uhrzeiten');

    const enHref = decodeURIComponent(
      buildInquiryMailto({
        email: 'marenacutz@gmail.com',
        barberName: 'Eros',
        serviceName: 'Perm incl. Haircut',
        locale: 'en',
      })
    );
    expect(enHref).toContain('Appointment Inquiry — Perm incl. Haircut — Eros');
  });
});
