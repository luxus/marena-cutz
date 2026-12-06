import { describe, expect, it, vi } from 'vitest';
import { GET as availabilityGet } from '../../pages/api/booking/availability';
import { jsonResponse } from '../api-cache';
import * as booking from '../booking';

function callAvailability(query: string) {
  const url = new URL(`https://marenacutz.ch/api/booking/availability${query}`);
  const request = new Request(url.toString(), { method: 'GET' });
  return availabilityGet({ request, url, locals: {} } as unknown as Parameters<
    typeof availabilityGet
  >[0]);
}

describe('api-cache & availability validation', () => {
  it('sets nosniff and Cache-Control headers on jsonResponse', () => {
    const res = jsonResponse({ ok: true }, 200);
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('rejects missing IDs, empty date strings, impossible calendar dates, and oversized windows', async () => {
    expect((await callAvailability('')).status).toBe(400);
    expect((await callAvailability('?serviceId=abc12345&staffId=def12345&startDate=')).status).toBe(
      400
    );
    expect(
      (await callAvailability('?serviceId=abc12345&staffId=def12345&startDate=2026-02-30')).status
    ).toBe(400);
    expect(
      (
        await callAvailability(
          '?serviceId=abc12345&staffId=def12345&startDate=2026-12-20&endDate=2026-12-10'
        )
      ).status
    ).toBe(400);
    expect(
      (
        await callAvailability(
          '?serviceId=abc12345&staffId=def12345&startDate=2026-01-01&endDate=2026-12-31'
        )
      ).status
    ).toBe(400);
  });

  it('forwards valid params with normalized locale', async () => {
    const spy = vi.spyOn(booking, 'fetchVcitaAvailability').mockResolvedValueOnce({
      serviceId: 'u7jk5evrqos611wh',
      staffId: 'tiewr2m7o653xe55',
      timeZone: 'Europe/Zurich',
      startDate: '2026-12-06',
      endDate: '2026-12-20',
      fetchedAt: '2026-12-06T12:00:00Z',
      totalSlots: 0,
      nextSlot: null,
      days: {},
    });

    const res = await callAvailability(
      '?serviceId=u7jk5evrqos611wh&staffId=tiewr2m7o653xe55&startDate=2026-12-06&endDate=2026-12-20&locale=EN-US&extra=ignored'
    );
    expect(res.status).toBe(200);
    expect(spy).toHaveBeenCalledWith({
      serviceId: 'u7jk5evrqos611wh',
      staffId: 'tiewr2m7o653xe55',
      startDate: '2026-12-06',
      endDate: '2026-12-20',
      locale: 'en',
    });
    spy.mockRestore();
  });
});
