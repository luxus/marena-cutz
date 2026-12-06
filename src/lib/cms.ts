import { getCollection } from 'astro:content';
import {
  getEmDashCollection,
  getEmDashEntry,
  getSiteSettingsWithCacheHint,
  type CacheHint,
  type EditProxy,
  type PortableTextBlock,
} from 'emdash';
import type { Page } from '../../emdash-env';
import {
  collectInquiryServiceTargets,
  inferChairAccent,
  inferServiceFallbackImage,
  isValidImageValue,
  normalizeChairAccent,
  resolveHeroImages,
  resolveImage,
  stripLocalePrefix,
  type BarberGalleryItem,
  type BarberServiceRow,
  type ChairAccent,
  type EmDashImageValue,
  type InquiryTargets,
  type ResolvedImageRef,
} from './cms-helpers';
import { DEFAULT_LOCALE, type SiteLocale } from './i18n';

export {
  collectInquiryServiceTargets,
  type BarberGalleryItem,
  type BarberServiceRow,
  type ChairAccent,
  type EmDashImageValue,
  type InquiryTargets,
  type ResolvedImageRef,
};

export interface OpeningHourRow {
  day: string;
  hours: string;
}

export interface PaymentMethodRow {
  name: string;
  enabled?: boolean | null;
}

