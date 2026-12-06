import type { APIRoute } from 'astro';
import { jsonResponse } from '../../../lib/api-cache';
import { createVcitaBooking, type BookingApprovalMode } from '../../../lib/booking';
import { normalizeLocale } from '../../../lib/i18n';

export const prerender = false;

const ID_PATTERN = /^[a-z0-9]{6,32}$/i;
const CLIENT_ID_PATTERN = /^[a-z0-9_-]{4,64}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'invalid_json' }, 400);
  }

  const staffId = typeof body?.staffId === 'string' ? body.staffId.trim() : '';
  const serviceId = typeof body?.serviceId === 'string' ? body.serviceId.trim() : '';
  const startTime = typeof body?.startTime === 'string' ? body.startTime.trim() : '';

  if (
    !ID_PATTERN.test(staffId) ||
    !ID_PATTERN.test(serviceId) ||
    !startTime ||
    Number.isNaN(Date.parse(startTime))
  ) {
    return jsonResponse({ error: 'invalid_booking_params' }, 400);
  }

  let approvalMode: BookingApprovalMode | undefined;
  if (body.approvalMode !== undefined) {
    if (
      body.approvalMode !== 'immediate' &&
      body.approvalMode !== 'single_choice' &&
      body.approvalMode !== 'multiple_choice'
    ) {
      return jsonResponse({ error: 'invalid_booking_params' }, 400);
    }
    approvalMode = body.approvalMode;
  }

  let clientToken: string | undefined;
  if (body.clientToken !== undefined && body.clientToken !== null && body.clientToken !== '') {
    if (typeof body.clientToken !== 'string' || body.clientToken.length > 4096) {
      return jsonResponse({ error: 'invalid_auth_params' }, 400);
    }
    clientToken = body.clientToken.trim();
  }

  let clientId: string | undefined;
  if (body.clientId !== undefined && body.clientId !== null && body.clientId !== '') {
    if (typeof body.clientId !== 'string' || !CLIENT_ID_PATTERN.test(body.clientId.trim())) {
      return jsonResponse({ error: 'invalid_auth_params' }, 400);
    }
    clientId = body.clientId.trim();
  }

  const rawContact =
    body.contact && typeof body.contact === 'object'
      ? (body.contact as Record<string, unknown>)
      : null;
  if (!rawContact) {
    return jsonResponse({ error: 'invalid_contact_params' }, 400);
  }

  const email = typeof rawContact.email === 'string' ? rawContact.email.trim() : '';
  const firstName = typeof rawContact.firstName === 'string' ? rawContact.firstName.trim() : '';
  const lastName = typeof rawContact.lastName === 'string' ? rawContact.lastName.trim() : '';
  const phone = typeof rawContact.phone === 'string' ? rawContact.phone.trim() : '';
  const optIn = Boolean(rawContact.optIn);

  if (
    !email ||
    email.length > 254 ||
    !EMAIL_PATTERN.test(email) ||
    firstName.length < 1 ||
    firstName.length > 100 ||
    lastName.length < 1 ||
    lastName.length > 100 ||
    phone.length > 40
  ) {
    return jsonResponse({ error: 'invalid_contact_params' }, 400);
  }

  const locale = normalizeLocale(typeof body.locale === 'string' ? body.locale : undefined);

  try {
    const result = await createVcitaBooking({
      staffId,
      serviceId,
      startTime,
      locale,
      approvalMode,
      clientToken,
      clientId,
      contact: {
        email,
        firstName,
        lastName,
        phone,
        optIn,
      },
    });
    return jsonResponse(result, 200, 'no-store');
  } catch (error) {
    console.error(
      JSON.stringify({
        event: 'booking_proxy_error',
        route: 'book',
        message: error instanceof Error ? error.message : String(error),
      })
    );
    return jsonResponse({ error: 'booking_upstream_unavailable' }, 502);
  }
};
