import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import {
  getEmDashCollection,
  getEmDashEntry,
  getSiteSettingsWithCacheHint,
  type CacheHint,
  type EditProxy,
  type PortableTextBlock,
} from 'emdash';
import type { Page } from '../../emdash-env';

export interface EmDashImageValue {
  id: string;
  src?: string;
  alt?: string;
  caption?: string;
  width?: number;
  height?: number;
  filename?: string;
  mimeType?: string;
  blurhash?: string;
  dominantColor?: string;
  focalX?: number;
  focalY?: number;
  provider?: string;
  previewUrl?: string;
  meta?: Record<string, unknown>;
}

export interface OpeningHourRow {
  day: string;
  hours: string;
}

export interface PaymentMethodRow {
  name: string;
  enabled?: boolean | null;
}

export interface BarberServiceRow {
  name: string;
  duration?: string;
  price: string;
  featured?: boolean;
}

export interface ResolvedImageRef {
  src: string;
  alt: string;
  cmsImage: EmDashImageValue | null;
}

export interface StudioBarber {
  slug: string;
  name: string;
  position: string;
  chairAccent: 'tangerine' | 'teal' | 'pink';
  order: number;
  bio: string;
  image: ResolvedImageRef;
  services: BarberServiceRow[];
  edit?: EditProxy;
}

export interface StudioSocialPost {
  title: string;
  platform: 'Instagram' | 'TikTok';
  permalink: string;
  image: ResolvedImageRef;
  order: number;
  featured: boolean;
  edit?: EditProxy;
}

export interface StudioSiteData {
  source: 'emdash' | 'local';
  cacheHints: CacheHint[];
  siteConfigId?: string;
  siteConfigEdit?: EditProxy;
  settings: {
    name: string;
    tagline: string;
    owner: string;
    address: string;
    zipCity: string;
    phone: string;
    email: string;
    bookingUrl: string;
    instagramUrl: string;
    tiktokUrl: string;
    mapsUrl: string;
    metaDescription: string;
    ogDescription: string;
    ogImageAlt: string;
    twitterDescription: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    image: ResolvedImageRef;
  };
  about: {
    title: string;
    text: string;
    openingHours: OpeningHourRow[];
    paymentMethods: PaymentMethodRow[];
  };
  booking: {
    title: string;
    paymentNote: string;
    availabilityTitle: string;
    availabilityText: string;
    cancellationTitle: string;
    cancellationText: string;
    ctaLabel: string;
    cancelLabel: string;
  };
  parking: {
    title: string;
    entrance: string;
    parking: string;
    transit: string;
    image: ResolvedImageRef;
    mapImage: ResolvedImageRef;
  };
  barbers: StudioBarber[];
  socialPosts: StudioSocialPost[];
}

export interface LegalPageData {
  source: 'emdash' | 'local';
  title: string;
  portableText?: PortableTextBlock[];
  pageEntry?: {
    id: string;
    data: Page;
    edit: EditProxy;
  };
  localEntry?: CollectionEntry<'impressum'> | CollectionEntry<'datenschutz'>;
  cacheHint?: CacheHint;
}

function isValidImageValue(val: EmDashImageValue | null | undefined): val is EmDashImageValue {
  return Boolean(val && typeof val === 'object' && (val.src || val.id));
}

export function resolveImage(
  cmsImage: EmDashImageValue | null | undefined,
  fallbackSrc: string,
  fallbackAlt: string,
  getPublicMediaUrl?: (storageKey: string) => string
): ResolvedImageRef {
  if (isValidImageValue(cmsImage)) {
    const storageKey =
      typeof cmsImage.meta?.storageKey === 'string' ? cmsImage.meta.storageKey : undefined;
    const resolvedSrc =
      cmsImage.src ||
      (storageKey && getPublicMediaUrl ? getPublicMediaUrl(storageKey) : undefined) ||
      (cmsImage.id ? `/_emdash/api/media/file/${cmsImage.id}` : fallbackSrc);

    return {
      src: resolvedSrc || fallbackSrc,
      alt: cmsImage.alt || fallbackAlt,
      cmsImage,
    };
  }

  return {
    src: fallbackSrc,
    alt: fallbackAlt,
    cmsImage: null,
  };
}

