import {
  fetchVcitaAvailability,
  fetchVcitaCatalog,
  fetchVcitaSummary,
  getZurichDateRange,
  type BookingAvailabilityResponse,
  type BookingCatalogResponse,
  type BookingSummaryResponse,
} from './booking';
import { DEFAULT_LOCALE, type SiteLocale } from './i18n';

const SUMMARY_TTL_MS = 60_000;
const CATALOG_TTL_MS = 300_000;
const AVAILABILITY_TTL_MS = 60_000;
const PROXY_BYPASS_TTL_MS = 60_000;

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

class ProxyHttpError extends Error {
  status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}

export const bookingStore = $state<{
  summary: BookingSummaryResponse | null;
  summaryLoading: boolean;
  summaryError: boolean;
  catalog: BookingCatalogResponse | null;
  catalogLoading: boolean;
  catalogError: boolean;
}>({
  summary: null,
  summaryLoading: false,
  summaryError: false,
  catalog: null,
  catalogLoading: false,
  catalogError: false,
});

let summaryFetchedLocale: string | null = null;
let summaryExpiresAt = 0;
let summaryInflight: Promise<BookingSummaryResponse | null> | null = null;

let catalogFetchedLocale: string | null = null;
let catalogExpiresAt = 0;
let catalogInflight: Promise<BookingCatalogResponse | null> | null = null;

let proxyBypassUntil = 0;

const availabilityCache = new Map<string, CacheEntry<BookingAvailabilityResponse>>();
const availabilityInflight = new Map<string, Promise<BookingAvailabilityResponse>>();

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new ProxyHttpError(res.status);
  }
  return (await res.json()) as T;
}

async function fetchWithDirectFallback<T>(
  proxyUrl: string,
  directFetcher: () => Promise<T>
): Promise<T> {
  if (Date.now() < proxyBypassUntil) {
    return directFetcher();
  }

  try {
    return await fetchJson<T>(proxyUrl);
  } catch (err) {
    const shouldFallback = !(err instanceof ProxyHttpError) || err.status >= 500;
    if (!shouldFallback) {
      throw err;
    }
    proxyBypassUntil = Date.now() + PROXY_BYPASS_TTL_MS;
    return directFetcher();
  }
}

export async function ensureSummary(
  locale: SiteLocale = DEFAULT_LOCALE
): Promise<BookingSummaryResponse | null> {
  const now = Date.now();
  if (bookingStore.summary && summaryFetchedLocale === locale && now < summaryExpiresAt) {
    return bookingStore.summary;
  }
  if (summaryInflight && summaryFetchedLocale === locale) {
    return summaryInflight;
  }

  summaryFetchedLocale = locale;
  bookingStore.summaryLoading = true;
  bookingStore.summaryError = false;

  summaryInflight = fetchWithDirectFallback<BookingSummaryResponse>(
    `/api/booking/summary?locale=${encodeURIComponent(locale)}`,
    () => fetchVcitaSummary(locale)
  )
    .then((data) => {
      bookingStore.summary = data;
      bookingStore.summaryError = false;
      summaryExpiresAt = Date.now() + SUMMARY_TTL_MS;
      return data;
    })
    .catch(() => {
      bookingStore.summaryError = true;
      return null;
    })
    .finally(() => {
      bookingStore.summaryLoading = false;
      summaryInflight = null;
    });

  return summaryInflight;
}

export async function ensureCatalog(
  locale: SiteLocale = DEFAULT_LOCALE
): Promise<BookingCatalogResponse | null> {
  const now = Date.now();
  if (bookingStore.catalog && catalogFetchedLocale === locale && now < catalogExpiresAt) {
    return bookingStore.catalog;
  }
  if (catalogInflight && catalogFetchedLocale === locale) {
    return catalogInflight;
  }

  catalogFetchedLocale = locale;
  bookingStore.catalogLoading = true;
  bookingStore.catalogError = false;

  catalogInflight = fetchWithDirectFallback<BookingCatalogResponse>(
    `/api/booking/catalog?locale=${encodeURIComponent(locale)}`,
    () => fetchVcitaCatalog(locale)
  )
    .then((data) => {
      bookingStore.catalog = data;
      bookingStore.catalogError = false;
      catalogExpiresAt = Date.now() + CATALOG_TTL_MS;
      return data;
    })
    .catch(() => {
      bookingStore.catalogError = true;
      return null;
    })
    .finally(() => {
      bookingStore.catalogLoading = false;
      catalogInflight = null;
    });

  return catalogInflight;
}

export async function loadAvailability(
  staffId: string,
  serviceId: string,
  locale: SiteLocale = DEFAULT_LOCALE,
  range = getZurichDateRange()
): Promise<BookingAvailabilityResponse> {
  const key = `${staffId}:${serviceId}:${range.startDate}:${range.endDate}:${locale}`;
  const cached = availabilityCache.get(key);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const pending = availabilityInflight.get(key);
  if (pending) {
    return pending;
  }

  const params = new URLSearchParams({
    staffId,
    serviceId,
    startDate: range.startDate,
    endDate: range.endDate,
    locale,
  });

  const promise = fetchWithDirectFallback<BookingAvailabilityResponse>(
    `/api/booking/availability?${params.toString()}`,
    () =>
      fetchVcitaAvailability({
        serviceId,
        staffId,
        startDate: range.startDate,
        endDate: range.endDate,
        locale,
      })
  )
    .then((data) => {
      availabilityCache.set(key, {
        data,
        expiresAt: Date.now() + AVAILABILITY_TTL_MS,
      });
      return data;
    })
    .finally(() => {
      availabilityInflight.delete(key);
    });

  availabilityInflight.set(key, promise);
  return promise;
}
