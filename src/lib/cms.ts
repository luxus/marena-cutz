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
import { DEFAULT_LOCALE, type SiteLocale } from './i18n';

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
  darkVariant?: EmDashImageValue;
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
  serviceId?: string;
  name: string;
  canonicalName?: string;
  duration?: string;
  price: string;
  featured?: boolean;
  inquiryOnEmpty?: boolean;
  imageUrl?: string;
}

export interface ResolvedImageRef {
  src: string;
  alt: string;
  cmsImage: EmDashImageValue | null;
}

export interface BarberGalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface StudioBarber {
  slug: string;
  staffId?: string;
  name: string;
  position: string;
  chairAccent: 'orange' | 'tangerine' | 'teal' | 'pink';
  order: number;
  bio: string;
  image: ResolvedImageRef;
  gallery: BarberGalleryItem[];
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

export function collectInquiryServiceTargets(barbers: readonly StudioBarber[]): {
  ids: string[];
  names: string[];
} {
  const ids = new Set<string>();
  const names = new Set<string>();
  for (const barber of barbers) {
    for (const svc of barber.services) {
      if (!svc.inquiryOnEmpty) continue;
      if (svc.serviceId) ids.add(svc.serviceId);
      if (svc.canonicalName) names.add(svc.canonicalName.trim().toLowerCase());
      if (svc.name) names.add(svc.name.trim().toLowerCase());
    }
  }
  return { ids: Array.from(ids), names: Array.from(names) };
}

export interface StudioSiteData {
  locale: SiteLocale;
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
    showSubheadline: boolean;
    image: ResolvedImageRef;
    lightImage: ResolvedImageRef;
    darkImage: ResolvedImageRef;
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
  locale: SiteLocale;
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

interface LocalFallbackCopy {
  tagline: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  metaDescription: string;
  aboutTitle: string;
  aboutText: string;
  openingHours: OpeningHourRow[];
  paymentMethods: PaymentMethodRow[];
  bookingTitle: string;
  bookingPaymentNote: string;
  bookingAvailabilityTitle: string;
  bookingAvailabilityText: string;
  bookingCancellationTitle: string;
  bookingCancellationText: string;
  bookingCtaLabel: string;
  bookingCancelLabel: string;
  parkingTitle: string;
  parkingEntrance: string;
  parkingInfo: string;
  parkingTransit: string;
  barberBios: Record<string, string>;
  barberPositions: Record<string, string>;
  serviceNames: Record<string, string>;
  serviceDurations: Record<string, string>;
  legalTitles: { impressum: string; datenschutz: string };
}

const LOCAL_FALLBACK_TRANSLATIONS: Partial<Record<SiteLocale, LocalFallbackCopy>> = {
  en: {
    tagline: 'Modern Barber',
    eyebrow: 'Bülach · Kasernenstrasse 4',
    headline: 'Clean Cuts. Sharp Fades.',
    subheadline: 'Precision fades, sharp lines, perms and styling — right in the studio in Bülach.',
    metaDescription:
      'Marena Cutz in Bülach — Clean Cuts, Sharp Fades, Beard Styling & Perms at Kasernenstrasse 4.',
    aboutTitle: 'About',
    aboutText:
      'Marena Cutz opened its doors at Kasernenstrasse 4 in Bülach in 2025 — starting with a single chair and a clear focus on sharp, deliberate craft. Our first employee joined in autumn 2025, followed by Eros in summer 2026 to grow the team.',
    openingHours: [
      { day: 'Monday', hours: 'Closed' },
      { day: 'Tuesday', hours: '09:00–19:00' },
      { day: 'Wednesday', hours: '09:00–19:00' },
      { day: 'Thursday', hours: '09:00–19:00' },
      { day: 'Friday', hours: '09:00–19:00' },
      { day: 'Saturday', hours: '09:00–16:00' },
      { day: 'Sunday', hours: 'Closed' },
    ],
    paymentMethods: [
      { name: 'Cash', enabled: true },
      { name: 'TWINT', enabled: false },
    ],
    bookingTitle: 'Booking Information',
    bookingPaymentNote: 'Cash payment only',
    bookingAvailabilityTitle: 'Appointments & Walk-ins',
    bookingAvailabilityText:
      'All appointments can be booked directly online up to 3 weeks in advance. Walk-ins are rarely available, so booking ahead is strongly recommended.',
    bookingCancellationTitle: 'Cancellations & Late Arrival',
    bookingCancellationText:
      'No-shows or delays of more than 10 minutes will be charged. Please cancel at least 24 hours in advance so another client can take your slot.',
    bookingCtaLabel: 'Understood — Book Appointment',
    bookingCancelLabel: 'Cancel',
    parkingTitle: 'Directions & Parking',
    parkingEntrance:
      'The studio entrance is right on Kasernenstrasse 4. The doorbell bears the name Marena Cutz.',
    parkingInfo:
      '3 free short-term parking spaces are available right in front of the building, with additional paid parking nearby.',
    parkingTransit: 'Bülach Train Station — approx. 10 minutes on foot.',
    barberBios: {
      angelo:
        'With years of experience and an eye for detail, Angelo delivers sharp cuts and seamless fades. A Master Barber dedicated to his craft.',
      eros: 'Eros brings fresh energy and modern technique to every session. Specialized in clean haircuts and sharp contemporary styles.',
    },
    barberPositions: {
      'Master Barber': 'Master Barber',
      Barber: 'Barber',
    },
    serviceNames: {
      Haarschnitt: 'Haircut',
      'Haarschnitt inkl. Kinnbart': 'Haircut incl. Chin Beard',
      'Haarschnitt inkl. Vollbart': 'Haircut incl. Full Beard',
      'Haarschnitt bis 15J.': 'Haircut (up to 15 yrs)',
      'Blonde-Strähnen inkl. Haarschnitt': 'Blonde Highlights incl. Haircut',
      'Dauerwelle inkl. Haarschnitt': 'Perm incl. Haircut',
      'Full Blond': 'Full Blonde',
      'Haarschnitt inkl. Bart': 'Haircut incl. Beard',
      'Vollbart mit Übergang': 'Full Beard with Fade',
    },
    serviceDurations: {
      '1 Stunde': '1 hour',
      '5 Stunden': '5 hours',
      '2 Stunden 30 min': '2 hours 30 min',
      '3 Stunden 30 min': '3 hours 30 min',
    },
    legalTitles: { impressum: 'Imprint', datenschutz: 'Privacy Policy' },
  },
  fr: {
    tagline: 'Modern Barber',
    eyebrow: 'Bülach · Kasernenstrasse 4',
    headline: 'Clean Cuts. Sharp Fades.',
    subheadline: 'Dégradés précis, contours nets, permanentes et styling — au studio à Bülach.',
    metaDescription:
      'Marena Cutz à Bülach — Coupes nettes, dégradés précis, barbe & permanentes à Kasernenstrasse 4.',
    aboutTitle: 'À propos',
    aboutText:
      'Marena Cutz a ouvert ses portes en 2025 à la Kasernenstrasse 4 à Bülach — avec un premier fauteuil et l’exigence d’une coupe nette à chaque passage. Le premier collaborateur a rejoint le studio à l’automne 2025, puis Eros est venu renforcer l’équipe à l’été 2026.',
    openingHours: [
      { day: 'Lundi', hours: 'Fermé' },
      { day: 'Mardi', hours: '09:00–19:00' },
      { day: 'Mercredi', hours: '09:00–19:00' },
      { day: 'Jeudi', hours: '09:00–19:00' },
      { day: 'Vendredi', hours: '09:00–19:00' },
      { day: 'Samedi', hours: '09:00–16:00' },
      { day: 'Dimanche', hours: 'Fermé' },
    ],
    paymentMethods: [
      { name: 'Espèces', enabled: true },
      { name: 'TWINT', enabled: false },
    ],
    bookingTitle: 'Informations de réservation',
    bookingPaymentNote: 'Paiement en espèces uniquement',
    bookingAvailabilityTitle: 'Rendez-vous & Sans rendez-vous',
    bookingAvailabilityText:
      'Tous les rendez-vous peuvent être réservés en ligne jusqu’à 3 semaines à l’avance. Les passages sans rendez-vous sont très limités.',
    bookingCancellationTitle: 'Annulations & Retards',
    bookingCancellationText:
      'En cas d’absence ou de retard de plus de 10 minutes, le rendez-vous est facturé. Merci d’annuler au moins 24 heures à l’avance.',
    bookingCtaLabel: 'Compris — Réserver un rendez-vous',
    bookingCancelLabel: 'Annuler',
    parkingTitle: 'Accès & Parking',
    parkingEntrance:
      'L’entrée du studio se trouve directement à Kasernenstrasse 4 (sonnette Marena Cutz).',
    parkingInfo:
      '3 places de parc gratuites courte durée devant le bâtiment, ainsi que d’autres places payantes à proximité.',
    parkingTransit: 'Gare de Bülach — env. 10 minutes à pied.',
    barberBios: {
      angelo:
        'Fort d’une longue expérience et d’un grand sens du détail, Angelo réalise des coupes nettes et des dégradés impeccables.',
      eros: 'Eros apporte une énergie fraîche et des techniques modernes à chaque coupe. Spécialiste des looks actuels.',
    },
    barberPositions: {
      'Master Barber': 'Master Barber',
      Barber: 'Barber',
    },
    serviceNames: {
      Haarschnitt: 'Coupe de cheveux',
      'Haarschnitt inkl. Kinnbart': 'Coupe + bouc',
      'Haarschnitt inkl. Vollbart': 'Coupe + barbe complète',
      'Haarschnitt bis 15J.': "Coupe jusqu'à 15 ans",
      'Blonde-Strähnen inkl. Haarschnitt': 'Mèches blondes + coupe',
      'Dauerwelle inkl. Haarschnitt': 'Permanente + coupe',
      'Full Blond': 'Blond intégral',
      'Haarschnitt inkl. Bart': 'Coupe + barbe',
      'Vollbart mit Übergang': 'Barbe complète dégradée',
    },
    serviceDurations: {
      '1 Stunde': '1 heure',
      '5 Stunden': '5 heures',
      '2 Stunden 30 min': '2 heures 30',
      '3 Stunden 30 min': '3 heures 30',
    },
    legalTitles: { impressum: 'Mentions légales', datenschutz: 'Confidentialité' },
  },
  it: {
    tagline: 'Modern Barber',
    eyebrow: 'Bülach · Kasernenstrasse 4',
    headline: 'Clean Cuts. Sharp Fades.',
    subheadline:
      'Sfumature precise, contorni netti, permanenti e styling — direttamente in studio a Bülach.',
    metaDescription:
      'Marena Cutz a Bülach — Tagli precisi, fade puliti, barba e permanenti in Kasernenstrasse 4.',
    aboutTitle: 'Lo Studio',
    aboutText:
      'Marena Cutz ha aperto le porte nel 2025 in Kasernenstrasse 4 a Bülach — iniziato con una poltrona e l’obiettivo di curare ogni taglio al millimetro. Nell’autunno 2025 si è unito il primo collaboratore e nell’estate 2026 è arrivato Eros a rafforzare il team.',
    openingHours: [
      { day: 'Lunedì', hours: 'Chiuso' },
      { day: 'Martedì', hours: '09:00–19:00' },
      { day: 'Mercoledì', hours: '09:00–19:00' },
      { day: 'Giovedì', hours: '09:00–19:00' },
      { day: 'Venerdì', hours: '09:00–19:00' },
      { day: 'Sabato', hours: '09:00–16:00' },
      { day: 'Domenica', hours: 'Chiuso' },
    ],
    paymentMethods: [
      { name: 'Contanti', enabled: true },
      { name: 'TWINT', enabled: false },
    ],
    bookingTitle: 'Informazioni sulla prenotazione',
    bookingPaymentNote: 'Solo pagamento in contanti',
    bookingAvailabilityTitle: 'Appuntamenti & Walk-in',
    bookingAvailabilityText:
      'Tutti gli appuntamenti sono prenotabili online fino a 3 settimane in anticipo. La disponibilità senza appuntamento è molto limitata.',
    bookingCancellationTitle: 'Disdette & Ritardi',
    bookingCancellationText:
      'In caso di mancata presentazione o ritardo superiore a 10 minuti l’appuntamento viene addebitato. Disdire almeno 24 ore prima.',
    bookingCtaLabel: 'Ho capito — Prenota ora',
    bookingCancelLabel: 'Annulla',
    parkingTitle: 'Indicazioni & Parcheggio',
    parkingEntrance:
      'L’ingresso dello studio si trova direttamente in Kasernenstrasse 4 (campanello Marena Cutz).',
    parkingInfo:
      '3 parcheggi gratuiti di breve durata davanti all’edificio e ulteriori posteggi a pagamento nelle vicinanze.',
    parkingTransit: 'Stazione di Bülach — circa 10 minuti a piedi.',
    barberBios: {
      angelo:
        'Con anni di esperienza e massima attenzione ai dettagli, Angelo garantisce tagli precisi e sfumature perfette.',
      eros: 'Eros porta energia fresca e tecniche moderne in ogni sessione, specializzato in look contemporanei e tagli curati.',
    },
    barberPositions: {
      'Master Barber': 'Master Barber',
      Barber: 'Barber',
    },
    serviceNames: {
      Haarschnitt: 'Taglio capelli',
      'Haarschnitt inkl. Kinnbart': 'Taglio incl. pizzetto',
      'Haarschnitt inkl. Vollbart': 'Taglio incl. barba completa',
      'Haarschnitt bis 15J.': 'Taglio fino a 15 anni',
      'Blonde-Strähnen inkl. Haarschnitt': 'Colpi di sole biondi + taglio',
      'Dauerwelle inkl. Haarschnitt': 'Permanente + taglio',
      'Full Blond': 'Biondo totale',
      'Haarschnitt inkl. Bart': 'Taglio incl. barba',
      'Vollbart mit Übergang': 'Barba completa sfumata',
    },
    serviceDurations: {
      '1 Stunde': '1 ora',
      '5 Stunden': '5 ore',
      '2 Stunden 30 min': '2 ore e 30 min',
      '3 Stunden 30 min': '3 ore e 30 min',
    },
    legalTitles: { impressum: 'Note legali', datenschutz: 'Privacy' },
  },
};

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

function inferChairAccent(name: string, order: number): 'orange' | 'tangerine' | 'teal' | 'pink' {
  const lower = name.toLowerCase();
  if (lower.includes('angelo')) return 'teal';
  if (lower.includes('eros')) return 'orange';
  const accents: Array<'orange' | 'teal' | 'pink'> = ['teal', 'orange', 'pink'];
  return accents[Math.abs(order - 1) % accents.length] ?? 'teal';
}

function normalizeChairAccent(
  raw: string | null | undefined,
  name: string,
  order: number
): 'orange' | 'tangerine' | 'teal' | 'pink' {
  if (raw === 'orange' || raw === 'tangerine' || raw === 'teal' || raw === 'pink') return raw;
  return inferChairAccent(name, order);
}

function inferServiceFallbackImage(canonicalName: string): string {
  const lower = canonicalName.toLowerCase();
  if (lower.includes('dauerwelle') || lower.includes('perm')) {
    return '/images/instagram-dxbxnz7jefd-browser.jpg';
  }
  if (lower.includes('blond') || lower.includes('strähnen')) {
    return '/images/tiktok-7573325880508927254.jpg';
  }
  if (lower.includes('bart') || lower.includes('beard')) {
    return '/images/instagram-dxjdicbjld0-browser.jpg';
  }
  if (
    lower.includes('15') ||
    lower.includes('15j') ||
    lower.includes('15 yrs') ||
    lower.includes('15 ans') ||
    lower.includes('15 anni')
  ) {
    return '/images/tiktok-7592735864283827478.jpg';
  }
  return '/images/tiktok-7559314663998278934.jpg';
}

const DARK_HERO_FALLBACK = '/images/salon-hero-new.png';
const LIGHT_HERO_FALLBACK = '/images/about-salon-hero.png';

const LEGACY_ABOUT_TEXTS = new Set([
  'Details machen den Unterschied. Jeder Cut sitzt: saubere Übergänge, klare Konturen und ein Look, der zu dir passt. Kein Zufall. Nur Qualität.',
  'Details make the difference. Every cut sits right: seamless fades, clean lines and a look tailored to you. No guesswork. Pure craft.',
  'Le souci du détail fait toute la différence. Chaque coupe est maîtrisée : dégradés propres, contours précis et un style qui vous correspond.',
  'I dettagli fanno la differenza. Ogni taglio è curato al millimetro: sfumature pulite, contorni precisi e uno stile pensato per te.',
]);

interface RawGalleryEntry {
  image?: EmDashImageValue | string | null;
  caption?: string | null;
}

function resolveBarberGallery(
  rawGallery: readonly RawGalleryEntry[] | null | undefined,
  fallbackGallery: readonly BarberGalleryItem[],
  barberName: string,
  getPublicMediaUrl?: (storageKey: string) => string
): BarberGalleryItem[] {
  const resolved: BarberGalleryItem[] = [];
  for (const item of rawGallery ?? []) {
    const caption = item.caption?.trim() || undefined;
    if (typeof item.image === 'string') {
      const src = item.image.trim();
      if (src) {
        resolved.push({
          src,
          alt: caption ? `${barberName} — ${caption}` : barberName,
          caption,
        });
      }
      continue;
    }
    if (isValidImageValue(item.image)) {
      const imgRef = resolveImage(
        item.image,
        '',
        caption ? `${barberName} — ${caption}` : barberName,
        getPublicMediaUrl
      );
      if (imgRef.src) {
        resolved.push({
          src: imgRef.src,
          alt: imgRef.alt,
          caption,
        });
      }
    }
  }
  return resolved.length > 0 ? resolved : [...fallbackGallery];
}

export async function loadSiteData(
  locale: SiteLocale = DEFAULT_LOCALE,
  getPublicMediaUrl?: (storageKey: string) => string
): Promise<StudioSiteData> {
  const tr = LOCAL_FALLBACK_TRANSLATIONS[locale];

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

  const localBarberBySlug = new Map(
    localBarbersEntries
      .map((entry) => entry.data)
      .filter((b) => b.enabled !== false)
      .map((b) => [b.name.toLowerCase().replace(/\s+/g, '-'), b] as const)
  );

  const reverseServiceNames = new Map<string, string>();
  for (const loc of Object.values(LOCAL_FALLBACK_TRANSLATIONS)) {
    for (const [deName, translated] of Object.entries(loc.serviceNames)) {
      reverseServiceNames.set(translated.trim().toLowerCase(), deName);
    }
  }

  function resolveSyncedServiceMeta(
    barberSlug: string,
    rawServiceName: string
  ): { serviceId?: string; canonicalName: string; inquiryOnEmpty: boolean } {
    const trimmed = rawServiceName.trim();
    const canonical = reverseServiceNames.get(trimmed.toLowerCase()) ?? trimmed;
    const localBarber = localBarberBySlug.get(barberSlug);
    const matched = localBarber?.services.find(
      (s) => s.name.trim().toLowerCase() === canonical.toLowerCase()
    );
    return {
      serviceId: matched?.serviceId,
      canonicalName: matched?.name ?? canonical,
      inquiryOnEmpty: Boolean(matched?.inquiryOnEmpty),
    };
  }

  const fallbackBarbers: StudioBarber[] = localBarbersEntries
    .map((entry) => entry.data)
    .filter((b) => b.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((b, idx) => {
      const slug = b.name.toLowerCase().replace(/\s+/g, '-');
      const fallbackGallery: BarberGalleryItem[] = (b.gallery || []).map((g) => ({
        src: g.image,
        alt: g.caption ? `${b.name} — ${g.caption}` : b.name,
        caption: g.caption || undefined,
      }));
      return {
        slug,
        staffId: b.staffId,
        name: b.name,
        position: (tr?.barberPositions[b.position || 'Barber'] ?? b.position) || 'Barber',
        chairAccent: inferChairAccent(b.name, b.order || idx + 1),
        order: b.order || idx + 1,
        bio: tr?.barberBios[slug] ?? b.about ?? '',
        image: resolveImage(null, b.image || '/images/angelo.jpg', b.name, getPublicMediaUrl),
        gallery: fallbackGallery,
        services: (b.services || []).map((svc) => ({
          serviceId: svc.serviceId,
          name: tr?.serviceNames[svc.name] ?? svc.name,
          canonicalName: svc.name,
          duration: svc.duration ? (tr?.serviceDurations[svc.duration] ?? svc.duration) : '',
          price: svc.price,
          featured: svc.featured ?? false,
          inquiryOnEmpty: Boolean(svc.inquiryOnEmpty),
          imageUrl: svc.image || inferServiceFallbackImage(svc.name),
        })),
      };
    });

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
    const queryLoc = locale;
    const [
      cmsSettingsRes,
      configRes,
      deConfigRes,
      barbersRes,
      deBarbersRes,
      socialRes,
      deSocialRes,
    ] = await Promise.all([
      getSiteSettingsWithCacheHint().catch(() => null),
      getEmDashEntry('site_config', 'main', { locale: queryLoc }).catch(() => null),
      queryLoc !== DEFAULT_LOCALE
        ? getEmDashEntry('site_config', 'main', { locale: DEFAULT_LOCALE }).catch(() => null)
        : Promise.resolve(null),
      getEmDashCollection('barbers', { status: 'published', locale: queryLoc, limit: 20 }).catch(
        () => null
      ),
      queryLoc !== DEFAULT_LOCALE
        ? getEmDashCollection('barbers', {
            status: 'published',
            locale: DEFAULT_LOCALE,
            limit: 20,
          }).catch(() => null)
        : Promise.resolve(null),
      getEmDashCollection('social_posts', {
        status: 'published',
        locale: queryLoc,
        limit: 24,
      }).catch(() => null),
      queryLoc !== DEFAULT_LOCALE
        ? getEmDashCollection('social_posts', {
            status: 'published',
            locale: DEFAULT_LOCALE,
            limit: 24,
          }).catch(() => null)
        : Promise.resolve(null),
    ]);

    if (cmsSettingsRes?.cacheHint) cacheHints.push(cmsSettingsRes.cacheHint);
    if (configRes?.cacheHint) cacheHints.push(configRes.cacheHint);
    if (deConfigRes?.cacheHint) cacheHints.push(deConfigRes.cacheHint);
    if (barbersRes?.cacheHint) cacheHints.push(barbersRes.cacheHint);
    if (deBarbersRes?.cacheHint) cacheHints.push(deBarbersRes.cacheHint);
    if (socialRes?.cacheHint) cacheHints.push(socialRes.cacheHint);
    if (deSocialRes?.cacheHint) cacheHints.push(deSocialRes.cacheHint);

    const cfg = configRes?.entry?.data ?? deConfigRes?.entry?.data;
    const sharedCfg = deConfigRes?.entry?.data ?? configRes?.entry?.data;
    const cmsSettings = cmsSettingsRes?.data;

    const localizedBarbers = barbersRes?.entries ?? [];
    const defaultBarbers = deBarbersRes?.entries ?? [];
    const cmsBarbers = localizedBarbers.length > 0 ? localizedBarbers : defaultBarbers;

    const localizedSocial = socialRes?.entries ?? [];
    const defaultSocial = deSocialRes?.entries ?? [];
    const cmsSocial = localizedSocial.length > 0 ? localizedSocial : defaultSocial;

    const hasCmsContent = Boolean(cfg || cmsBarbers.length > 0 || cmsSocial.length > 0);

    const defaultBarberMediaBySlug = new Map(
      defaultBarbers.map((b) => [
        b.id,
        {
          portrait: b.data.portrait,
          fallback: b.data.fallback_image,
          gallery: (b.data as { gallery?: readonly RawGalleryEntry[] | null }).gallery,
        },
      ])
    );

    const fallbackGalleryBySlug = new Map(fallbackBarbers.map((b) => [b.slug, b.gallery] as const));

    const barbers: StudioBarber[] =
      cmsBarbers.length > 0
        ? cmsBarbers
            .slice()
            .sort((a, b) => (a.data.sort_order ?? 99) - (b.data.sort_order ?? 99))
            .map((entry, idx) => {
              const d = entry.data;
              const order = d.sort_order ?? idx + 1;
              const sharedMedia = defaultBarberMediaBySlug.get(entry.id);
              const slugKey = d.name.toLowerCase().replace(/\s+/g, '-');
              const fallbackImg =
                d.fallback_image ||
                sharedMedia?.fallback ||
                (slugKey.includes('eros') ? '/images/eros.jpg' : '/images/angelo.jpg');
              const cmsStaffId = (d as { staff_id?: string | null }).staff_id;
              const rawGallery =
                (d as { gallery?: readonly RawGalleryEntry[] | null }).gallery ??
                sharedMedia?.gallery;
              const localGalleryFallback =
                fallbackGalleryBySlug.get(entry.id) ?? fallbackGalleryBySlug.get(slugKey) ?? [];
              return {
                slug: entry.id,
                staffId: cmsStaffId || localBarberBySlug.get(entry.id)?.staffId,
                name: d.name,
                position: d.position || 'Barber',
                chairAccent: normalizeChairAccent(d.chair_accent, d.name, order),
                order,
                bio: d.bio || '',
                image: resolveImage(
                  (d.portrait as EmDashImageValue | null | undefined) ??
                    (sharedMedia?.portrait as EmDashImageValue | null | undefined),
                  fallbackImg,
                  d.name,
                  getPublicMediaUrl
                ),
                gallery: resolveBarberGallery(
                  rawGallery,
                  localGalleryFallback,
                  d.name,
                  getPublicMediaUrl
                ),
                services: (d.services || []).map((svc) => {
                  const rawSvc = svc as {
                    name: string;
                    duration?: string | null;
                    price: string;
                    featured?: boolean | null;
                    service_id?: string | null;
                    inquiry_on_empty?: boolean | null;
                    image?: EmDashImageValue | string | null;
                  };
                  const synced = resolveSyncedServiceMeta(entry.id, rawSvc.name);
                  const fallbackServiceImg = inferServiceFallbackImage(synced.canonicalName);
                  const resolvedSvcImage =
                    typeof rawSvc.image === 'string'
                      ? rawSvc.image || fallbackServiceImg
                      : resolveImage(
                          rawSvc.image,
                          fallbackServiceImg,
                          rawSvc.name,
                          getPublicMediaUrl
                        ).src;
                  return {
                    serviceId: rawSvc.service_id || synced.serviceId,
                    name: rawSvc.name,
                    canonicalName: synced.canonicalName,
                    duration: rawSvc.duration || '',
                    price: rawSvc.price,
                    featured: Boolean(rawSvc.featured),
                    inquiryOnEmpty:
                      typeof rawSvc.inquiry_on_empty === 'boolean'
                        ? rawSvc.inquiry_on_empty
                        : synced.inquiryOnEmpty,
                    imageUrl: resolvedSvcImage,
                  };
                }),
                edit: entry.edit,
              };
            })
        : fallbackBarbers;

    const defaultSocialMediaByOrder = new Map(
      defaultSocial.map((s) => [
        s.data.permalink,
        { image: s.data.image, fallback: s.data.fallback_image },
      ])
    );

    const socialPosts: StudioSocialPost[] =
      cmsSocial.length > 0
        ? cmsSocial
            .slice()
            .sort((a, b) => (a.data.sort_order ?? 99) - (b.data.sort_order ?? 99))
            .map((entry, idx) => {
              const d = entry.data;
              const sharedMedia = defaultSocialMediaByOrder.get(d.permalink);
              return {
                title: d.title,
                platform: d.platform === 'TikTok' ? 'TikTok' : 'Instagram',
                permalink: d.permalink,
                image: resolveImage(
                  (d.image as EmDashImageValue | null | undefined) ??
                    (sharedMedia?.image as EmDashImageValue | null | undefined),
                  d.fallback_image ||
                    sharedMedia?.fallback ||
                    fallbackSocial[idx]?.image.src ||
                    '/images/instagram-dxjdicbjld0-browser.jpg',
                  d.title,
                  getPublicMediaUrl
                ),
                order: d.sort_order ?? idx + 1,
                featured: Boolean(d.featured),
                edit: entry.edit,
              };
            })
        : fallbackSocial;

    const rawHeroImg = (cfg?.hero_image ?? sharedCfg?.hero_image) as
      EmDashImageValue | null | undefined;
    const rawHeroDark = rawHeroImg?.darkVariant ?? null;

    const lightImage = resolveImage(
      rawHeroImg,
      LIGHT_HERO_FALLBACK,
      `${localSettings.name} — Studio Bright View`,
      getPublicMediaUrl
    );
    const darkImage = resolveImage(
      rawHeroDark,
      DARK_HERO_FALLBACK,
      localSettings.ogImageAlt || `${localSettings.name} Studio in Bülach`,
      getPublicMediaUrl
    );

    return {
      locale,
      source: hasCmsContent ? 'emdash' : 'local',
      cacheHints,
      siteConfigId: cfg?.id,
      siteConfigEdit: configRes?.entry?.edit ?? deConfigRes?.entry?.edit,
      settings: {
        name: cfg?.title || cmsSettings?.title || localSettings.name,
        tagline: cfg?.tagline || tr?.tagline || cmsSettings?.tagline || localSettings.tagline,
        owner: cfg?.owner || sharedCfg?.owner || localSettings.owner,
        address: cfg?.address || sharedCfg?.address || localSettings.address,
        zipCity: cfg?.zip_city || sharedCfg?.zip_city || localSettings.zipCity,
        phone: cfg?.phone || sharedCfg?.phone || localSettings.phone,
        email: cfg?.email || sharedCfg?.email || localSettings.email,
        bookingUrl: cfg?.booking_url || sharedCfg?.booking_url || localSettings.bookingUrl,
        instagramUrl: cfg?.instagram_url || sharedCfg?.instagram_url || localSettings.instagramUrl,
        tiktokUrl: cfg?.tiktok_url || sharedCfg?.tiktok_url || localSettings.tiktokUrl,
        mapsUrl: cfg?.maps_url || sharedCfg?.maps_url || localSettings.mapsUrl,
        metaDescription: tr?.metaDescription ?? localSettings.metaDescription,
        ogDescription: tr?.metaDescription ?? localSettings.ogDescription,
        ogImageAlt: localSettings.ogImageAlt,
        twitterDescription: tr?.metaDescription ?? localSettings.twitterDescription,
      },
      hero: {
        eyebrow: cfg?.eyebrow || tr?.eyebrow || 'Bülach · Kasernenstrasse 4',
        headline: cfg?.headline || tr?.headline || localHome.headline,
        subheadline:
          cfg?.subheadline ||
          tr?.subheadline ||
          'Präzise Fades, klare Konturen, Dauerwellen und Styles — direkt im Studio in Bülach.',
        showSubheadline: Boolean(
          (cfg as { show_hero_subheadline?: boolean | null } | undefined)?.show_hero_subheadline ??
          (sharedCfg as { show_hero_subheadline?: boolean | null } | undefined)
            ?.show_hero_subheadline ??
          localHome.showSubheadline ??
          false
        ),
        image: darkImage,
        lightImage,
        darkImage,
      },
      about: {
        title: cfg?.about_title || tr?.aboutTitle || localAbout.title,
        text:
          cfg?.about_text && !LEGACY_ABOUT_TEXTS.has(cfg.about_text.trim())
            ? cfg.about_text
            : (tr?.aboutText ?? localAbout.text),
        openingHours:
          cfg?.opening_hours && cfg.opening_hours.length > 0
            ? cfg.opening_hours
            : (tr?.openingHours ?? localAbout.openingHours),
        paymentMethods:
          cfg?.payment_methods && cfg.payment_methods.length > 0
            ? cfg.payment_methods
            : (tr?.paymentMethods ?? localAbout.paymentMethods),
      },
      booking: {
        title: cfg?.booking_title || tr?.bookingTitle || localBooking.title,
        paymentNote:
          cfg?.booking_payment_note || tr?.bookingPaymentNote || localBooking.paymentNote,
        availabilityTitle:
          cfg?.booking_availability_title ||
          tr?.bookingAvailabilityTitle ||
          localBooking.availabilityTitle,
        availabilityText:
          cfg?.booking_availability_text ||
          tr?.bookingAvailabilityText ||
          localBooking.availabilityText,
        cancellationTitle:
          cfg?.booking_cancellation_title ||
          tr?.bookingCancellationTitle ||
          localBooking.cancellationTitle,
        cancellationText:
          cfg?.booking_cancellation_text ||
          tr?.bookingCancellationText ||
          localBooking.cancellationText,
        ctaLabel: cfg?.booking_cta_label || tr?.bookingCtaLabel || localBooking.ctaLabel,
        cancelLabel:
          cfg?.booking_cancel_label || tr?.bookingCancelLabel || localBooking.cancelLabel,
      },
      parking: {
        title: cfg?.parking_title || tr?.parkingTitle || localParking.title,
        entrance: cfg?.parking_entrance || tr?.parkingEntrance || localParking.entrance,
        parking: cfg?.parking_info || tr?.parkingInfo || localParking.parking,
        transit: cfg?.parking_transit || tr?.parkingTransit || localParking.transit,
        image: resolveImage(
          (cfg?.parking_image ?? sharedCfg?.parking_image) as EmDashImageValue | null | undefined,
          localParking.image || '/images/parkplatz.jpg',
          'Parkplatz vor dem Gebäude an der Kasernenstrasse 4',
          getPublicMediaUrl
        ),
        mapImage: resolveImage(
          (cfg?.location_map_image ?? sharedCfg?.location_map_image) as
            EmDashImageValue | null | undefined,
          '/images/location-map.jpg',
          `Standortkarte von ${localSettings.name} in Bülach`,
          getPublicMediaUrl
        ),
      },
      barbers,
      socialPosts,
    };
  } catch {
    const lightImage = resolveImage(
      null,
      LIGHT_HERO_FALLBACK,
      `${localSettings.name} — Studio Bright View`,
      getPublicMediaUrl
    );
    const darkImage = resolveImage(
      null,
      DARK_HERO_FALLBACK,
      localSettings.ogImageAlt || `${localSettings.name} Studio in Bülach`,
      getPublicMediaUrl
    );

    return {
      locale,
      source: 'local',
      cacheHints: [],
      settings: {
        name: localSettings.name,
        tagline: tr?.tagline ?? localSettings.tagline,
        owner: localSettings.owner,
        address: localSettings.address,
        zipCity: localSettings.zipCity,
        phone: localSettings.phone,
        email: localSettings.email,
        bookingUrl: localSettings.bookingUrl,
        instagramUrl: localSettings.instagramUrl,
        tiktokUrl: localSettings.tiktokUrl,
        mapsUrl: localSettings.mapsUrl,
        metaDescription: tr?.metaDescription ?? localSettings.metaDescription,
        ogDescription: tr?.metaDescription ?? localSettings.ogDescription,
        ogImageAlt: localSettings.ogImageAlt,
        twitterDescription: tr?.metaDescription ?? localSettings.twitterDescription,
      },
      hero: {
        eyebrow: tr?.eyebrow ?? 'Bülach · Kasernenstrasse 4',
        headline: tr?.headline ?? localHome.headline,
        subheadline:
          tr?.subheadline ??
          'Präzise Fades, klare Konturen, Dauerwellen und Styles — direkt im Studio in Bülach.',
        showSubheadline: Boolean(localHome.showSubheadline ?? false),
        image: darkImage,
        lightImage,
        darkImage,
      },
      about: {
        title: tr?.aboutTitle ?? localAbout.title,
        text: tr?.aboutText ?? localAbout.text,
        openingHours: tr?.openingHours ?? localAbout.openingHours,
        paymentMethods: tr?.paymentMethods ?? localAbout.paymentMethods,
      },
      booking: {
        title: tr?.bookingTitle ?? localBooking.title,
        paymentNote: tr?.bookingPaymentNote ?? localBooking.paymentNote,
        availabilityTitle: tr?.bookingAvailabilityTitle ?? localBooking.availabilityTitle,
        availabilityText: tr?.bookingAvailabilityText ?? localBooking.availabilityText,
        cancellationTitle: tr?.bookingCancellationTitle ?? localBooking.cancellationTitle,
        cancellationText: tr?.bookingCancellationText ?? localBooking.cancellationText,
        ctaLabel: tr?.bookingCtaLabel ?? localBooking.ctaLabel,
        cancelLabel: tr?.bookingCancelLabel ?? localBooking.cancelLabel,
      },
      parking: {
        title: tr?.parkingTitle ?? localParking.title,
        entrance: tr?.parkingEntrance ?? localParking.entrance,
        parking: tr?.parkingInfo ?? localParking.parking,
        transit: tr?.parkingTransit ?? localParking.transit,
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

export async function loadLegalPage(
  slug: 'impressum' | 'datenschutz',
  locale: SiteLocale = DEFAULT_LOCALE
): Promise<LegalPageData> {
  const tr = LOCAL_FALLBACK_TRANSLATIONS[locale];
  const localEntry =
    slug === 'impressum'
      ? await getEntry('impressum', 'impressum')
      : await getEntry('datenschutz', 'datenschutz');

  try {
    let res = await getEmDashEntry('pages', slug, { locale }).catch(() => null);
    if (!res?.entry && locale !== DEFAULT_LOCALE) {
      res = await getEmDashEntry('pages', slug, { locale: DEFAULT_LOCALE }).catch(() => null);
    }

    if (res?.entry) {
      return {
        locale,
        source: 'emdash',
        title: res.entry.data.title || tr?.legalTitles[slug] || localEntry?.data.title || slug,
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
      locale,
      source: 'local',
      title: tr?.legalTitles[slug] || localEntry?.data.title || slug,
      localEntry,
      cacheHint: res?.cacheHint,
    };
  } catch {
    return {
      locale,
      source: 'local',
      title: tr?.legalTitles[slug] || localEntry?.data.title || slug,
      localEntry,
    };
  }
}
