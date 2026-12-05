import { describe, expect, it } from 'vitest';
import { getSwissOpeningStatus } from '../hours';

const HOURS = [
  { day: 'Montag', hours: 'Geschlossen' },
  { day: 'Dienstag', hours: '09:00–19:00' },
  { day: 'Mittwoch', hours: '09:00–19:00' },
  { day: 'Donnerstag', hours: '09:00–19:00' },
  { day: 'Freitag', hours: '09:00–19:00' },
  { day: 'Samstag', hours: '09:00–16:00' },
  { day: 'Sonntag', hours: 'Geschlossen' },
];

describe('getSwissOpeningStatus', () => {
  it('returns open during Tuesday studio hours (Europe/Zurich)', () => {
    // 2026-12-08 is Tuesday; 13:30 UTC+1 (winter CET) = 12:30 UTC
    const date = new Date('2026-12-08T12:30:00Z');
    const status = getSwissOpeningStatus(HOURS, date);

    expect(status.isOpen).toBe(true);
    expect(status.todayIndex).toBe(1);
    expect(status.todayDay).toBe('Dienstag');
    expect(status.label).toBe('Jetzt geöffnet');
    expect(status.sublabel).toBe('Heute bis 19:00');
  });

  it('returns closed before opening on Tuesday and shows today opening time', () => {
    // 08:15 CET = 07:15 UTC
    const date = new Date('2026-12-08T07:15:00Z');
    const status = getSwissOpeningStatus(HOURS, date);

    expect(status.isOpen).toBe(false);
    expect(status.todayDay).toBe('Dienstag');
    expect(status.label).toBe('Geschlossen');
    expect(status.sublabel).toBe('Heute ab 09:00');
  });

  it('returns closed on Monday and points to Tuesday 09:00', () => {
    // 2026-12-07 is Monday; 14:00 CET = 13:00 UTC
    const date = new Date('2026-12-07T13:00:00Z');
    const status = getSwissOpeningStatus(HOURS, date);

    expect(status.isOpen).toBe(false);
    expect(status.todayIndex).toBe(0);
    expect(status.todayDay).toBe('Montag');
    expect(status.sublabel).toBe('Di ab 09:00');
  });

  it('handles Saturday open before 16:00 and closed at 16:00', () => {
    // 2026-12-05 is Saturday; 15:45 CET = 14:45 UTC
    const openSat = getSwissOpeningStatus(HOURS, new Date('2026-12-05T14:45:00Z'));
    expect(openSat.isOpen).toBe(true);
    expect(openSat.todayIndex).toBe(5);
    expect(openSat.sublabel).toBe('Heute bis 16:00');

    // 16:00 CET = 15:00 UTC -> closed, next open is Di ab 09:00
    const closedSat = getSwissOpeningStatus(HOURS, new Date('2026-12-05T15:00:00Z'));
    expect(closedSat.isOpen).toBe(false);
    expect(closedSat.sublabel).toBe('Di ab 09:00');
  });

  it('handles Sunday closed and points to Tuesday 09:00', () => {
    // 2026-12-06 is Sunday; 12:00 CET = 11:00 UTC
    const status = getSwissOpeningStatus(HOURS, new Date('2026-12-06T11:00:00Z'));
    expect(status.isOpen).toBe(false);
    expect(status.todayIndex).toBe(6);
    expect(status.sublabel).toBe('Di ab 09:00');
  });
});
