import { DEFAULT_LOCALE, LOCALE_HTML_LANG, type SiteLocale } from './i18n';

export const VCITA_BUSINESS_ID = 'oezm3ma1ibdv58pj';
export const VCITA_BASE_API = 'https://api2.vcita.com';
export const VCITA_API_BASE = `${VCITA_BASE_API}/platform/v1`;
export const VCITA_CLIENT_PORTAL_API = `${VCITA_BASE_API}/client_api/v1/portals/${VCITA_BUSINESS_ID}`;
export const LOCALSEARCH_PORTAL_BASE = 'https://one.localsearch.ch/portal/oezm3ma1ibdv58pj';
export const SWISS_TIME_ZONE = 'Europe/Zurich';
export const BOOKING_WINDOW_DAYS = 21;
export const ANY_BARBER_ID = '__any__';

export type BookingApprovalMode = 'immediate' | 'single_choice' | 'multiple_choice';

export interface BookingStaff {
  id: string;
  displayName: string;
  slugHint: string;
  photoUrl: string | null;
  role: string;
}

export interface BookingService {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryPosition: number;
  name: string;
  duration: number;
  price: number;
  currency: string;
  hasDescription: boolean;
  approvalMode?: BookingApprovalMode;
  chargeType?: string;
}

export interface BookingSlot {
  startTime: string;
  time: string;
  staffId: string;
  durationMinutes: number;
  spotsOpen: number;
}

export interface NextSlotRef {
  date: string;
  startTime: string;
  time: string;
}

export interface BookingCatalogStaff extends BookingStaff {
  services: BookingService[];
}

export interface BookingCatalogResponse {
  businessId: string;
  fetchedAt: string;
  staff: BookingCatalogStaff[];
}

export interface BookingAvailabilityResponse {
  serviceId: string;
  staffId: string;
  timeZone: string;
  startDate: string;
  endDate: string;
  fetchedAt: string;
  totalSlots: number;
  nextSlot: NextSlotRef | null;
  days: Record<string, BookingSlot[]>;
}

export interface BookingSummaryBarber {
  staffId: string;
  displayName: string;
  slugHint: string;
  defaultServiceId: string;
  defaultServiceName: string;
  totalSlots: number;
  nextSlot: NextSlotRef | null;
}

export interface AnyBarberServiceMatch {
  staff: BookingCatalogStaff;
  service: BookingService;
}

export interface AnyBarberServiceOption {
  key: string;
  name: string;
  categoryName: string;
  categoryPosition: number;
  duration: number;
  minPrice: number;
  maxPrice: number;
  currency: string;
  matches: AnyBarberServiceMatch[];
}

export interface MergedBookingSlot extends BookingSlot {
  serviceId: string;
  staffDisplayName: string;
  staffSlugHint: string;
}

export interface MergedAvailabilityResponse {
  totalSlots: number;
  nextSlot: (NextSlotRef & { staffId: string; serviceId: string; staffDisplayName: string }) | null;
  days: Record<string, MergedBookingSlot[]>;
}

export interface BookingSummaryResponse {
  fetchedAt: string;
  windowDays: number;
  totalSlots: number;
  nextSlot:
    | (NextSlotRef & {
        staffId: string;
        staffName: string;
        serviceId: string;
        serviceName: string;
      })
    | null;
  barbers: BookingSummaryBarber[];
}

interface RawVcitaStaff {
  id: string;
  display_name?: string | null;
  photo_url?: string | null;
  role?: string | null;
  active?: boolean;
}

interface RawVcitaCategory {
  id: string;
  name?: string | null;
  position?: number | null;
}

interface RawVcitaService {
  id: string;
  name?: string | null;
  price?: number | null;
  currency?: string | null;
  duration?: number | null;
  description?: string | null;
  display?: boolean;
  business_enabled?: boolean;
  providers_staff?: string[] | null;
  approval_mode?: string | null;
  charge_type?: string | null;
}

export interface BookingFormField {
  id: string;
  type: string;
  label: string;
  required: boolean;
  defaultValue: string | boolean;
}

export interface BookingFormSchema {
  supported: boolean;
  unsupportedRequiredLabels: string[];
  fields: {
    email?: BookingFormField;
    firstname?: BookingFormField;
    lastname?: BookingFormField;
    phone?: BookingFormField;
    optIn?: BookingFormField;
  };
  policyText: string;
}

