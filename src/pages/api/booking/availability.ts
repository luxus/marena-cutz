import type { APIRoute } from 'astro';
import { handleCachedJsonEndpoint, jsonResponse } from '../../../lib/api-cache';
import { fetchVcitaAvailability, getZurichDateRange } from '../../../lib/booking';
import { normalizeLocale } from '../../../lib/i18n';

export const prerender = false;

const ID_PATTERN = /^[a-z0-9]{6,32}$/i;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_RANGE_DAYS = 62;

function isValidIsoCalendarDate(iso: string): boolean {
  if (!DATE_PATTERN.test(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return (
    parsed.getUTCFullYear() === y && parsed.getUTCMonth() === m - 1 && parsed.getUTCDate() === d
  );
}

export const GET: APIRoute = async ({ request, url, locals }) => {
  const serviceId = url.searchParams.get('serviceId') ?? '';
  const staffId = url.searchParams.get('staffId') ?? '';

  if (!ID_PATTERN.test(serviceId) || !ID_PATTERN.test(staffId)) {
    return jsonResponse({ error: 'invalid_booking_params' }, 400);
  }

  const defaultRange = getZurichDateRange();
  const rawStart = url.searchParams.get('startDate');
  const rawEnd = url.searchParams.get('endDate');

  if (
    (rawStart !== null && !isValidIsoCalendarDate(rawStart)) ||
    (rawEnd !== null && !isValidIsoCalendarDate(rawEnd))
  ) {
    return jsonResponse({ error: 'invalid_date_params' }, 400);
  }

  const startDate = rawStart ?? defaultRange.startDate;
  const endDate = rawEnd ?? defaultRange.endDate;
  const diffDays =
    (Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / 86_400_000;
  if (diffDays < 0 || diffDays > MAX_RANGE_DAYS) {
    return jsonResponse({ error: 'invalid_date_params' }, 400);
  }

  const locale = normalizeLocale(url.searchParams.get('locale'));
  const canonicalUrl = new URL(url.pathname, url.origin);
  canonicalUrl.searchParams.set('serviceId', serviceId);
  canonicalUrl.searchParams.set('staffId', staffId);
  canonicalUrl.searchParams.set('startDate', startDate);
  canonicalUrl.searchParams.set('endDate', endDate);
  canonicalUrl.searchParams.set('locale', locale);

  return handleCachedJsonEndpoint({
    request,
    cacheKeyUrl: canonicalUrl.toString(),
    locals,
    routeName: 'availability',
    ttlSeconds: 60,
    staleSeconds: 180,
    fetcher: () =>
      fetchVcitaAvailability({
        serviceId,
        staffId,
        startDate,
        endDate,
        locale,
      }),
  });
};
