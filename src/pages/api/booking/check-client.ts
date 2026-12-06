import type { APIRoute } from 'astro';
import { jsonResponse } from '../../../lib/api-cache';
import { checkVcitaRequireLogin } from '../../../lib/booking';
import { normalizeLocale } from '../../../lib/i18n';

export const prerender = false;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'invalid_json' }, 400);
  }

  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return jsonResponse({ error: 'invalid_email' }, 400);
  }

  const locale = normalizeLocale(typeof body.locale === 'string' ? body.locale : undefined);

  try {
    const result = await checkVcitaRequireLogin(email, locale);
    return jsonResponse(result, 200, 'no-store');
  } catch (error) {
    console.error(
      JSON.stringify({
        event: 'booking_proxy_error',
        route: 'check-client',
        message: error instanceof Error ? error.message : String(error),
      })
    );
    return jsonResponse({ error: 'booking_upstream_unavailable' }, 502);
  }
};