export interface BookingVerifiedClient {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export type BookingAuthSendResult =
  | {
      ok: true;
      sent: 'sms' | 'email';
      maskedTarget: string;
      email?: string;
    }
  | {
      ok: false;
      errorCode: 'MULTIPLE_CLIENTS' | 'NOT_FOUND' | 'UPSTREAM_ERROR';
    };

export type BookingAuthVerifyResult =
  | {
      ok: true;
      token: string;
      client: BookingVerifiedClient | null;
    }
  | {
      ok: false;
      errorCode: 'INVALID_CODE' | 'EXPIRED_CODE' | 'UPSTREAM_ERROR';
    };

export interface BookingContactInput {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  optIn?: boolean;
}

export interface BookingCreatePayload {
  staffId: string;
  serviceId: string;
  startTime: string;
  locale?: SiteLocale;
  approvalMode?: BookingApprovalMode;
  clientToken?: string;
  clientId?: string;
  contact: BookingContactInput;
}

export type BookingCreateResult =
  | {
      ok: true;
      bookingId: string;
      state: string;
      startTime: string;
      email: string;
    }
  | {
      ok: false;
      errorCode:
        | 'TIMESLOT_UNAVAILABLE'
        | 'ALREADY_REGISTERED'
        | 'FORM_VALIDATION_ERROR'
        | 'BOOKING_LIMIT_EXCEEDED'
        | 'AUTH_REQUIRED'
        | 'UNSUPPORTED_FORM'
        | 'UPSTREAM_ERROR';
      fieldErrors?: Record<string, string>;
    };

export interface RawVcitaSlot {
  staff_id?: string | null;
  spots_open?: number | null;
  start_time?: string | null;
  duration_minutes?: number | null;
}

export function matchStaffSlugHint(displayName: string): string {
  const firstWord = displayName.trim().split(/[\s(]+/)[0] ?? '';
  return firstWord
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function pickDefaultService(
  services: readonly BookingService[]
): BookingService | undefined {
  return services.find((svc) => svc.name.trim().toLowerCase() === 'haarschnitt') ?? services[0];
}

export function formatSelectDateParam(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return '';
  const [, year, month, day] = match;
  return `${month}${day}${year}`;
}

export function buildLocalsearchDeepLink(opts: {
  staffId?: string | null;
  serviceId?: string | null;
  date?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  isWidget?: boolean;
  fallbackUrl?: string;
}): string {
  const baseDefault = `${LOCALSEARCH_PORTAL_BASE}#/schedule?o=ZGlyZWN0&isWidget=false`;
  if (!opts.staffId && !opts.serviceId) {
    return opts.fallbackUrl || baseDefault;
  }

  const params = new URLSearchParams({
    o: 'ZGlyZWN0',
    isWidget: opts.isWidget ? 'true' : 'false',
  });
  if (opts.staffId) params.set('staff_id', opts.staffId);
  if (opts.serviceId) params.set('service_id', opts.serviceId);
  if (opts.date) {
    const formatted = formatSelectDateParam(opts.date);
    if (formatted) params.set('select_date', formatted);
  }
  const firstName = opts.firstName?.trim();
  const lastName = opts.lastName?.trim();
  const email = opts.email?.trim();
  const phone = opts.phone?.trim();
  if (firstName) params.set('first_name', firstName);
  if (lastName) params.set('last_name', lastName);
  if (email) params.set('email', email);
  if (phone) params.set('phone', phone);
  return `${LOCALSEARCH_PORTAL_BASE}#/schedule?${params.toString()}`;
}

export function getZurichDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SWISS_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return utc.toISOString().slice(0, 10);
}

export function getZurichDateRange(
  now: Date = new Date(),
  daysAhead: number = BOOKING_WINDOW_DAYS
): { startDate: string; endDate: string } {
  const startDate = getZurichDateString(now);
  return {
    startDate,
    endDate: addDaysToIsoDate(startDate, daysAhead),
  };
}

export function extractTimeFromIso(startTime: string): string {
  const match = /T(\d{2}:\d{2})/.exec(startTime);
  if (match) return match[1];

  const parsed = new Date(startTime);
  if (Number.isNaN(parsed.getTime())) return '';
  return new Intl.DateTimeFormat('de-CH', {
    timeZone: SWISS_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(parsed);
}

export function normalizeAvailabilities(
  raw: Record<string, RawVcitaSlot[]>,
  fallbackStaffId: string
): { days: Record<string, BookingSlot[]>; totalSlots: number; nextSlot: NextSlotRef | null } {
  const days: Record<string, BookingSlot[]> = {};
  let totalSlots = 0;
  let nextSlot: NextSlotRef | null = null;

  const sortedDates = Object.keys(raw).sort();
  for (const dateKey of sortedDates) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
    const rawSlots = Array.isArray(raw[dateKey]) ? raw[dateKey] : [];
    const normalized: BookingSlot[] = [];

    for (const slot of rawSlots) {
      if ((slot.spots_open ?? 1) <= 0 || !slot.start_time) continue;
      const time = extractTimeFromIso(slot.start_time);
      if (!time) continue;
      normalized.push({
        startTime: slot.start_time,
        time,
        staffId: slot.staff_id || fallbackStaffId,
        durationMinutes: Number(slot.duration_minutes ?? 30),
        spotsOpen: Number(slot.spots_open ?? 1),
      });
    }

    if (normalized.length === 0) continue;
    normalized.sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));
    days[dateKey] = normalized;
    totalSlots += normalized.length;

    if (!nextSlot) {
      nextSlot = {
        date: dateKey,
        startTime: normalized[0].startTime,
        time: normalized[0].time,
      };
    }
  }

  return { days, totalSlots, nextSlot };
}

const RELATIVE_DAY_LABELS: Record<SiteLocale, { today: string; tomorrow: string }> = {
  de: { today: 'Heute', tomorrow: 'Morgen' },
  en: { today: 'Today', tomorrow: 'Tomorrow' },
  fr: { today: "Aujourd'hui", tomorrow: 'Demain' },
  it: { today: 'Oggi', tomorrow: 'Domani' },
};

function isoDateToMiddayUtc(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0));
}

