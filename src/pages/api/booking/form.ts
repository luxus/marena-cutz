import type { APIRoute } from 'astro';
import { handleCachedJsonEndpoint, jsonResponse } from '../../../lib/api-cache';
import { fetchVcitaBookingForm } from '../../../lib/booking';
import { normalizeLocale } from '../../../lib/i18n';

export const prerender = false;

const ID_PATTERN = /^[a-z0-9]{6,32}$/i;

export const GET: APIRoute = async ({ request, url, locals }) => {
  const rawServiceId = url.searchParams.get('serviceId');
  if (rawServiceId !== null && rawServiceId !== '' && !ID_PATTERN.test(rawServiceId)) {
    return jsonResponse({ error: 'invalid_booking_params' }, 400);
  }

  const serviceId = rawServiceId && rawServiceId.length > 0 ? rawServiceId : null;
  const locale = normalizeLocale(url.searchParams.get('locale'));

  const canonicalUrl = new URL(url.pathname, url.origin);
  if (serviceId) canonicalUrl.searchParams.set('serviceId', serviceId);
  canonicalUrl.searchParams.set('locale', locale);

  return handleCachedJsonEndpoint({
    request,
    cacheKeyUrl: canonicalUrl.toString(),
    locals,
    routeName: 'form',
    ttlSeconds: 300,
    staleSeconds: 600,
    fetcher: () => fetchVcitaBookingForm(serviceId, locale),
  });
};