function inferChairAccent(name: string, order: number): 'tangerine' | 'teal' | 'pink' {
  const lower = name.toLowerCase();
  if (lower.includes('angelo')) return 'tangerine';
  if (lower.includes('eros')) return 'teal';
  const accents: Array<'tangerine' | 'teal' | 'pink'> = ['tangerine', 'teal', 'pink'];
  return accents[Math.abs(order - 1) % accents.length] ?? 'tangerine';
}

function normalizeChairAccent(
  raw: string | null | undefined,
  name: string,
  order: number
): 'tangerine' | 'teal' | 'pink' {
  if (raw === 'tangerine' || raw === 'teal' || raw === 'pink') return raw;
  return inferChairAccent(name, order);
}

export async function loadSiteData(
  getPublicMediaUrl?: (storageKey: string) => string
): Promise<StudioSiteData> {
  const [settingsEntry, homeEntry, aboutEntry, bookingEntry, parkingEntry, localBarbersEntries] =
    await Promise.all([
      getEntry('settings', 'settings'),
      getEntry('home', 'home'),
      getEntry('about', 'about'),
      getEntry('booking', 'booking'),
      getEntry('parking', 'parking'),
      getCollection('barbers'),
    ]);

  const localSettings = settingsEntry!.data;
  const localHome = homeEntry!.data;
  const localAbout = aboutEntry!.data;
  const localBooking = bookingEntry!.data;
  const localParking = parkingEntry!.data;

  const fallbackBarbers: StudioBarber[] = localBarbersEntries
    .map((entry) => entry.data)
    .filter((b) => b.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((b, idx) => ({
      slug: b.name.toLowerCase().replace(/\s+/g, '-'),
      name: b.name,
      position: b.position || 'Barber',
      chairAccent: inferChairAccent(b.name, b.order || idx + 1),
      order: b.order || idx + 1,
      bio: b.about || '',
      image: resolveImage(null, b.image || '/images/angelo.jpg', b.name, getPublicMediaUrl),
      services: (b.services || []).map((svc) => ({
        name: svc.name,
        duration: svc.duration || '',
        price: svc.price,
        featured: svc.featured ?? false,
      })),
    }));

  const fallbackSocial: StudioSocialPost[] = (localHome.socialItems || []).map((item, idx) => ({
    title: item.alt || `${item.platform} Cut`,
    platform: item.platform === 'TikTok' ? 'TikTok' : 'Instagram',
    permalink: item.permalink,
    image: resolveImage(null, item.imageUrl, item.alt || `${item.platform} Cut`, getPublicMediaUrl),
    order: idx + 1,
    featured: item.featured ?? false,
  }));

  const cacheHints: CacheHint[] = [];

  try {
    const [cmsSettingsRes, configRes, barbersRes, socialRes] = await Promise.all([
      getSiteSettingsWithCacheHint().catch(() => null),
      getEmDashEntry('site_config', 'main').catch(() => null),
      getEmDashCollection('barbers', { status: 'published', limit: 20 }).catch(() => null),
      getEmDashCollection('social_posts', { status: 'published', limit: 24 }).catch(() => null),
    ]);

    if (cmsSettingsRes?.cacheHint) cacheHints.push(cmsSettingsRes.cacheHint);
    if (configRes?.cacheHint) cacheHints.push(configRes.cacheHint);
    if (barbersRes?.cacheHint) cacheHints.push(barbersRes.cacheHint);
    if (socialRes?.cacheHint) cacheHints.push(socialRes.cacheHint);

    const cfg = configRes?.entry?.data;
    const cmsSettings = cmsSettingsRes?.data;
    const cmsBarbers = barbersRes?.entries ?? [];
    const cmsSocial = socialRes?.entries ?? [];

    const hasCmsContent = Boolean(cfg || cmsBarbers.length > 0 || cmsSocial.length > 0);

    const barbers: StudioBarber[] =
      cmsBarbers.length > 0
        ? cmsBarbers
            .slice()
            .sort((a, b) => (a.data.sort_order ?? 99) - (b.data.sort_order ?? 99))
            .map((entry, idx) => {
              const d = entry.data;
              const order = d.sort_order ?? idx + 1;
              return {
                slug: entry.id,
                name: d.name,
                position: d.position || 'Barber',
                chairAccent: normalizeChairAccent(d.chair_accent, d.name, order),
                order,
                bio: d.bio || '',
                image: resolveImage(
                  d.portrait,
                  d.fallback_image || '/images/angelo.jpg',
                  d.name,
                  getPublicMediaUrl
                ),
                services: (d.services || []).map((svc) => ({
                  name: svc.name,
                  duration: svc.duration || '',
                  price: svc.price,
                  featured: Boolean(svc.featured),
                })),
                edit: entry.edit,
              };
            })
        : fallbackBarbers;

    const socialPosts: StudioSocialPost[] =
      cmsSocial.length > 0
        ? cmsSocial
            .slice()
            .sort((a, b) => (a.data.sort_order ?? 99) - (b.data.sort_order ?? 99))
            .map((entry, idx) => {
              const d = entry.data;
              return {
                title: d.title,
                platform: d.platform === 'TikTok' ? 'TikTok' : 'Instagram',
                permalink: d.permalink,
                image: resolveImage(
                  d.image,
                  d.fallback_image || '/images/instagram-dxjdicbjld0-browser.jpg',
                  d.title,
                  getPublicMediaUrl
                ),
                order: d.sort_order ?? idx + 1,
                featured: Boolean(d.featured),
                edit: entry.edit,
              };
            })
        : fallbackSocial;

    return {
      source: hasCmsContent ? 'emdash' : 'local',
      cacheHints,
      siteConfigId: cfg?.id,
      siteConfigEdit: configRes?.entry?.edit,
      settings: {
        name: cfg?.title || cmsSettings?.title || localSettings.name,
        tagline: cfg?.tagline || cmsSettings?.tagline || localSettings.tagline,
        owner: cfg?.owner || localSettings.owner,
        address: cfg?.address || localSettings.address,
        zipCity: cfg?.zip_city || localSettings.zipCity,
        phone: cfg?.phone || localSettings.phone,
        email: cfg?.email || localSettings.email,
        bookingUrl: cfg?.booking_url || localSettings.bookingUrl,
        instagramUrl: cfg?.instagram_url || localSettings.instagramUrl,
        tiktokUrl: cfg?.tiktok_url || localSettings.tiktokUrl,
        mapsUrl: cfg?.maps_url || localSettings.mapsUrl,
        metaDescription: localSettings.metaDescription,
        ogDescription: localSettings.ogDescription,
        ogImageAlt: localSettings.ogImageAlt,
        twitterDescription: localSettings.twitterDescription,
      },
      hero: {
        eyebrow: cfg?.eyebrow || 'Bülach · Kasernenstrasse 4',
        headline: cfg?.headline || localHome.headline,
        subheadline:
          cfg?.subheadline ||
          'Präzise Fades, klare Konturen, Dauerwellen und Styles — direkt im Studio in Bülach.',
        image: resolveImage(
          cfg?.hero_image,
          '/images/salon-hero-new.png',
          localSettings.ogImageAlt || 'Marena Cutz Studio in Bülach',
          getPublicMediaUrl
        ),
      },
      about: {
        title: cfg?.about_title || localAbout.title,
        text: cfg?.about_text || localAbout.text,
        openingHours:
          cfg?.opening_hours && cfg.opening_hours.length > 0
            ? cfg.opening_hours
            : localAbout.openingHours,
        paymentMethods:
          cfg?.payment_methods && cfg.payment_methods.length > 0
            ? cfg.payment_methods
            : localAbout.paymentMethods,
      },
      booking: {
        title: cfg?.booking_title || localBooking.title,
        paymentNote: cfg?.booking_payment_note || localBooking.paymentNote,
        availabilityTitle: cfg?.booking_availability_title || localBooking.availabilityTitle,
        availabilityText: cfg?.booking_availability_text || localBooking.availabilityText,
        cancellationTitle: cfg?.booking_cancellation_title || localBooking.cancellationTitle,
        cancellationText: cfg?.booking_cancellation_text || localBooking.cancellationText,
        ctaLabel: cfg?.booking_cta_label || localBooking.ctaLabel,
        cancelLabel: cfg?.booking_cancel_label || localBooking.cancelLabel,
      },
      parking: {
        title: cfg?.parking_title || localParking.title,
        entrance: cfg?.parking_entrance || localParking.entrance,
        parking: cfg?.parking_info || localParking.parking,
        transit: cfg?.parking_transit || localParking.transit,
        image: resolveImage(
          cfg?.parking_image,
          localParking.image || '/images/parkplatz.jpg',
          'Parkplatz vor dem Gebäude an der Kasernenstrasse 4',
          getPublicMediaUrl
        ),
        mapImage: resolveImage(
          cfg?.location_map_image,
          '/images/location-map.jpg',
          `Standortkarte von ${localSettings.name} in Bülach`,
          getPublicMediaUrl
        ),
      },
      barbers,
      socialPosts,
    };
  } catch {
    return {
      source: 'local',
      cacheHints: [],
      settings: {
        name: localSettings.name,
        tagline: localSettings.tagline,
        owner: localSettings.owner,
        address: localSettings.address,
        zipCity: localSettings.zipCity,
        phone: localSettings.phone,
        email: localSettings.email,
        bookingUrl: localSettings.bookingUrl,
        instagramUrl: localSettings.instagramUrl,
        tiktokUrl: localSettings.tiktokUrl,
        mapsUrl: localSettings.mapsUrl,
        metaDescription: localSettings.metaDescription,
        ogDescription: localSettings.ogDescription,
        ogImageAlt: localSettings.ogImageAlt,
        twitterDescription: localSettings.twitterDescription,
      },
      hero: {
        eyebrow: 'Bülach · Kasernenstrasse 4',
        headline: localHome.headline,
        subheadline:
          'Präzise Fades, klare Konturen, Dauerwellen und Styles — direkt im Studio in Bülach.',
        image: resolveImage(
          null,
          '/images/salon-hero-new.png',
          localSettings.ogImageAlt || 'Marena Cutz Studio in Bülach',
          getPublicMediaUrl
        ),
      },
      about: {
        title: localAbout.title,
        text: localAbout.text,
        openingHours: localAbout.openingHours,
        paymentMethods: localAbout.paymentMethods,
      },
      booking: {
        title: localBooking.title,
        paymentNote: localBooking.paymentNote,
        availabilityTitle: localBooking.availabilityTitle,
        availabilityText: localBooking.availabilityText,
        cancellationTitle: localBooking.cancellationTitle,
        cancellationText: localBooking.cancellationText,
        ctaLabel: localBooking.ctaLabel,
        cancelLabel: localBooking.cancelLabel,
      },
      parking: {
        title: localParking.title,
        entrance: localParking.entrance,
        parking: localParking.parking,
        transit: localParking.transit,
        image: resolveImage(
          null,
          localParking.image || '/images/parkplatz.jpg',
          'Parkplatz vor dem Gebäude an der Kasernenstrasse 4',
          getPublicMediaUrl
        ),
        mapImage: resolveImage(
          null,
          '/images/location-map.jpg',
          `Standortkarte von ${localSettings.name} in Bülach`,
          getPublicMediaUrl
        ),
      },
      barbers: fallbackBarbers,
      socialPosts: fallbackSocial,
    };
  }
}

export async function loadLegalPage(slug: 'impressum' | 'datenschutz'): Promise<LegalPageData> {
  const localEntry =
    slug === 'impressum'
      ? await getEntry('impressum', 'impressum')
      : await getEntry('datenschutz', 'datenschutz');

  try {
    const res = await getEmDashEntry('pages', slug);
    if (res?.entry) {
      return {
        source: 'emdash',
        title: res.entry.data.title || localEntry?.data.title || slug,
        portableText: res.entry.data.content,
        pageEntry: {
          id: res.entry.data.id,
          data: res.entry.data,
          edit: res.entry.edit,
        },
        localEntry,
        cacheHint: res.cacheHint,
      };
    }
    return {
      source: 'local',
      title: localEntry?.data.title || slug,
      localEntry,
      cacheHint: res?.cacheHint,
    };
  } catch {
    return {
      source: 'local',
      title: localEntry?.data.title || slug,
      localEntry,
    };
  }
}