export function formatNextSlotLabel(
  dateIso: string,
  time: string,
  locale: SiteLocale = DEFAULT_LOCALE,
  now: Date = new Date()
): string {
  const todayIso = getZurichDateString(now);
  const tomorrowIso = addDaysToIsoDate(todayIso, 1);
  const rel = RELATIVE_DAY_LABELS[locale] ?? RELATIVE_DAY_LABELS.de;

  if (dateIso === todayIso) {
    return time ? `${rel.today} · ${time}` : rel.today;
  }
  if (dateIso === tomorrowIso) {
    return time ? `${rel.tomorrow} · ${time}` : rel.tomorrow;
  }

  const midday = isoDateToMiddayUtc(dateIso);
  if (!midday) return time ? `${dateIso} · ${time}` : dateIso;

  const intlLocale = LOCALE_HTML_LANG[locale] ?? 'de-CH';
  const datePart = new Intl.DateTimeFormat(intlLocale, {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
    .format(midday)
    .replace(/\.(?=\s|$)/g, '')
    .trim();

  return time ? `${datePart} · ${time}` : datePart;
}

export function formatSelectedDateHeading(
  dateIso: string,
  locale: SiteLocale = DEFAULT_LOCALE
): string {
  const midday = isoDateToMiddayUtc(dateIso);
  if (!midday) return dateIso;
  const intlLocale = LOCALE_HTML_LANG[locale] ?? 'de-CH';
  return new Intl.DateTimeFormat(intlLocale, {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(midday);
}

const INQUIRY_MAILTO_COPY: Record<
  SiteLocale,
  {
    subjectPrefix: string;
    greeting: string;
    intro: string;
    serviceLabel: string;
    barberLabel: string;
    preferredLabel: string;
    phoneLabel: string;
    closing: string;
  }
> = {
  de: {
    subjectPrefix: 'Terminanfrage',
    greeting: 'Hallo Marena Cutz Team,',
    intro: 'ich möchte gerne eine unverbindliche Terminanfrage stellen:',
    serviceLabel: 'Service',
    barberLabel: 'Barber',
    preferredLabel: 'Wunschtage / Uhrzeiten',
    phoneLabel: 'Telefonnummer (optional)',
    closing: 'Vielen Dank und liebe Grüsse',
  },
  en: {
    subjectPrefix: 'Appointment Inquiry',
    greeting: 'Hello Marena Cutz team,',
    intro: 'I would like to request an appointment:',
    serviceLabel: 'Service',
    barberLabel: 'Barber',
    preferredLabel: 'Preferred days / times',
    phoneLabel: 'Phone number (optional)',
    closing: 'Thank you and best regards',
  },
  fr: {
    subjectPrefix: 'Demande de rendez-vous',
    greeting: 'Bonjour l’équipe Marena Cutz,',
    intro: 'Je souhaite faire une demande de rendez-vous :',
    serviceLabel: 'Prestation',
    barberLabel: 'Barber',
    preferredLabel: 'Jours / horaires souhaités',
    phoneLabel: 'Téléphone (optionnel)',
    closing: 'Merci d’avance et meilleures salutations',
  },
  it: {
    subjectPrefix: 'Richiesta appuntamento',
    greeting: 'Ciao team Marena Cutz,',
    intro: 'Vorrei inviare una richiesta di appuntamento:',
    serviceLabel: 'Servizio',
    barberLabel: 'Barber',
    preferredLabel: 'Giorni / orari preferiti',
    phoneLabel: 'Telefono (opzionale)',
    closing: 'Grazie e cordiali saluti',
  },
};

export function buildInquiryMailto(opts: {
  email: string;
  barberName?: string | null;
  serviceName?: string | null;
  locale?: SiteLocale;
}): string {
  const loc = opts.locale ?? DEFAULT_LOCALE;
  const copy = INQUIRY_MAILTO_COPY[loc] ?? INQUIRY_MAILTO_COPY.de;
  const rawRecipient = opts.email.trim().replace(/[\r\n?&]/g, '');
  const recipient = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawRecipient)
    ? rawRecipient
    : 'marenacutz@gmail.com';
  const subjectParts = [copy.subjectPrefix];
  if (opts.serviceName) subjectParts.push(opts.serviceName);
  if (opts.barberName) subjectParts.push(opts.barberName);
  const subject = subjectParts.join(' — ');

  const lines = [
    copy.greeting,
    '',
    copy.intro,
    `- ${copy.serviceLabel}: ${opts.serviceName || '-'}`,
    `- ${copy.barberLabel}: ${opts.barberName || '-'}`,
    `- ${copy.preferredLabel}: `,
    `- ${copy.phoneLabel}: `,
    '',
    copy.closing,
  ];

  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    lines.join('\r\n')
  )}`;
}

async function vcitaFetchJson<T>(path: string, params: Record<string, string>): Promise<T> {
  const query = new URLSearchParams(params);
  const url = `${VCITA_API_BASE}/${path}?${query.toString()}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`vCita ${path} returned HTTP ${res.status}`);
  }
  const payload = (await res.json()) as { status?: string; data?: T };
  if (payload.status !== 'OK' || !payload.data) {
    throw new Error(`vCita ${path} returned unexpected payload status`);
  }
  return payload.data;
}

