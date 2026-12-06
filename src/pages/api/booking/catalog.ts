import type { APIRoute } from 'astro';
import { handleCachedJsonEndpoint } from '../../../lib/api-cache';
import { fetchVcitaCatalog } from '../../../lib/booking';
import { normalizeLocale } from '../../../lib/i18n';

export const prerender = false;

export const GET: APIRoute = async ({ request, url, locals }) => {
  const locale = normalizeLocale(url.searchParams.get('locale'));
  const canonicalUrl = new URL(url.pathname, url.origin);
  canonicalUrl.searchParams.set('locale', locale);

  return handleCachedJsonEndpoint({
    request,
    cacheKeyUrl: canonicalUrl.toString(),
    locals,
    routeName: 'catalog',
    ttlSeconds: 300,
    staleSeconds: 600,
    fetcher: () => fetchVcitaCatalog(locale),
  });
};
