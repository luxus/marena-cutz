import { describe, expect, it } from 'vitest';
import {
  buildAnyBarberServices,
  buildInquiryMailto,
  buildLocalsearchDeepLink,
  buildVcitaBookingFormData,
  buildVcitaBookingRequestBody,
  formatNextSlotLabel,
  formatSelectDateParam,
  isValidVcitaLoginContact,
  matchStaffSlugHint,
  mergeBarberAvailabilities,
  normalizeAvailabilities,
  normalizeVcitaLoginContact,
  parseVcitaBookingForm,
  pickDefaultService,
  type BookingCatalogStaff,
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

  it('builds localsearch deep-links with optional prefilled contact params', () => {
    const url = buildLocalsearchDeepLink({
      staffId: 'tiewr2m7o653xe55',
      serviceId: 'u7jk5evrqos611wh',
      date: '2026-12-16',
      firstName: 'Max',
      lastName: 'Muster',
      email: 'max@example.ch',
      phone: '+41 79 123 45 67',
    });

    const parsed = new URL(url);
    const hashParams = new URLSearchParams(parsed.hash.split('?')[1]);
    expect(hashParams.get('staff_id')).toBe('tiewr2m7o653xe55');
    expect(hashParams.get('service_id')).toBe('u7jk5evrqos611wh');
    expect(hashParams.get('select_date')).toBe('12162026');
    expect(hashParams.get('first_name')).toBe('Max');
    expect(hashParams.get('last_name')).toBe('Muster');
    expect(hashParams.get('email')).toBe('max@example.ch');
    expect(hashParams.get('phone')).toBe('+41 79 123 45 67');
  });

  it('parses standard vCita booking form and detects unsupported required fields', () => {
    const standardSchema = parseVcitaBookingForm({
      sections: [
        {
          type: 'fields',
          fields: [
            [
              {
                id: 'hnzyoa31hxnsowhc',
                type: 'email',
                label: 'E-Mail',
                required: true,
                default_value: '',
              },
            ],
            [
              {
                id: 'kybgy0fflggbgnla',
                type: 'firstname',
                label: 'Vorname',
                required: true,
                default_value: '',
              },
              {
                id: '03cxyka7pviy7bci',
                type: 'lastname',
                label: 'Nachname',
                required: true,
                default_value: '',
              },
            ],
            [
              {
                id: 'n7tor22xmzysopfn',
                type: 'phone',
                label: 'Telefon',
                required: false,
                default_value: '',
              },
            ],
            [
              {
                id: 'ni25v54ggdrul33f',
                type: 'opt-in',
                label: 'Newsletter',
                required: false,
                default_value: false,
              },
            ],
          ],
        },
        {
          type: 'policies',
          fields: [
            [
              {
                id: 'meetings_policy',
                type: 'policy',
                label: 'Buchungsrichtlinien',
                default_value: 'Nur Barzahlung',
              },
            ],
          ],
        },
      ],
    });

    expect(standardSchema.supported).toBe(true);
    expect(standardSchema.unsupportedRequiredLabels).toEqual([]);
    expect(standardSchema.fields.email?.id).toBe('hnzyoa31hxnsowhc');
    expect(standardSchema.fields.firstname?.id).toBe('kybgy0fflggbgnla');
    expect(standardSchema.fields.lastname?.id).toBe('03cxyka7pviy7bci');
    expect(standardSchema.fields.phone?.id).toBe('n7tor22xmzysopfn');
    expect(standardSchema.fields.optIn?.id).toBe('ni25v54ggdrul33f');
    expect(standardSchema.policyText).toBe('Nur Barzahlung');

    const formData = buildVcitaBookingFormData(standardSchema, {
      email: ' test@example.ch ',
      firstName: ' Max ',
      lastName: ' Muster ',
      phone: ' +41 79 000 00 00 ',
      optIn: true,
    });
    expect(formData).toEqual({
      fields: {
        hnzyoa31hxnsowhc: 'test@example.ch',
        kybgy0fflggbgnla: 'Max',
        '03cxyka7pviy7bci': 'Muster',
        n7tor22xmzysopfn: '+41 79 000 00 00',
        ni25v54ggdrul33f: true,
      },
    });

    const unsupportedSchema = parseVcitaBookingForm({
      sections: [
        {
          type: 'fields',
          fields: [
            [{ id: 'f_email', type: 'email', label: 'E-Mail', required: true }],
            [{ id: 'f_custom', type: 'dropdown', label: 'Haartyp', required: true }],
          ],
        },
      ],
    });
    expect(unsupportedSchema.supported).toBe(false);
    expect(unsupportedSchema.unsupportedRequiredLabels).toEqual(['Haartyp']);
  });

  it('builds vCita booking request body for immediate vs single_choice and auth state', () => {
    const guestBody = buildVcitaBookingRequestBody({
      staffId: 'tiewr2m7o653xe55',
      serviceId: 'u7jk5evrqos611wh',
      startTime: '2026-12-16T11:30:00+01:00',
      approvalMode: 'immediate',
      formData: { fields: { hnzyoa31hxnsowhc: 'guest@example.ch' } },
      isAuthenticated: false,
      locale: 'de',
    });

    expect(guestBody).toEqual({
      business_id: 'oezm3ma1ibdv58pj',
      staff_id: 'tiewr2m7o653xe55',
      service_id: 'u7jk5evrqos611wh',
      time_zone: 'Europe/Zurich',
      booking_type: 'appointment',
      start_time: '2026-12-16T10:30:00.000Z',
      preferred_language: 'de',
      form_data: { fields: { hnzyoa31hxnsowhc: 'guest@example.ch' } },
    });

    const authChoiceBody = buildVcitaBookingRequestBody({
      staffId: 'tiewr2m7o653xe55',
      serviceId: 'u7jk5evrqos611wh',
      startTime: '2026-12-16T11:30:00+01:00',
      approvalMode: 'single_choice',
      formData: { fields: { hnzyoa31hxnsowhc: 'member@example.ch' } },
      clientId: 'cli_12345',
      isAuthenticated: true,
      locale: 'fr',
    });

    expect(authChoiceBody).toEqual({
      business_id: 'oezm3ma1ibdv58pj',
      staff_id: 'tiewr2m7o653xe55',
      service_id: 'u7jk5evrqos611wh',
      time_zone: 'Europe/Zurich',
      booking_type: 'appointment',
      optional_times: ['2026-12-16T10:30:00.000Z'],
      client_id: 'cli_12345',
      form_data: { fields: { hnzyoa31hxnsowhc: 'member@example.ch' } },
    });
  });

  it('normalizes Swiss phone numbers without country code and validates login contacts', () => {
    expect(normalizeVcitaLoginContact('079 123 45 67')).toBe('+41791234567');
    expect(normalizeVcitaLoginContact('79 123 45 67')).toBe('+41791234567');
    expect(normalizeVcitaLoginContact('+41 079 123 45 67')).toBe('+41791234567');
    expect(normalizeVcitaLoginContact('0041 79 123 45 67')).toBe('+41791234567');
    expect(normalizeVcitaLoginContact('41 79 123 45 67')).toBe('+41791234567');
    expect(normalizeVcitaLoginContact('+41 (79) 123-45-67')).toBe('+41791234567');
    expect(normalizeVcitaLoginContact('+49 170 1234567')).toBe('+491701234567');
    expect(normalizeVcitaLoginContact(' max@example.ch ')).toBe('max@example.ch');

    expect(isValidVcitaLoginContact('079 123 45 67')).toBe(true);
    expect(isValidVcitaLoginContact('max@example.ch')).toBe(true);
    expect(isValidVcitaLoginContact('123')).toBe(false);
    expect(isValidVcitaLoginContact('abc')).toBe(false);
  });

  it('merges services and chronological availability across barbers for any-barber mode', () => {
    const angelo: BookingCatalogStaff = {
      id: 'staff_angelo',
      displayName: 'Angelo Marena',
      slugHint: 'angelo',
      photoUrl: null,
      role: 'admin',
      services: [
        {
          id: 'svc_angelo_cut',
          categoryId: 'cat_h',
          categoryName: 'Herren',
          categoryPosition: 1,
          name: 'Haarschnitt',
          duration: 30,
          price: 45,
          currency: 'CHF',
          hasDescription: false,
        },
        {
          id: 'svc_angelo_perm',
          categoryId: 'cat_p',
          categoryName: 'Perm & Color',
          categoryPosition: 4,
          name: 'Dauerwelle inkl. Haarschnitt',
          duration: 150,
          price: 190,
          currency: 'CHF',
          hasDescription: false,
        },
      ],
    };

    const eros: BookingCatalogStaff = {
      id: 'staff_eros',
      displayName: 'Eros (Erosfadez)',
      slugHint: 'eros',
      photoUrl: null,
      role: 'user',
      services: [
        {
          id: 'svc_eros_cut',
          categoryId: 'cat_he',
          categoryName: 'Herren (Eros)',
          categoryPosition: 1,
          name: 'Haarschnitt',
          duration: 30,
          price: 35,
          currency: 'CHF',
          hasDescription: false,
        },
      ],
    };

    const options = buildAnyBarberServices([angelo, eros]);
    expect(options.map((o) => o.name)).toEqual(['Haarschnitt', 'Dauerwelle inkl. Haarschnitt']);
    expect(options[0].categoryName).toBe('Herren');
    expect(options[0].minPrice).toBe(35);
    expect(options[0].maxPrice).toBe(45);
    expect(options[0].matches).toHaveLength(2);
    expect(options[1].matches).toHaveLength(1);

    const merged = mergeBarberAvailabilities([
      {
        staff: angelo,
        service: angelo.services[0],
        availability: {
          serviceId: angelo.services[0].id,
          staffId: angelo.id,
          timeZone: 'Europe/Zurich',
          startDate: '2026-12-10',
          endDate: '2026-12-20',
          fetchedAt: '2026-12-10T08:00:00Z',
          totalSlots: 2,
          nextSlot: { date: '2026-12-12', startTime: '2026-12-12T09:00:00+01:00', time: '09:00' },
          days: {
            '2026-12-12': [
              {
                startTime: '2026-12-12T09:00:00+01:00',
                time: '09:00',
                staffId: angelo.id,
                durationMinutes: 30,
                spotsOpen: 1,
              },
              {
                startTime: '2026-12-12T13:30:00+01:00',
                time: '13:30',
                staffId: angelo.id,
                durationMinutes: 30,
                spotsOpen: 1,
              },
            ],
          },
        },
      },
      {
        staff: eros,
        service: eros.services[0],
        availability: {
          serviceId: eros.services[0].id,
          staffId: eros.id,
          timeZone: 'Europe/Zurich',
          startDate: '2026-12-10',
          endDate: '2026-12-20',
          fetchedAt: '2026-12-10T08:00:00Z',
          totalSlots: 2,
          nextSlot: { date: '2026-12-11', startTime: '2026-12-11T10:00:00+01:00', time: '10:00' },
          days: {
            '2026-12-11': [
              {
                startTime: '2026-12-11T10:00:00+01:00',
                time: '10:00',
                staffId: eros.id,
                durationMinutes: 30,
                spotsOpen: 1,
              },
            ],
            '2026-12-12': [
              {
                startTime: '2026-12-12T09:00:00+01:00',
                time: '09:00',
                staffId: eros.id,
                durationMinutes: 30,
                spotsOpen: 1,
              },
            ],
          },
        },
      },
    ]);

    expect(Object.keys(merged.days)).toEqual(['2026-12-11', '2026-12-12']);
    expect(merged.totalSlots).toBe(3);
    expect(merged.nextSlot).toEqual({
      date: '2026-12-11',
      startTime: '2026-12-11T10:00:00+01:00',
      time: '10:00',
      staffId: eros.id,
      serviceId: eros.services[0].id,
      staffDisplayName: eros.displayName,
    });
    // Simultaneous 09:00 slot deduplicated, preserving the first matching barber (Angelo)
    expect(merged.days['2026-12-12']).toHaveLength(2);
    expect(merged.days['2026-12-12'][0].staffId).toBe(angelo.id);
    expect(merged.days['2026-12-12'][0].serviceId).toBe(angelo.services[0].id);

    expect(mergeBarberAvailabilities([])).toEqual({ totalSlots: 0, nextSlot: null, days: {} });
  });
});