export async function fetchVcitaCatalog(
  locale: string = DEFAULT_LOCALE
): Promise<BookingCatalogResponse> {
  const { staff: rawStaff = [] } = await vcitaFetchJson<{ staff?: RawVcitaStaff[] }>(
    'scheduling/staff',
    {
      only_active_services: 'true',
      business_id: VCITA_BUSINESS_ID,
      status: 'active',
      locale,
    }
  );

  const activeStaff = rawStaff.filter((member) => member.active !== false && member.id);

  const staffCatalog = await Promise.all(
    activeStaff.map(async (member): Promise<BookingCatalogStaff> => {
      const { categories = [] } = await vcitaFetchJson<{ categories?: RawVcitaCategory[] }>(
        'categories',
        {
          business_id: VCITA_BUSINESS_ID,
          only_visible_services: 'true',
          has_future_instance: 'true',
          include_hidden: 'false',
          staff_id: member.id,
          locale,
        }
      );

      const servicesByCategory = await Promise.all(
        categories.map(async (cat) => {
          const { services = [] } = await vcitaFetchJson<{ services?: RawVcitaService[] }>(
            `categories/${encodeURIComponent(cat.id)}/services`,
            {
              business_id: VCITA_BUSINESS_ID,
              page: '0',
              per_page: '20',
              has_future_instance: 'true',
              active_staff_only: 'true',
              include_hidden: 'false',
              'staff_array[]': member.id,
              locale,
            }
          );

          return services
            .filter(
              (svc) =>
                svc.id &&
                svc.display !== false &&
                svc.business_enabled !== false &&
                (!svc.providers_staff || svc.providers_staff.includes(member.id))
            )
            .map((svc): BookingService => {
              const rawMode = svc.approval_mode;
              const approvalMode: BookingApprovalMode =
                rawMode === 'single_choice' || rawMode === 'multiple_choice'
                  ? rawMode
                  : 'immediate';
              return {
                id: svc.id,
                categoryId: cat.id,
                categoryName: (cat.name ?? '').trim(),
                categoryPosition: Number(cat.position ?? 0),
                name: (svc.name ?? '').trim(),
                duration: Number(svc.duration ?? 30),
                price: Number(svc.price ?? 0),
                currency: svc.currency || 'CHF',
                hasDescription: Boolean(svc.description && svc.description.trim().length > 0),
                approvalMode,
                chargeType: svc.charge_type ?? undefined,
              };
            });
        })
      );

      const deduped = new Map<string, BookingService>();
      for (const group of servicesByCategory) {
        for (const svc of group) {
          if (!deduped.has(svc.id)) {
            deduped.set(svc.id, svc);
          }
        }
      }

      const sortedServices = Array.from(deduped.values()).sort(
        (a, b) => a.categoryPosition - b.categoryPosition || a.name.localeCompare(b.name, 'de')
      );

      const displayName = (member.display_name ?? '').trim() || member.id;
      return {
        id: member.id,
        displayName,
        slugHint: matchStaffSlugHint(displayName),
        photoUrl: member.photo_url ?? null,
        role: member.role ?? 'user',
        services: sortedServices,
      };
    })
  );

  return {
    businessId: VCITA_BUSINESS_ID,
    fetchedAt: new Date().toISOString(),
    staff: staffCatalog,
  };
}

export async function fetchVcitaAvailability(opts: {
  serviceId: string;
  staffId: string;
  startDate: string;
  endDate: string;
  locale?: string;
}): Promise<BookingAvailabilityResponse> {
  const data = await vcitaFetchJson<{
    availabilities?: Record<string, RawVcitaSlot[]>;
    time_zone?: string;
  }>(`services/${encodeURIComponent(opts.serviceId)}/availability`, {
    start_date: opts.startDate,
    end_date: opts.endDate,
    time_zone: SWISS_TIME_ZONE,
    include_dst: 'true',
    staff_ids_array: opts.staffId,
    business_uid: VCITA_BUSINESS_ID,
    locale: opts.locale ?? DEFAULT_LOCALE,
  });

  const normalized = normalizeAvailabilities(data.availabilities ?? {}, opts.staffId);
  return {
    serviceId: opts.serviceId,
    staffId: opts.staffId,
    timeZone: data.time_zone || SWISS_TIME_ZONE,
    startDate: opts.startDate,
    endDate: opts.endDate,
    fetchedAt: new Date().toISOString(),
    totalSlots: normalized.totalSlots,
    nextSlot: normalized.nextSlot,
    days: normalized.days,
  };
}

