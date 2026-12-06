import type { APIRoute } from 'astro';
import { handleCachedJsonEndpoint } from '../../../lib/api-cache';
import { fetchVcitaSummary } from '../../../lib/booking';
import { normalizeLocale } from '../../../lib/i18n';

export const prerender = false;

export const GET: APIRoute = async ({ request, url }) => {
  const locale = normalizeLocale(url.searchParams.get('locale'));
  return handleCachedJsonEndpoint({
    request,
    routeName: 'summary',
    ttlSeconds: 60,
    staleSeconds: 300,
    fetcher: () => fetchVcitaSummary(locale),
  });
};
