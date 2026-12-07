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

export type ChairAccent = 'orange' | 'teal' | 'pink';

export interface BarberServiceRow {
  serviceId?: string;
  name: string;
  canonicalName?: string;
  duration?: string;
  price: string;
  description?: string;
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

export interface InquiryTargets {
  ids: string[];
  names: string[];
}

export interface InquiryTargetBarberInput {
  slug: string;
  services: readonly BarberServiceRow[];
}

export function stripLocalePrefix(id: string): string {
  return id.replace(/^(?:de|en|fr|it)\//, '');
}

export function collectInquiryServiceTargets(
  barbers: readonly InquiryTargetBarberInput[]
): InquiryTargets & {
  byBarber: Record<string, InquiryTargets>;
} {
  const ids = new Set<string>();
  const names = new Set<string>();
  const byBarber: Record<string, InquiryTargets> = {};
  for (const barber of barbers) {
    const bIds = new Set<string>();
    const bNames = new Set<string>();
    for (const svc of barber.services) {
      if (!svc.inquiryOnEmpty) continue;
      if (svc.serviceId) {
        ids.add(svc.serviceId);
        bIds.add(svc.serviceId);
      }
      if (svc.canonicalName) {
        const lower = svc.canonicalName.trim().toLowerCase();
        names.add(lower);
        bNames.add(lower);
      }
      if (svc.name) {
        const lower = svc.name.trim().toLowerCase();
        names.add(lower);
        bNames.add(lower);
      }
    }
    byBarber[barber.slug] = { ids: Array.from(bIds), names: Array.from(bNames) };
  }
  return { ids: Array.from(ids), names: Array.from(names), byBarber };
}

export function isValidImageValue(
  val: EmDashImageValue | null | undefined
): val is EmDashImageValue {
  return Boolean(val && typeof val === 'object' && (val.src || val.id));
}

export function normalizeLocalFallbackSrc(src: string): string {
  if (
    src.startsWith('/images/') &&
    !/\/og-hero\.jpe?g$/i.test(src) &&
    /\.(?:png|jpe?g)$/i.test(src)
  ) {
    return src.replace(/\.(?:png|jpe?g)$/i, '.webp');
  }
  return src;
}

export function resolveImage(
  cmsImage: EmDashImageValue | null | undefined,
  fallbackSrc: string,
  fallbackAlt: string,
  getPublicMediaUrl?: (storageKey: string) => string
): ResolvedImageRef {
  const safeFallback = normalizeLocalFallbackSrc(fallbackSrc);
  if (isValidImageValue(cmsImage)) {
    const storageKey =
      typeof cmsImage.meta?.storageKey === 'string' ? cmsImage.meta.storageKey : undefined;
    const resolvedSrc =
      cmsImage.src ||
      (storageKey && getPublicMediaUrl ? getPublicMediaUrl(storageKey) : undefined) ||
      (cmsImage.id ? `/_emdash/api/media/file/${cmsImage.id}` : safeFallback);

    return {
      src: normalizeLocalFallbackSrc(resolvedSrc || safeFallback),
      alt: cmsImage.alt || fallbackAlt,
      cmsImage,
    };
  }

  return {
    src: safeFallback,
    alt: fallbackAlt,
    cmsImage: null,
  };
}

export const DARK_HERO_FALLBACK = '/images/salon-hero-new.webp';
export const LIGHT_HERO_FALLBACK = '/images/about-salon-hero.webp';

export function resolveHeroImages(
  rawHeroImg: EmDashImageValue | null | undefined,
  studioName: string,
  darkFallbackAlt: string,
  getPublicMediaUrl?: (storageKey: string) => string
): { lightImage: ResolvedImageRef; darkImage: ResolvedImageRef } {
  // If an editor uploads a single hero_image without a separate darkVariant,
  // show that uploaded photo in dark mode too rather than falling back to the static asset.
  const rawHeroDark =
    rawHeroImg?.darkVariant ?? (isValidImageValue(rawHeroImg) ? rawHeroImg : null);
  return {
    lightImage: resolveImage(
      rawHeroImg,
      LIGHT_HERO_FALLBACK,
      `${studioName} — Studio Bright View`,
      getPublicMediaUrl
    ),
    darkImage: resolveImage(rawHeroDark, DARK_HERO_FALLBACK, darkFallbackAlt, getPublicMediaUrl),
  };
}

export function inferChairAccent(name: string, order: number): ChairAccent {
  const lower = name.toLowerCase();
  if (lower.includes('angelo')) return 'teal';
  if (lower.includes('eros')) return 'orange';
  const accents: ChairAccent[] = ['teal', 'orange', 'pink'];
  return accents[Math.abs(order - 1) % accents.length] ?? 'teal';
}

export function normalizeChairAccent(
  raw: string | null | undefined,
  name: string,
  order: number
): ChairAccent {
  if (raw === 'orange' || raw === 'teal' || raw === 'pink') return raw;
  return inferChairAccent(name, order);
}

export function inferServiceFallbackImage(canonicalName: string): string {
  const lower = canonicalName.toLowerCase();
  if (lower.includes('dauerwelle') || lower.includes('perm')) {
    return '/images/instagram-dxbxnz7jefd-browser.webp';
  }
  if (lower.includes('blond') || lower.includes('strähnen')) {
    return '/images/tiktok-7573325880508927254.webp';
  }
  if (lower.includes('bart') || lower.includes('beard')) {
    return '/images/instagram-dxjdicbjld0-browser.webp';
  }
  if (
    lower.includes('15') ||
    lower.includes('15j') ||
    lower.includes('15 yrs') ||
    lower.includes('15 ans') ||
    lower.includes('15 anni')
  ) {
    return '/images/tiktok-7592735864283827478.webp';
  }
  return '/images/tiktok-7559314663998278934.webp';
}

export interface MergedPriceBarber {
  slug: string;
  name: string;
  position: string;
  chairAccent: ChairAccent;
  nameEdit?: Record<string, unknown>;
  positionEdit?: Record<string, unknown>;
}

export interface MergedPriceOffer {
  barberSlug: string;
  barberName: string;
  staffId?: string;
  chairAccent: ChairAccent;
  serviceId?: string;
  canonicalName: string;
  duration?: string;
  price: string;
  featured?: boolean;
  inquiryOnEmpty?: boolean;
  imageUrl?: string;
}

export interface MergedPriceRow {
  key: string;
  name: string;
  canonicalName: string;
  durationLabel: string;
  description: string;
  featured: boolean;
  imageUrl?: string;
  offers: MergedPriceOffer[];
}

const SERVICE_DESCRIPTION_COPY: Record<
  SiteLocale,
  {
    cut: string;
    chinBeard: string;
    fullBeardCut: string;
    beardCut: string;
    beardFade: string;
    youth: string;
    highlights: string;
    perm: string;
    fullBlonde: string;
    fallback: string;
  }
> = {
  de: {
    cut: 'Präziser Haarschnitt mit sauberem Skin- oder Taper-Fade, klarer Kontur und Styling nach Wunsch.',
    chinBeard:
      'Typgerechter Haarschnitt mit Fade nach Wahl inklusive sauber definierter Kinnbart-Linie.',
    fullBeardCut:
      'Kompletter Haarschnitt mit sauberem Übergang sowie präziser Vollbart-Rasur, Kontur und Pflege.',
    beardCut:
      'Sauberer Haarschnitt nach Wahl inklusive präziser Bartform, Konturen und Pflegefinish.',
    beardFade: 'Präzises Trimmen, nahtloser Übergang an den Wangen und gestochen scharfe Konturen.',
    youth: 'Sauberer Haarschnitt für Kinder und Jugendliche bis 15 Jahre mit klaren Übergängen.',
    highlights:
      'Individuelle blonde Akzente oder Strähnen inklusive präzisem Haarschnitt und Finish.',
    perm: 'Natürliche Locken oder definierte Textur für das Oberhaar inklusive abgestimmtem Haarschnitt.',
    fullBlonde:
      'Komplette Blondierung auf Wunschton inklusive Pflege und präzisem Styling im Studio.',
    fallback: 'Individuelle Beratung, präzise Schnitttechnik und sauberes Finish direkt im Studio.',
  },
  en: {
    cut: 'Precision haircut with a clean skin or taper fade, sharp outlines and styling tailored to you.',
    chinBeard: 'Tailored haircut with your choice of fade including crisp chin beard shaping.',
    fullBeardCut: 'Full haircut and seamless fade paired with complete beard sculpting and trim.',
    beardCut: 'Tailored haircut with seamless fade plus sharp beard shaping and line work.',
    beardFade: 'Clean beard trim with seamless cheek fade blending and sharp razor lines.',
    youth: 'Clean, age-appropriate haircut and fade for kids and teens up to 15 years.',
    highlights: 'Custom blonde highlights combined with a precision haircut and clean fade finish.',
    perm: 'Defined curls or natural top texture paired with a precision fade or scissor cut.',
    fullBlonde: 'Full head blonde lifting to your target tone with conditioning care and styling.',
    fallback: 'Personal consultation, sharp scissor or clipper work and clean finishing in studio.',
  },
  fr: {
    cut: 'Coupe précise avec dégradé net, contours travaillés et coiffage adapté à votre style.',
    chinBeard: 'Coupe sur mesure avec dégradé au choix incluant la taille nette du bouc.',
    fullBeardCut: 'Coupe complète avec dégradé fondu ainsi que taille et contours de barbe.',
    beardCut: 'Coupe soignée avec dégradé fondu et mise en forme précise de la barbe.',
    beardFade: 'Taille de barbe soignée avec fondu progressif sur les joues et contours nets.',
    youth: 'Coupe nette et dégradé soigné pour les enfants et jeunes jusqu’à 15 ans.',
    highlights: 'Mèches blondes sur mesure combinées à une coupe précise et un coiffage propre.',
    perm: 'Boucles définies ou texture naturelle sur le dessus avec coupe et dégradé inclus.',
    fullBlonde: 'Décoloration complète jusqu’au ton souhaité avec soin protecteur et coiffage.',
    fallback: 'Conseil personnalisé, technique précise et finition soignée au studio.',
  },
  it: {
    cut: 'Taglio preciso con sfumatura pulita, contorni definiti e styling su misura.',
    chinBeard: 'Taglio personalizzato con sfumatura a scelta inclusa definizione del pizzetto.',
    fullBeardCut: 'Taglio completo con sfumatura pulita abbinato a cura, taglio e contorni barba.',
    beardCut: 'Taglio su misura con sfumatura pulita e regolazione precisa della barba.',
    beardFade: 'Regolazione barba precisa con sfumatura morbida sulle guance e contorni netti.',
    youth: 'Taglio curato e sfumatura pulita per ragazzi fino ai 15 anni.',
    highlights: 'Colpi di sole biondi personalizzati inclusivi di taglio preciso e styling.',
    perm: 'Ricci definiti o texture naturale sulla parte superiore con taglio incluso.',
    fullBlonde:
      'Decolorazione completa nella tonalità desiderata con trattamento e styling finale.',
    fallback: 'Consulenza su misura, taglio preciso e finitura curata direttamente in studio.',
  },
};

export function inferServiceDescription(
  canonicalName: string,
  locale: SiteLocale = DEFAULT_LOCALE
): string {
  const lower = canonicalName.trim().toLowerCase();
  const copy = SERVICE_DESCRIPTION_COPY[locale] ?? SERVICE_DESCRIPTION_COPY.de;

  if (lower.includes('dauerwelle') || lower.includes('perm')) return copy.perm;
  if (lower.includes('full blond')) return copy.fullBlonde;
  if (lower.includes('strähnen') || lower.includes('blonde')) return copy.highlights;
  if (lower.includes('kinnbart') || lower.includes('chin')) return copy.chinBeard;
  if (lower.includes('vollbart mit') || lower === 'vollbart mit übergang') return copy.beardFade;
  if (lower.includes('vollbart') || lower.includes('full beard')) return copy.fullBeardCut;
  if (lower.includes('bart') || lower.includes('beard') || lower.includes('barbe')) {
    return copy.beardCut;
  }
  if (
    lower.includes('15') ||
    lower.includes('15j') ||
    lower.includes('15 yrs') ||
    lower.includes('15 ans') ||
    lower.includes('15 anni')
  ) {
    return copy.youth;
  }
  if (
    lower.includes('haarschnitt') ||
    lower.includes('haircut') ||
    lower.includes('coupe') ||
    lower.includes('taglio')
  ) {
    return copy.cut;
  }
  return copy.fallback;
}

export function mergeBarberPriceRows(
  barbers: ReadonlyArray<{
    slug: string;
    name: string;
    staffId?: string;
    chairAccent: ChairAccent;
    services: readonly BarberServiceRow[];
  }>,
  locale: SiteLocale = DEFAULT_LOCALE
): MergedPriceRow[] {
  const byKey = new Map<
    string,
    {
      key: string;
      name: string;
      canonicalName: string;
      durations: string[];
      description: string;
      featured: boolean;
      imageUrl?: string;
      offers: MergedPriceOffer[];
    }
  >();

  for (const barber of barbers) {
    for (const svc of barber.services) {
      const canonical = (svc.canonicalName || svc.name).trim();
      const key = canonical.toLowerCase();
      if (!key) continue;

      const explicitDesc = svc.description?.trim() ?? '';

      const offer: MergedPriceOffer = {
        barberSlug: barber.slug,
        barberName: barber.name,
        staffId: barber.staffId,
        chairAccent: barber.chairAccent,
        serviceId: svc.serviceId,
        canonicalName: canonical,
        duration: svc.duration,
        price: svc.price,
        featured: svc.featured,
        inquiryOnEmpty: svc.inquiryOnEmpty,
        imageUrl: svc.imageUrl,
      };

      const existing = byKey.get(key);
      if (!existing) {
        byKey.set(key, {
          key,
          name: svc.name.trim(),
          canonicalName: canonical,
          durations: svc.duration?.trim() ? [svc.duration.trim()] : [],
          description: explicitDesc || inferServiceDescription(canonical, locale),
          featured: Boolean(svc.featured),
          imageUrl: svc.imageUrl,
          offers: [offer],
        });
      } else {
        existing.offers.push(offer);
        const dur = svc.duration?.trim();
        if (dur && !existing.durations.includes(dur)) {
          existing.durations.push(dur);
        }
        if (explicitDesc) {
          existing.description = explicitDesc;
        }
        if (svc.featured) {
          existing.featured = true;
        }
        if (!existing.imageUrl && svc.imageUrl) {
          existing.imageUrl = svc.imageUrl;
        }
      }
    }
  }

  return Array.from(byKey.values()).map((entry) => ({
    key: entry.key,
    name: entry.name,
    canonicalName: entry.canonicalName,
    durationLabel: entry.durations.join(' / '),
    description: entry.description,
    featured: entry.featured,
    imageUrl: entry.imageUrl,
    offers: entry.offers,
  }));
}

export interface SyncedLocalServiceInput {
  serviceId?: string;
  name: string;
  duration?: string;
  price: string;
  description?: string;
  featured?: boolean;
  inquiryOnEmpty?: boolean;
  image?: string;
}

export interface RawCmsServiceInput {
  service_id?: string | null;
  name: string;
  duration?: string | null;
  price: string;
  description?: string | null;
  featured?: boolean | null;
  inquiry_on_empty?: boolean | null;
  image?: EmDashImageValue | string | null;
}

export interface ReconcileServicesOptions {
  isNonDefaultLocale?: boolean;
  translateName?: (deName: string) => string;
  translateDuration?: (deDuration: string) => string;
  reverseNameLookup?: ReadonlyMap<string, string>;
  resolveImageUrl?: (rawImage: unknown, fallbackUrl: string, alt: string) => string;
}

export function reconcileBarberServicesWithSynced(
  syncedServices: readonly SyncedLocalServiceInput[],
  cmsServices: readonly RawCmsServiceInput[] | null | undefined,
  opts: ReconcileServicesOptions = {}
): BarberServiceRow[] {
  const cmsList = cmsServices ?? [];
  const resolveImg = (
    rawImg: unknown,
    canonicalName: string,
    alt: string,
    syncedImage?: string
  ) => {
    const fallback = syncedImage || inferServiceFallbackImage(canonicalName);
    if (!rawImg) return fallback;
    if (typeof rawImg === 'string') return rawImg || fallback;
    return opts.resolveImageUrl ? opts.resolveImageUrl(rawImg, fallback, alt) : fallback;
  };

  if (syncedServices.length === 0) {
    return cmsList.map((rawSvc) => {
      const trimmed = rawSvc.name.trim();
      const canonical = opts.reverseNameLookup?.get(trimmed.toLowerCase()) ?? trimmed;
      return {
        serviceId: rawSvc.service_id || undefined,
        name: trimmed,
        canonicalName: canonical,
        duration: rawSvc.duration || '',
        price: rawSvc.price,
        description: rawSvc.description?.trim() || undefined,
        featured: Boolean(rawSvc.featured),
        inquiryOnEmpty: Boolean(rawSvc.inquiry_on_empty),
        imageUrl: resolveImg(rawSvc.image, canonical, trimmed),
      };
    });
  }

  return syncedServices.map((synced) => {
    const canonicalName = synced.name.trim();
    const canonicalLower = canonicalName.toLowerCase();
    const matched =
      (synced.serviceId
        ? cmsList.find((c) => c.service_id?.trim() === synced.serviceId)
        : undefined) ??
      cmsList.find((c) => {
        const rawLower = c.name.trim().toLowerCase();
        const mappedCanonical = (opts.reverseNameLookup?.get(rawLower) ?? rawLower).toLowerCase();
        return mappedCanonical === canonicalLower;
      });

    const fallbackName = opts.translateName?.(canonicalName) ?? canonicalName;
    const cmsName = matched?.name?.trim();
    const displayName =
      cmsName && (!opts.isNonDefaultLocale || cmsName.toLowerCase() !== canonicalLower)
        ? cmsName
        : fallbackName;

    const rawDuration = synced.duration?.trim() ?? '';
    const duration = rawDuration ? (opts.translateDuration?.(rawDuration) ?? rawDuration) : '';

    return {
      serviceId: synced.serviceId || matched?.service_id || undefined,
      name: displayName,
      canonicalName,
      duration,
      price: synced.price,
      description: matched?.description?.trim() || synced.description?.trim() || undefined,
      featured:
        typeof matched?.featured === 'boolean' ? matched.featured : Boolean(synced.featured),
      inquiryOnEmpty:
        typeof matched?.inquiry_on_empty === 'boolean'
          ? matched.inquiry_on_empty
          : Boolean(synced.inquiryOnEmpty),
      imageUrl: resolveImg(matched?.image, canonicalName, displayName, synced.image),
    };
  });
}