export async function fetchVcitaSummary(
  locale: string = DEFAULT_LOCALE
): Promise<BookingSummaryResponse> {
  const catalog = await fetchVcitaCatalog(locale);
  const { startDate, endDate } = getZurichDateRange(new Date(), BOOKING_WINDOW_DAYS);

  const settled = await Promise.allSettled(
    catalog.staff.map(async (member) => {
      const defaultSvc = pickDefaultService(member.services);
      if (!defaultSvc) {
        return {
          staffId: member.id,
          displayName: member.displayName,
          slugHint: member.slugHint,
          defaultServiceId: '',
          defaultServiceName: '',
          totalSlots: 0,
          nextSlot: null,
        } satisfies BookingSummaryBarber;
      }

      const avail = await fetchVcitaAvailability({
        serviceId: defaultSvc.id,
        staffId: member.id,
        startDate,
        endDate,
        locale,
      });

      return {
        staffId: member.id,
        displayName: member.displayName,
        slugHint: member.slugHint,
        defaultServiceId: defaultSvc.id,
        defaultServiceName: defaultSvc.name,
        totalSlots: avail.totalSlots,
        nextSlot: avail.nextSlot,
      } satisfies BookingSummaryBarber;
    })
  );

  const barbers: BookingSummaryBarber[] = [];
  let totalSlots = 0;
  let earliest: BookingSummaryResponse['nextSlot'] = null;
  let earliestMs = Infinity;

  for (const result of settled) {
    if (result.status !== 'fulfilled') continue;
    const entry = result.value;
    barbers.push(entry);
    totalSlots += entry.totalSlots;

    if (entry.nextSlot) {
      const candidateMs = Date.parse(entry.nextSlot.startTime);
      if (!earliest || candidateMs < earliestMs) {
        earliestMs = candidateMs;
        earliest = {
          ...entry.nextSlot,
          staffId: entry.staffId,
          staffName: entry.displayName,
          serviceId: entry.defaultServiceId,
          serviceName: entry.defaultServiceName,
        };
      }
    }
  }

  if (catalog.staff.length > 0 && barbers.length === 0) {
    throw new Error('All staff availability requests failed');
  }

  return {
    fetchedAt: new Date().toISOString(),
    windowDays: BOOKING_WINDOW_DAYS,
    totalSlots,
    nextSlot: earliest,
    barbers,
  };
}

const VCITA_TIMEOUT_MS = 10_000;

interface RawVcitaFormField {
  id?: string | null;
  type?: string | null;
  label?: string | null;
  required?: boolean;
  default_value?: string | boolean | null;
}

interface RawVcitaFormSection {
  type?: string | null;
  fields?: RawVcitaFormField[][] | null;
}

interface RawVcitaFormData {
  sections?: RawVcitaFormSection[] | null;
}

export function parseVcitaBookingForm(rawData: unknown): BookingFormSchema {
  const data = (rawData && typeof rawData === 'object' ? rawData : {}) as RawVcitaFormData;
  const sections = Array.isArray(data.sections) ? data.sections : [];

  const fields: BookingFormSchema['fields'] = {};
  const unsupportedRequiredLabels: string[] = [];
  let policyText = '';

  for (const section of sections) {
    if (!section || typeof section !== 'object') continue;
    const rows = Array.isArray(section.fields) ? section.fields : [];

    if (section.type === 'policies') {
      for (const row of rows) {
        if (!Array.isArray(row)) continue;
        for (const field of row) {
          if (!field || typeof field !== 'object') continue;
          if (
            !policyText &&
            (field.id === 'meetings_policy' || field.type === 'policy') &&
            typeof field.default_value === 'string'
          ) {
            policyText = field.default_value.trim();
          }
        }
      }
      continue;
    }

    if (section.type !== 'fields') continue;

    for (const row of rows) {
      if (!Array.isArray(row)) continue;
      for (const rawField of row) {
        if (!rawField || typeof rawField !== 'object') continue;
        const id = typeof rawField.id === 'string' ? rawField.id.trim() : '';
        const type = typeof rawField.type === 'string' ? rawField.type.trim() : '';
        const label = typeof rawField.label === 'string' ? rawField.label.trim() : type || id;
        const required = Boolean(rawField.required);
        const defaultValue =
          typeof rawField.default_value === 'boolean' || typeof rawField.default_value === 'string'
            ? rawField.default_value
            : '';

        if (!id) continue;
        const mapped: BookingFormField = { id, type, label, required, defaultValue };

        if (type === 'email') {
          fields.email = mapped;
        } else if (type === 'firstname' || type === 'first_name') {
          fields.firstname = mapped;
        } else if (type === 'lastname' || type === 'last_name') {
          fields.lastname = mapped;
        } else if (type === 'phone' || type.includes('phone')) {
          fields.phone = mapped;
        } else if (type === 'opt-in') {
          fields.optIn = mapped;
        } else if (required) {
          unsupportedRequiredLabels.push(label);
        }
      }
    }
  }

  return {
    supported: unsupportedRequiredLabels.length === 0 && Boolean(fields.email),
    unsupportedRequiredLabels,
    fields,
    policyText,
  };
}

export function buildVcitaBookingFormData(
  schema: BookingFormSchema,
  contact: BookingContactInput
): { fields: Record<string, string | boolean> } {
  const fields: Record<string, string | boolean> = {};

  if (schema.fields.email) {
    fields[schema.fields.email.id] = contact.email.trim();
  }
  if (schema.fields.firstname) {
    fields[schema.fields.firstname.id] = contact.firstName.trim();
  }
  if (schema.fields.lastname) {
    fields[schema.fields.lastname.id] = contact.lastName.trim();
  }
  if (schema.fields.phone) {
    const phone = contact.phone?.trim() ?? '';
    if (phone || schema.fields.phone.required) {
      fields[schema.fields.phone.id] = phone;
    }
  }
  if (schema.fields.optIn) {
    fields[schema.fields.optIn.id] = Boolean(contact.optIn);
  }

  return { fields };
}

