import type { APIRoute } from 'astro';
import { jsonResponse } from '../../../lib/api-cache';
import {
  isValidVcitaLoginContact,
  normalizeVcitaLoginContact,
  sendVcitaOtpCode,
  verifyVcitaOtpCode,
} from '../../../lib/booking';
import { normalizeLocale } from '../../../lib/i18n';

export const prerender = false;

const CODE_PATTERN = /^\d{6}$/;

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'invalid_json' }, 400);
  }

  const action = body?.action;
  if (action !== 'send' && action !== 'verify') {
    return jsonResponse({ error: 'invalid_action' }, 400);
  }

  const rawContact = typeof body.contact === 'string' ? body.contact.trim() : '';
  const contact = normalizeVcitaLoginContact(rawContact);
  if (!isValidVcitaLoginContact(contact)) {
    return jsonResponse({ error: 'invalid_contact' }, 400);
  }

  const locale = normalizeLocale(typeof body.locale === 'string' ? body.locale : undefined);

  if (action === 'verify') {
    const code = typeof body.code === 'string' ? body.code.trim() : '';
    if (!CODE_PATTERN.test(code)) {
      return jsonResponse({ error: 'invalid_code' }, 400);
    }

    try {
      const result = await verifyVcitaOtpCode(contact, code, locale);
      return jsonResponse(result, 200, 'no-store');
    } catch (error) {
      console.error(
        JSON.stringify({
          event: 'booking_proxy_error',
          route: 'auth-verify',
          message: error instanceof Error ? error.message : String(error),
        })
      );
      return jsonResponse({ error: 'booking_upstream_unavailable' }, 502);
    }
  }

  try {
    const result = await sendVcitaOtpCode(contact, Boolean(body.byEmail), locale);
    return jsonResponse(result, 200, 'no-store');
  } catch (error) {
    console.error(
      JSON.stringify({
        event: 'booking_proxy_error',
        route: 'auth-send',
        message: error instanceof Error ? error.message : String(error),
      })
    );
    return jsonResponse({ error: 'booking_upstream_unavailable' }, 502);
  }
};
