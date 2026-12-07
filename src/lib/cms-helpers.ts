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

export const DARK_HERO_FALLBACK = '/images/salon-hero-new.png';
export const LIGHT_HERO_FALLBACK = '/images/about-salon-hero.png';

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
  featured: boolean;
  imageUrl?: string;
  offers: MergedPriceOffer[];
}

export function mergeBarberPriceRows(
  barbers: ReadonlyArray<{
    slug: string;
    name: string;
    chairAccent: ChairAccent;
    services: readonly BarberServiceRow[];
  }>
): MergedPriceRow[] {
  const byKey = new Map<
    string,
    {
      key: string;
      name: string;
      canonicalName: string;
      durations: string[];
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

      const offer: MergedPriceOffer = {
        barberSlug: barber.slug,
        barberName: barber.name,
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
    featured: entry.featured,
    imageUrl: entry.imageUrl,
    offers: entry.offers,
  }));
}