export function buildVcitaBookingRequestBody(opts: {
  staffId: string;
  serviceId: string;
  startTime: string;
  approvalMode?: BookingApprovalMode;
  formData: { fields: Record<string, string | boolean> };
  clientId?: string | null;
  isAuthenticated?: boolean;
  locale?: SiteLocale;
}): Record<string, unknown> {
  const isoTime = new Date(opts.startTime).toISOString();
  const body: Record<string, unknown> = {
    business_id: VCITA_BUSINESS_ID,
    staff_id: opts.staffId,
    service_id: opts.serviceId,
    time_zone: SWISS_TIME_ZONE,
    booking_type: 'appointment',
    form_data: opts.formData,
  };

  if (opts.approvalMode === 'single_choice' || opts.approvalMode === 'multiple_choice') {
    body.optional_times = [isoTime];
  } else {
    body.start_time = isoTime;
  }

  if (opts.clientId) {
    body.client_id = opts.clientId;
  }

  if (!opts.isAuthenticated) {
    body.preferred_language = opts.locale ?? DEFAULT_LOCALE;
  }

  return body;
}

function buildVcitaPortalQuery(
  locale: SiteLocale = DEFAULT_LOCALE,
  extra: Record<string, string | undefined> = {}
): string {
  const params = new URLSearchParams({
    business_uid: VCITA_BUSINESS_ID,
    portal_id: VCITA_BUSINESS_ID,
    locale,
  });
  for (const [key, value] of Object.entries(extra)) {
    if (value !== undefined && value !== '') {
      params.set(key, value);
    }
  }
  return params.toString();
}

export async function fetchVcitaBookingForm(
  serviceId?: string | null,
  locale: SiteLocale = DEFAULT_LOCALE
): Promise<BookingFormSchema> {
  const params: Record<string, string> = {
    business_id: VCITA_BUSINESS_ID,
    portal_id: VCITA_BUSINESS_ID,
    locale,
  };
  if (serviceId) {
    params.service_id = serviceId;
  }

  const rawData = await vcitaFetchJson<unknown>('scheduling/scheduling_forms/get_form', params);
  return parseVcitaBookingForm(rawData);
}

export async function checkVcitaRequireLogin(
  email: string,
  locale: SiteLocale = DEFAULT_LOCALE
): Promise<{ requireLogin: boolean }> {
  const query = buildVcitaPortalQuery(locale, {
    contact_email: email.trim(),
  });
  const url = `${VCITA_BASE_API}/client/clients/v1/contacts/require_login?${query}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(VCITA_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`vCita require_login returned HTTP ${res.status}`);
  }
  const payload = (await res.json()) as {
    success?: boolean;
    data?: { require_login?: boolean };
  };
  if (!payload.success || typeof payload.data?.require_login !== 'boolean') {
    throw new Error('vCita require_login returned unexpected payload');
  }
  return { requireLogin: payload.data.require_login };
}

export function normalizeVcitaLoginContact(input: string): string {
  const trimmed = input.trim();
  if (!trimmed || trimmed.includes('@')) {
    return trimmed;
  }

  let cleaned = trimmed.replace(/[\s().\-/]+/g, '');
  if (/^00\d+/.test(cleaned)) {
    cleaned = `+${cleaned.slice(2)}`;
  }

  const plus41Zero = /^\+410([1-9]\d{8})$/.exec(cleaned);
  if (plus41Zero) {
    return `+41${plus41Zero[1]}`;
  }

  const localTen = /^0([1-9]\d{8})$/.exec(cleaned);
  if (localTen) {
    return `+41${localTen[1]}`;
  }

  const localNine = /^([1-9]\d{8})$/.exec(cleaned);
  if (localNine) {
    return `+41${localNine[1]}`;
  }

  const bareCountry = /^41([1-9]\d{8})$/.exec(cleaned);
  if (bareCountry) {
    return `+41${bareCountry[1]}`;
  }

  return cleaned;
}

export function isValidVcitaLoginContact(input: string): boolean {
  const normalized = normalizeVcitaLoginContact(input);
  if (!normalized || normalized.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || /^\+?\d{7,15}$/.test(normalized);
}

export async function sendVcitaOtpCode(
  contact: string,
  byEmail: boolean,
  locale: SiteLocale = DEFAULT_LOCALE
): Promise<BookingAuthSendResult> {
  const normalized = normalizeVcitaLoginContact(contact);
  const query = buildVcitaPortalQuery(locale);
  const url = `${VCITA_CLIENT_PORTAL_API}/authentications/send_code?${query}`;
  const body: { email: string; by_email?: boolean } = { email: normalized };
  if (byEmail) {
    body.by_email = true;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(VCITA_TIMEOUT_MS),
  });

  if (res.status >= 500) {
    throw new Error(`vCita send_code returned HTTP ${res.status}`);
  }

  const payload = (await res.json()) as {
    status?: string;
    message?: string;
    data?: { sent?: string; number?: string; email?: string };
  };

  if (payload.status === 'OK') {
    const sent: 'sms' | 'email' = payload.data?.sent === 'sms' ? 'sms' : 'email';
    const maskedTarget =
      sent === 'sms' ? payload.data?.number || normalized : payload.data?.email || normalized;
    return {
      ok: true,
      sent,
      maskedTarget,
      email: payload.data?.email ?? undefined,
    };
  }

  const msg = (payload.message ?? '').toLowerCase();
  if (msg.includes('multiple clients')) {
    return { ok: false, errorCode: 'MULTIPLE_CLIENTS' };
  }
  if (res.status === 404 || msg.includes('not found')) {
    return { ok: false, errorCode: 'NOT_FOUND' };
  }
  return { ok: false, errorCode: 'UPSTREAM_ERROR' };
}

export async function verifyVcitaOtpCode(
  contact: string,
  code: string,
  locale: SiteLocale = DEFAULT_LOCALE
): Promise<BookingAuthVerifyResult> {
  const normalizedContact = normalizeVcitaLoginContact(contact);
  const query = buildVcitaPortalQuery(locale);
  const url = `${VCITA_CLIENT_PORTAL_API}/authentications/verify_code?${query}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: normalizedContact, code: code.trim() }),
    signal: AbortSignal.timeout(VCITA_TIMEOUT_MS),
  });

  if (res.status >= 500) {
    throw new Error(`vCita verify_code returned HTTP ${res.status}`);
  }

  const payload = (await res.json()) as {
    status?: string;
    token?: string;
    error?: string;
    data?: { token?: string };
  };

  const token = payload.token || payload.data?.token;
  if (payload.status !== 'OK' || !token) {
    if (payload.error === 'Expired') {
      return { ok: false, errorCode: 'EXPIRED_CODE' };
    }
    return { ok: false, errorCode: 'INVALID_CODE' };
  }

  let client: BookingVerifiedClient | null = null;
  try {
    const clientUrl = `${VCITA_CLIENT_PORTAL_API}/client?${buildVcitaPortalQuery(locale)}`;
    const clientRes = await fetch(clientUrl, {
      headers: {
        Accept: 'application/json',
        // vCita client_api expects the raw JWT token without a "Bearer " prefix.
        Authorization: token,
      },
      signal: AbortSignal.timeout(VCITA_TIMEOUT_MS),
    });
    if (clientRes.ok) {
      const clientPayload = (await clientRes.json()) as {
        status?: string;
        data?: {
          client?: {
            id?: string | null;
            email?: string | null;
            first_name?: string | null;
            last_name?: string | null;
            phone?: string | null;
          };
        };
      };
      const rawClient = clientPayload.data?.client;
      if (clientPayload.status === 'OK' && rawClient?.id) {
        client = {
          id: rawClient.id,
          email: (
            rawClient.email ?? (normalizedContact.includes('@') ? normalizedContact : '')
          ).trim(),
          firstName: (rawClient.first_name ?? '').trim(),
          lastName: (rawClient.last_name ?? '').trim(),
          phone: (rawClient.phone ?? '').trim(),
        };
      }
    }
  } catch {
    // Profile lookup is best-effort; verified token still enables booking.
  }

  return { ok: true, token, client };
}