export interface StudioBarber {
  slug: string;
  staffId?: string;
  name: string;
  position: string;
  chairAccent: ChairAccent;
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
  reviews: {
    rating: number;
    count: number;
    url: string;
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
  cacheHint?: CacheHint;
}

const DEFAULT_SITE_DEFAULTS = {
  name: 'Marena Cutz',
  tagline: 'Modern Barber',
  owner: 'Angelo Marena',
  address: 'Kasernenstrasse 4',
  zipCity: '8180 Bülach',
  phone: '+41799104725',
  email: 'marenacutz@gmail.com',
  bookingUrl:
    'https://one.localsearch.ch/site/marenacutz/online-scheduling?utm_source=ig&utm_medium=social&utm_content=link_in_bio',
  instagramUrl: 'https://www.instagram.com/marenacutz/',
  tiktokUrl: 'https://www.tiktok.com/@marenacutz',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Marena+Cutz+Kasernenstrasse+4+8180+Bülach',
  googleRating: 5.0,
  googleReviewCount: 46,
  metaDescription:
    'Marena Cutz – Barber in Bülach. Haarschnitte, Fades & Bartpflege. Jetzt Termin online buchen.',
  ogDescription:
    'Marena Cutz – Modern Barber in Bülach. Präzise Schnitte, saubere Fades und Bartpflege. Termin online buchen.',
  ogImageAlt: 'Modern interior of Marena Cutz barber shop in Bülach with clean styling stations',
  twitterDescription:
    'Marena Cutz – Barber in Bülach. Clean Cuts, Sharp Fades. Termin online buchen.',
  headline: 'Clean cuts. Sharp fades.',
  aboutTitle: 'Über uns',
  aboutText:
    'Marena Cutz öffnete 2025 an der Kasernenstrasse 4 in Bülach seine Türen — gestartet mit einem Stuhl und dem Anspruch, jeden Cut sauber auf den Punkt zu bringen. Bereits im Herbst 2025 stiess der erste Angestellte zum Studio, und im Sommer 2026 folgte mit Eros die nächste Verstärkung fürs Team.',
  openingHours: [
    { day: 'Montag', hours: 'Geschlossen' },
    { day: 'Dienstag', hours: '09:00–19:00' },
    { day: 'Mittwoch', hours: '09:00–19:00' },
    { day: 'Donnerstag', hours: '09:00–19:00' },
    { day: 'Freitag', hours: '09:00–19:00' },
    { day: 'Samstag', hours: '09:00–16:00' },
    { day: 'Sonntag', hours: 'Geschlossen' },
  ] satisfies OpeningHourRow[],
  paymentMethods: [
    { name: 'TWINT', enabled: false },
    { name: 'Bar', enabled: true },
  ] satisfies PaymentMethodRow[],
  bookingTitle: 'Wichtige Hinweise zur Terminbuchung',
  bookingPaymentNote: 'Nur Barzahlung möglich',
  bookingAvailabilityTitle: 'Termine & Walk-ins',
  bookingAvailabilityText:
    'Alle Termine sind online direkt buchbar — 3 Wochen im Voraus, jederzeit einsehbar. Walk-ins sind leider nur sehr begrenzt möglich, daher empfehlen wir dringend eine Terminbuchung.',
  bookingCancellationTitle: 'Terminvereinbarungen',
  bookingCancellationText:
    'Bei Nicht-Erscheinen oder Verspätung von mehr als 10 Minuten wird der Termin in Rechnung gestellt. Bitte sage Termine mindestens 24 Stunden im Voraus ab, damit andere Kunden nachrücken können.',
  bookingCtaLabel: 'Ich habe verstanden — Termin buchen',
  bookingCancelLabel: 'Abbrechen',
  parkingTitle: 'Hinweise zur Anfahrt & Parken',
  parkingEntrance:
    'Der Eingang befindet sich direkt an der Kasernenstrasse 4. Das Klingelschild trägt den Namen Marena Cutz.',
  parkingInfo:
    'Direkt vor dem Gebäude stehen 3 kostenlose Kurzparkplätze zur Verfügung. Weitere kostenpflichtige Parkplätze sind in der direkten Umgebung verfügbar.',
  parkingTransit: 'Bahnhof Bülach — ca. 10 Minuten zu Fuss.',
};

const DEFAULT_SOCIAL_POSTS: ReadonlyArray<{
  title: string;
  platform: 'Instagram' | 'TikTok';
  permalink: string;
  fallbackImage: string;
  order: number;
  featured: boolean;
}> = [
  {
    title: 'Clean Crop Fade — Instagram Cut',
    platform: 'Instagram',
    permalink: 'https://www.instagram.com/p/DXjDIcbjLd0/',
    fallbackImage: '/images/instagram-dxjdicbjld0-browser.jpg',
    order: 1,
    featured: true,
  },
  {
    title: 'Sharp Taper Fade — TikTok Clip',
    platform: 'TikTok',
    permalink: 'https://www.tiktok.com/@marenacutz/video/7559314663998278934',
    fallbackImage: '/images/tiktok-7559314663998278934.jpg',
    order: 2,
    featured: false,
  },
  {
    title: 'Textured Cut & Styling — Instagram Reel',
    platform: 'Instagram',
    permalink: 'https://www.instagram.com/reel/DXw-HmiMrPk/',
    fallbackImage: '/images/instagram-dxwhmimrpk-browser.jpg',
    order: 3,
    featured: false,
  },
  {
    title: 'Blonde Strähnen & Taper — TikTok Clip',
    platform: 'TikTok',
    permalink: 'https://www.tiktok.com/@marenacutz/video/7573325880508927254',
    fallbackImage: '/images/tiktok-7573325880508927254.jpg',
    order: 4,
    featured: false,
  },
  {
    title: 'Dauerwelle Inspiration — Instagram Reel',
    platform: 'Instagram',
    permalink: 'https://www.instagram.com/reel/DXBxNZ7jEFD/',
    fallbackImage: '/images/instagram-dxbxnz7jefd-browser.jpg',
    order: 5,
    featured: false,
  },
  {
    title: 'Textured Flow & Scissor Cut — TikTok Clip',
    platform: 'TikTok',
    permalink: 'https://www.tiktok.com/@marenacutz/video/7592735864283827478',
    fallbackImage: '/images/tiktok-7592735864283827478.jpg',
    order: 6,
    featured: false,
  },
];

function buildDefaultSocialPosts(
  getPublicMediaUrl?: (storageKey: string) => string
): StudioSocialPost[] {
  return DEFAULT_SOCIAL_POSTS.map((item) => ({
    title: item.title,
    platform: item.platform,
    permalink: item.permalink,
    image: resolveImage(null, item.fallbackImage, item.title, getPublicMediaUrl),
    order: item.order,
    featured: item.featured,
  }));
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

  const localBarbersEntries = await getCollection('barbers');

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

  const fallbackGalleryBySlug = new Map(
    localBarbersEntries
      .map((entry) => entry.data)
      .filter((b) => b.enabled !== false)
      .map((b) => [
        b.name.toLowerCase().replace(/\s+/g, '-'),
        (b.gallery || []).map((g) => ({
          src: g.image,
          alt: g.caption ? `${b.name} — ${g.caption}` : b.name,
          caption: g.caption || undefined,
        })) satisfies BarberGalleryItem[],
      ])
  );

  function buildFallbackBarbers(): StudioBarber[] {
    return localBarbersEntries
      .map((entry) => entry.data)
      .filter((b) => b.enabled !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((b, idx) => {
        const slug = b.name.toLowerCase().replace(/\s+/g, '-');
        return {
          slug,
          staffId: b.staffId,
          name: b.name,
          position: (tr?.barberPositions[b.position || 'Barber'] ?? b.position) || 'Barber',
          chairAccent: inferChairAccent(b.name, b.order || idx + 1),
          order: b.order || idx + 1,
          bio: tr?.barberBios[slug] ?? b.about ?? '',
          image: resolveImage(null, b.image || '/images/angelo.jpg', b.name, getPublicMediaUrl),
          gallery: fallbackGalleryBySlug.get(slug) ?? [],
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
  }

  const cacheHints: CacheHint[] = [];

  try {
    const queryLoc = locale;
    const [cmsSettingsRes, configRes, initialBarbersRes, socialRes] = await Promise.all([
      getSiteSettingsWithCacheHint().catch(() => null),
      getEmDashEntry('site_config', 'main', { locale: queryLoc }).catch(() => null),
      getEmDashCollection('barbers', { status: 'published', locale: queryLoc, limit: 20 }).catch(
        () => null
      ),
      getEmDashCollection('social_posts', {
        status: 'published',
        locale: DEFAULT_LOCALE,
        limit: 24,
      }).catch(() => null),
    ]);

    let barbersRes = initialBarbersRes;
    if ((barbersRes?.entries.length ?? 0) === 0 && queryLoc !== DEFAULT_LOCALE) {
      barbersRes = await getEmDashCollection('barbers', {
        status: 'published',
        locale: DEFAULT_LOCALE,
        limit: 20,
      }).catch(() => null);
    }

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
              const bareSlug = d.slug || stripLocalePrefix(entry.id);
              const order = d.sort_order ?? idx + 1;
              const nameSlug = d.name.toLowerCase().replace(/\s+/g, '-');
              const fallbackImg =
                d.fallback_image ||
                (bareSlug.includes('eros') || nameSlug.includes('eros')
                  ? '/images/eros.jpg'
                  : '/images/angelo.jpg');
              const localGalleryFallback =
                fallbackGalleryBySlug.get(bareSlug) ?? fallbackGalleryBySlug.get(nameSlug) ?? [];
              return {
                slug: bareSlug,
                staffId: d.staff_id || localBarberBySlug.get(bareSlug)?.staffId,
                name: d.name,
                position: d.position || 'Barber',
                chairAccent: normalizeChairAccent(d.chair_accent, d.name, order),
                order,
                bio: d.bio || '',
                image: resolveImage(d.portrait, fallbackImg, d.name, getPublicMediaUrl),
                gallery: resolveBarberGallery(
                  d.gallery,
                  localGalleryFallback,
                  d.name,
                  getPublicMediaUrl
                ),
                services: (d.services || []).map((rawSvc) => {
                  const synced = resolveSyncedServiceMeta(bareSlug, rawSvc.name);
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
        : buildFallbackBarbers();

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
                  d.fallback_image ||
                    DEFAULT_SOCIAL_POSTS[idx]?.fallbackImage ||
                    '/images/instagram-dxjdicbjld0-browser.jpg',
                  d.title,
                  getPublicMediaUrl
                ),
                order: d.sort_order ?? idx + 1,
                featured: Boolean(d.featured),
                edit: entry.edit,
              };
            })
        : buildDefaultSocialPosts(getPublicMediaUrl);

    const studioName = cfg?.title || cmsSettings?.title || DEFAULT_SITE_DEFAULTS.name;
    const { lightImage, darkImage } = resolveHeroImages(
      cfg?.hero_image,
      studioName,
      DEFAULT_SITE_DEFAULTS.ogImageAlt || `${studioName} Studio in Bülach`,
      getPublicMediaUrl
    );

    return {
      locale,
      source: hasCmsContent ? 'emdash' : 'local',
      cacheHints,
      siteConfigId: cfg?.id,
      siteConfigEdit: configRes?.entry?.edit,
      settings: {
        name: studioName,
        tagline:
          cfg?.tagline || tr?.tagline || cmsSettings?.tagline || DEFAULT_SITE_DEFAULTS.tagline,
        owner: cfg?.owner || DEFAULT_SITE_DEFAULTS.owner,
        address: cfg?.address || DEFAULT_SITE_DEFAULTS.address,
        zipCity: cfg?.zip_city || DEFAULT_SITE_DEFAULTS.zipCity,
        phone: cfg?.phone || DEFAULT_SITE_DEFAULTS.phone,
        email: cfg?.email || DEFAULT_SITE_DEFAULTS.email,
        bookingUrl: cfg?.booking_url || DEFAULT_SITE_DEFAULTS.bookingUrl,
        instagramUrl: cfg?.instagram_url || DEFAULT_SITE_DEFAULTS.instagramUrl,
        tiktokUrl: cfg?.tiktok_url || DEFAULT_SITE_DEFAULTS.tiktokUrl,
        mapsUrl: cfg?.maps_url || DEFAULT_SITE_DEFAULTS.mapsUrl,
        metaDescription: tr?.metaDescription ?? DEFAULT_SITE_DEFAULTS.metaDescription,
        ogDescription: tr?.metaDescription ?? DEFAULT_SITE_DEFAULTS.ogDescription,
        ogImageAlt: DEFAULT_SITE_DEFAULTS.ogImageAlt,
        twitterDescription: tr?.metaDescription ?? DEFAULT_SITE_DEFAULTS.twitterDescription,
      },
      hero: {
        eyebrow: cfg?.eyebrow || tr?.eyebrow || 'Bülach · Kasernenstrasse 4',
        headline: cfg?.headline || tr?.headline || DEFAULT_SITE_DEFAULTS.headline,
        subheadline:
          cfg?.subheadline ||
          tr?.subheadline ||
          'Präzise Fades, klare Konturen, Dauerwellen und Styles — direkt im Studio in Bülach.',
        showSubheadline: Boolean(cfg?.show_hero_subheadline ?? false),
        lightImage,
        darkImage,
      },
      about: {
        title: cfg?.about_title || tr?.aboutTitle || DEFAULT_SITE_DEFAULTS.aboutTitle,
        text:
          cfg?.about_text && !LEGACY_ABOUT_TEXTS.has(cfg.about_text.trim())
            ? cfg.about_text
            : (tr?.aboutText ?? DEFAULT_SITE_DEFAULTS.aboutText),
        openingHours:
          cfg?.opening_hours && cfg.opening_hours.length > 0
            ? cfg.opening_hours
            : (tr?.openingHours ?? DEFAULT_SITE_DEFAULTS.openingHours),
        paymentMethods:
          cfg?.payment_methods && cfg.payment_methods.length > 0
            ? cfg.payment_methods
            : (tr?.paymentMethods ?? DEFAULT_SITE_DEFAULTS.paymentMethods),
      },
      booking: {
        title: cfg?.booking_title || tr?.bookingTitle || DEFAULT_SITE_DEFAULTS.bookingTitle,
        paymentNote:
          cfg?.booking_payment_note ||
          tr?.bookingPaymentNote ||
          DEFAULT_SITE_DEFAULTS.bookingPaymentNote,
        availabilityTitle:
          cfg?.booking_availability_title ||
          tr?.bookingAvailabilityTitle ||
          DEFAULT_SITE_DEFAULTS.bookingAvailabilityTitle,
        availabilityText:
          cfg?.booking_availability_text ||
          tr?.bookingAvailabilityText ||
          DEFAULT_SITE_DEFAULTS.bookingAvailabilityText,
        cancellationTitle:
          cfg?.booking_cancellation_title ||
          tr?.bookingCancellationTitle ||
          DEFAULT_SITE_DEFAULTS.bookingCancellationTitle,
        cancellationText:
          cfg?.booking_cancellation_text ||
          tr?.bookingCancellationText ||
          DEFAULT_SITE_DEFAULTS.bookingCancellationText,
        ctaLabel:
          cfg?.booking_cta_label || tr?.bookingCtaLabel || DEFAULT_SITE_DEFAULTS.bookingCtaLabel,
        cancelLabel:
          cfg?.booking_cancel_label ||
          tr?.bookingCancelLabel ||
          DEFAULT_SITE_DEFAULTS.bookingCancelLabel,
      },
      parking: {
        title: cfg?.parking_title || tr?.parkingTitle || DEFAULT_SITE_DEFAULTS.parkingTitle,
        entrance:
          cfg?.parking_entrance || tr?.parkingEntrance || DEFAULT_SITE_DEFAULTS.parkingEntrance,
        parking: cfg?.parking_info || tr?.parkingInfo || DEFAULT_SITE_DEFAULTS.parkingInfo,
        transit: cfg?.parking_transit || tr?.parkingTransit || DEFAULT_SITE_DEFAULTS.parkingTransit,
        image: resolveImage(
          cfg?.parking_image,
          '/images/parkplatz.jpg',
          'Parkplatz vor dem Gebäude an der Kasernenstrasse 4',
          getPublicMediaUrl
        ),
        mapImage: resolveImage(
          cfg?.location_map_image,
          '/images/location-map.jpg',
          `Standortkarte von ${studioName} in Bülach`,
          getPublicMediaUrl
        ),
      },
      reviews: {
        rating:
          typeof cfg?.google_rating === 'number' && Number.isFinite(cfg.google_rating)
            ? cfg.google_rating
            : DEFAULT_SITE_DEFAULTS.googleRating,
        count:
          typeof cfg?.google_review_count === 'number' && Number.isFinite(cfg.google_review_count)
            ? Math.round(cfg.google_review_count)
            : DEFAULT_SITE_DEFAULTS.googleReviewCount,
        url: cfg?.google_reviews_url || cfg?.maps_url || DEFAULT_SITE_DEFAULTS.mapsUrl,
      },
      barbers,
      socialPosts,
    };
  } catch {
    const { lightImage, darkImage } = resolveHeroImages(
      null,
      DEFAULT_SITE_DEFAULTS.name,
      DEFAULT_SITE_DEFAULTS.ogImageAlt || `${DEFAULT_SITE_DEFAULTS.name} Studio in Bülach`,
      getPublicMediaUrl
    );

    return {
      locale,
      source: 'local',
      cacheHints: [],
      settings: {
        name: DEFAULT_SITE_DEFAULTS.name,
        tagline: tr?.tagline ?? DEFAULT_SITE_DEFAULTS.tagline,
        owner: DEFAULT_SITE_DEFAULTS.owner,
        address: DEFAULT_SITE_DEFAULTS.address,
        zipCity: DEFAULT_SITE_DEFAULTS.zipCity,
        phone: DEFAULT_SITE_DEFAULTS.phone,
        email: DEFAULT_SITE_DEFAULTS.email,
        bookingUrl: DEFAULT_SITE_DEFAULTS.bookingUrl,
        instagramUrl: DEFAULT_SITE_DEFAULTS.instagramUrl,
        tiktokUrl: DEFAULT_SITE_DEFAULTS.tiktokUrl,
        mapsUrl: DEFAULT_SITE_DEFAULTS.mapsUrl,
        metaDescription: tr?.metaDescription ?? DEFAULT_SITE_DEFAULTS.metaDescription,
        ogDescription: tr?.metaDescription ?? DEFAULT_SITE_DEFAULTS.ogDescription,
        ogImageAlt: DEFAULT_SITE_DEFAULTS.ogImageAlt,
        twitterDescription: tr?.metaDescription ?? DEFAULT_SITE_DEFAULTS.twitterDescription,
      },
      hero: {
        eyebrow: tr?.eyebrow ?? 'Bülach · Kasernenstrasse 4',
        headline: tr?.headline ?? DEFAULT_SITE_DEFAULTS.headline,
        subheadline:
          tr?.subheadline ??
          'Präzise Fades, klare Konturen, Dauerwellen und Styles — direkt im Studio in Bülach.',
        showSubheadline: false,
        lightImage,
        darkImage,
      },
      about: {
        title: tr?.aboutTitle ?? DEFAULT_SITE_DEFAULTS.aboutTitle,
        text: tr?.aboutText ?? DEFAULT_SITE_DEFAULTS.aboutText,
        openingHours: tr?.openingHours ?? DEFAULT_SITE_DEFAULTS.openingHours,
        paymentMethods: tr?.paymentMethods ?? DEFAULT_SITE_DEFAULTS.paymentMethods,
      },
      booking: {
        title: tr?.bookingTitle ?? DEFAULT_SITE_DEFAULTS.bookingTitle,
        paymentNote: tr?.bookingPaymentNote ?? DEFAULT_SITE_DEFAULTS.bookingPaymentNote,
        availabilityTitle:
          tr?.bookingAvailabilityTitle ?? DEFAULT_SITE_DEFAULTS.bookingAvailabilityTitle,
        availabilityText:
          tr?.bookingAvailabilityText ?? DEFAULT_SITE_DEFAULTS.bookingAvailabilityText,
        cancellationTitle:
          tr?.bookingCancellationTitle ?? DEFAULT_SITE_DEFAULTS.bookingCancellationTitle,
        cancellationText:
          tr?.bookingCancellationText ?? DEFAULT_SITE_DEFAULTS.bookingCancellationText,
        ctaLabel: tr?.bookingCtaLabel ?? DEFAULT_SITE_DEFAULTS.bookingCtaLabel,
        cancelLabel: tr?.bookingCancelLabel ?? DEFAULT_SITE_DEFAULTS.bookingCancelLabel,
      },
      parking: {
        title: tr?.parkingTitle ?? DEFAULT_SITE_DEFAULTS.parkingTitle,
        entrance: tr?.parkingEntrance ?? DEFAULT_SITE_DEFAULTS.parkingEntrance,
        parking: tr?.parkingInfo ?? DEFAULT_SITE_DEFAULTS.parkingInfo,
        transit: tr?.parkingTransit ?? DEFAULT_SITE_DEFAULTS.parkingTransit,
        image: resolveImage(
          null,
          '/images/parkplatz.jpg',
          'Parkplatz vor dem Gebäude an der Kasernenstrasse 4',
          getPublicMediaUrl
        ),
        mapImage: resolveImage(
          null,
          '/images/location-map.jpg',
          `Standortkarte von ${DEFAULT_SITE_DEFAULTS.name} in Bülach`,
          getPublicMediaUrl
        ),
      },
      reviews: {
        rating: DEFAULT_SITE_DEFAULTS.googleRating,
        count: DEFAULT_SITE_DEFAULTS.googleReviewCount,
        url: DEFAULT_SITE_DEFAULTS.mapsUrl,
      },
      barbers: buildFallbackBarbers(),
      socialPosts: buildDefaultSocialPosts(getPublicMediaUrl),
    };
  }
}

export async function loadLegalPage(
  slug: 'impressum' | 'datenschutz',
  locale: SiteLocale = DEFAULT_LOCALE
): Promise<LegalPageData> {
  const tr = LOCAL_FALLBACK_TRANSLATIONS[locale];
  const fallbackTitle =
    tr?.legalTitles[slug] || (slug === 'impressum' ? 'Impressum' : 'Datenschutz');

  try {
    let res = await getEmDashEntry('pages', slug, { locale }).catch(() => null);
    if (!res?.entry && locale !== DEFAULT_LOCALE) {
      res = await getEmDashEntry('pages', slug, { locale: DEFAULT_LOCALE }).catch(() => null);
    }
    if (res?.entry) {
      return {
        locale,
        source: 'emdash',
        title: res.entry.data.title || fallbackTitle,
        portableText: res.entry.data.content,
        pageEntry: {
          id: res.entry.data.id,
          data: res.entry.data,
          edit: res.entry.edit,
        },
        cacheHint: res.cacheHint,
      };
    }
    return {
      locale,
      source: 'local',
      title: fallbackTitle,
      cacheHint: res?.cacheHint,
    };
  } catch {
    return {
      locale,
      source: 'local',
      title: fallbackTitle,
    };
  }
}
