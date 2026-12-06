import { describe, expect, it, vi } from 'vitest';
import { GET as availabilityGet } from '../../pages/api/booking/availability';
import { handleCachedJsonEndpoint, jsonResponse } from '../api-cache';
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

  it('uses cfContext.waitUntil for edge cache puts without touching throwing runtime getter', async () => {
    const matchSpy = vi.fn().mockResolvedValueOnce(undefined);
    const putSpy = vi.fn().mockResolvedValueOnce(undefined);
    const waitUntilSpy = vi.fn();
    const runtimeGetterSpy = vi.fn(() => {
      throw new Error('Astro.locals.runtime.ctx has been removed in Astro v6');
    });

    const originalCaches = (globalThis as Record<string, unknown>).caches;
    Object.defineProperty(globalThis, 'caches', {
      configurable: true,
      writable: true,
      value: { default: { match: matchSpy, put: putSpy } },
    });

    try {
      const locals: Record<string, unknown> = {
        cfContext: { waitUntil: waitUntilSpy },
      };
      Object.defineProperty(locals, 'runtime', {
        configurable: true,
        get: runtimeGetterSpy,
      });

      const res = await handleCachedJsonEndpoint({
        request: new Request('https://marenacutz.ch/api/booking/summary?locale=de'),
        cacheKeyUrl: 'https://marenacutz.ch/api/booking/summary?locale=de',
        locals,
        routeName: 'summary',
        ttlSeconds: 60,
        staleSeconds: 300,
        fetcher: async () => ({ totalSlots: 5 }),
      });

      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ totalSlots: 5 });
      expect(runtimeGetterSpy).not.toHaveBeenCalled();
      expect(matchSpy).toHaveBeenCalledTimes(1);
      expect(putSpy).toHaveBeenCalledTimes(1);
      expect(waitUntilSpy).toHaveBeenCalledTimes(1);
    } finally {
      if (originalCaches === undefined) {
        delete (globalThis as Record<string, unknown>).caches;
      } else {
        Object.defineProperty(globalThis, 'caches', {
          configurable: true,
          writable: true,
          value: originalCaches,
        });
      }
    }
  });
});