function mapBookingErrorCode(
  rawCode: unknown
): Extract<BookingCreateResult, { ok: false }>['errorCode'] {
  switch (rawCode) {
    case 'TIMESLOT_UNAVAILABLE':
      return 'TIMESLOT_UNAVAILABLE';
    case 'ALREADY_REGISTERED':
      return 'ALREADY_REGISTERED';
    case 'FORM_VALIDATION_ERROR':
      return 'FORM_VALIDATION_ERROR';
    case 'BOOKING_LIMIT_EXCEEDED':
      return 'BOOKING_LIMIT_EXCEEDED';
    default:
      return 'UPSTREAM_ERROR';
  }
}

export async function createVcitaBooking(
  payload: BookingCreatePayload
): Promise<BookingCreateResult> {
  const locale = payload.locale ?? DEFAULT_LOCALE;
  const schema = await fetchVcitaBookingForm(payload.serviceId, locale);
  if (!schema.supported) {
    return { ok: false, errorCode: 'UNSUPPORTED_FORM' };
  }

  const formData = buildVcitaBookingFormData(schema, payload.contact);
  const clientToken = payload.clientToken?.trim() || undefined;
  const requestBody = buildVcitaBookingRequestBody({
    staffId: payload.staffId,
    serviceId: payload.serviceId,
    startTime: payload.startTime,
    approvalMode: payload.approvalMode,
    formData,
    clientId: payload.clientId,
    isAuthenticated: Boolean(clientToken),
    locale,
  });

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (clientToken) {
    // vCita platform/v1 scheduling endpoints expect "Bearer <token>".
    headers.Authorization = `Bearer ${clientToken}`;
  }

  const query = buildVcitaPortalQuery(locale);
  const url = `${VCITA_API_BASE}/scheduling/bookings?${query}`;
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(requestBody),
    signal: AbortSignal.timeout(VCITA_TIMEOUT_MS),
  });

  if (res.status === 401) {
    return { ok: false, errorCode: 'AUTH_REQUIRED' };
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await res.json()) as Record<string, unknown>;
  } catch {
    return { ok: false, errorCode: 'UPSTREAM_ERROR' };
  }

  if (!res.ok) {
    const errorCode = mapBookingErrorCode(body.error_code);
    const rawErrors = body.error_data ?? body.error;
    let fieldErrors: Record<string, string> | undefined;
    if (rawErrors && typeof rawErrors === 'object' && !Array.isArray(rawErrors)) {
      fieldErrors = {};
      for (const [k, v] of Object.entries(rawErrors as Record<string, unknown>)) {
        if (typeof v === 'string') {
          fieldErrors[k] = v;
        } else if (Array.isArray(v) && typeof v[0] === 'string') {
          fieldErrors[k] = v[0];
        }
      }
    }
    return { ok: false, errorCode, ...(fieldErrors ? { fieldErrors } : {}) };
  }

  const dataObj = (body.data && typeof body.data === 'object' ? body.data : body) as Record<
    string,
    unknown
  >;
  const booking = (
    dataObj.booking && typeof dataObj.booking === 'object' ? dataObj.booking : null
  ) as { id?: string; uid?: string; state?: string; start_time?: string } | null;

  if (!booking) {
    return { ok: false, errorCode: 'UPSTREAM_ERROR' };
  }

  return {
    ok: true,
    bookingId: booking.id || booking.uid || '',
    state: booking.state || 'confirmed',
    startTime: booking.start_time || payload.startTime,
    email: payload.contact.email.trim(),
  };
}

