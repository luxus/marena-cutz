import type { APIRoute } from 'astro';
import { handleCachedJsonEndpoint, jsonResponse } from '../../../lib/api-cache';
import { fetchVcitaAvailability, getZurichDateRange } from '../../../lib/booking';
import { normalizeLocale } from '../../../lib/i18n';

export const prerender = false;

const ID_PATTERN = /^[a-z0-9]{6,32}$/i;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const GET: APIRoute = async ({ request, url }) => {
  const serviceId = url.searchParams.get('serviceId') ?? '';
  const staffId = url.searchParams.get('staffId') ?? '';

  if (!ID_PATTERN.test(serviceId) || !ID_PATTERN.test(staffId)) {
    return jsonResponse({ error: 'invalid_booking_params' }, 400);
  }

  const defaultRange = getZurichDateRange();
  const startParam = url.searchParams.get('startDate');
  const endParam = url.searchParams.get('endDate');

  if (
    (startParam && !DATE_PATTERN.test(startParam)) ||
    (endParam && !DATE_PATTERN.test(endParam))
  ) {
    return jsonResponse({ error: 'invalid_date_params' }, 400);
  }

  const startDate = startParam ?? defaultRange.startDate;
  const endDate = endParam ?? defaultRange.endDate;
  const locale = normalizeLocale(url.searchParams.get('locale'));

  return handleCachedJsonEndpoint({
    request,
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
