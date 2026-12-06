import { DEFAULT_LOCALE, LOCALE_HTML_LANG, type SiteLocale } from './i18n';

export const VCITA_BUSINESS_ID = 'oezm3ma1ibdv58pj';
export const VCITA_API_BASE = 'https://api2.vcita.com/platform/v1';
export const LOCALSEARCH_PORTAL_BASE = 'https://one.localsearch.ch/portal/oezm3ma1ibdv58pj';
export const SWISS_TIME_ZONE = 'Europe/Zurich';
export const BOOKING_WINDOW_DAYS = 21;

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
}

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
            .map((svc): BookingService => ({
              id: svc.id,
              categoryId: cat.id,
              categoryName: (cat.name ?? '').trim(),
              categoryPosition: Number(cat.position ?? 0),
              name: (svc.name ?? '').trim(),
              duration: Number(svc.duration ?? 30),
              price: Number(svc.price ?? 0),
              currency: svc.currency || 'CHF',
              hasDescription: Boolean(svc.description && svc.description.trim().length > 0),
            }));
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