function normalizeSharedCategoryName(
  rawCategory: string,
  staffList: readonly BookingCatalogStaff[],
  fallbackLabel: string
): string {
  const trimmed = rawCategory.trim();
  if (!trimmed) return fallbackLabel;

  const staffHints = new Set<string>();
  for (const staff of staffList) {
    if (staff.slugHint) staffHints.add(staff.slugHint.toLowerCase());
    for (const part of staff.displayName.split(/[\s()]+/)) {
      const cleaned = part.trim().toLowerCase();
      if (cleaned.length >= 2) staffHints.add(cleaned);
    }
  }

  const parenMatch = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(trimmed);
  if (parenMatch) {
    const inside = parenMatch[2].trim().toLowerCase();
    if (staffHints.has(inside) && parenMatch[1].trim()) {
      return parenMatch[1].trim();
    }
  }

  return trimmed;
}

export function buildAnyBarberServices(
  staffList: readonly BookingCatalogStaff[]
): AnyBarberServiceOption[] {
  const byKey = new Map<string, AnyBarberServiceOption>();

  for (const staff of staffList) {
    for (const svc of staff.services) {
      const key = svc.name.trim().toLowerCase();
      if (!key) continue;
      const categoryName = normalizeSharedCategoryName(svc.categoryName, staffList, 'Services');
      const existing = byKey.get(key);

      if (!existing) {
        byKey.set(key, {
          key,
          name: svc.name.trim(),
          categoryName,
          categoryPosition: svc.categoryPosition,
          duration: svc.duration,
          minPrice: svc.price,
          maxPrice: svc.price,
          currency: svc.currency,
          matches: [{ staff, service: svc }],
        });
      } else {
        existing.matches.push({ staff, service: svc });
        existing.minPrice = Math.min(existing.minPrice, svc.price);
        existing.maxPrice = Math.max(existing.maxPrice, svc.price);
        existing.categoryPosition = Math.min(existing.categoryPosition, svc.categoryPosition);
      }
    }
  }

  return Array.from(byKey.values()).sort(
    (a, b) => a.categoryPosition - b.categoryPosition || a.name.localeCompare(b.name, 'de')
  );
}

export function mergeBarberAvailabilities(
  entries: Array<{
    staff: BookingCatalogStaff;
    service: BookingService;
    availability: BookingAvailabilityResponse;
  }>
): MergedAvailabilityResponse {
  const slotsByDate = new Map<string, Map<string, MergedBookingSlot>>();

  for (const entry of entries) {
    for (const [dateKey, daySlots] of Object.entries(entry.availability.days)) {
      let timeMap = slotsByDate.get(dateKey);
      if (!timeMap) {
        timeMap = new Map<string, MergedBookingSlot>();
        slotsByDate.set(dateKey, timeMap);
      }

      for (const slot of daySlots) {
        if (!timeMap.has(slot.time)) {
          timeMap.set(slot.time, {
            ...slot,
            staffId: slot.staffId || entry.staff.id,
            serviceId: entry.service.id,
            staffDisplayName: entry.staff.displayName,
            staffSlugHint: entry.staff.slugHint,
          });
        }
      }
    }
  }

  const days: Record<string, MergedBookingSlot[]> = {};
  let totalSlots = 0;
  let nextSlot: MergedAvailabilityResponse['nextSlot'] = null;

  for (const dateKey of Array.from(slotsByDate.keys()).sort()) {
    const timeMap = slotsByDate.get(dateKey);
    if (!timeMap || timeMap.size === 0) continue;
    const sorted = Array.from(timeMap.values()).sort(
      (a, b) => Date.parse(a.startTime) - Date.parse(b.startTime)
    );
    days[dateKey] = sorted;
    totalSlots += sorted.length;

    if (!nextSlot && sorted[0]) {
      nextSlot = {
        date: dateKey,
        startTime: sorted[0].startTime,
        time: sorted[0].time,
        staffId: sorted[0].staffId,
        serviceId: sorted[0].serviceId,
        staffDisplayName: sorted[0].staffDisplayName,
      };
    }
  }

  return { totalSlots, nextSlot, days };
}
