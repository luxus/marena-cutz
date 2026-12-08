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
  if (lower.includes('eros')) return 'pink';
  const accents: ChairAccent[] = ['teal', 'orange', 'pink'];
  return accents[Math.abs(order - 1) % accents.length] ?? 'teal';
}

export function normalizeChairAccent(
  raw: string | null | undefined,
  name: string,
  order: number
): ChairAccent {
  // Production D1 still holds legacy chair_accent="orange" for Eros; override to pink.
  if (name.toLowerCase().includes('eros') && raw === 'orange') return 'pink';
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

export function inferServiceVideo(
  canonicalName: string
): { src: string; poster: string } | undefined {
  const lower = canonicalName.toLowerCase();
  if (lower.includes('dauerwelle') || lower.includes('perm')) {
    return {
      src: '/videos/service-dauerwelle.mp4',
      poster: '/videos/service-dauerwelle-poster.webp',
    };
  }
  if (
    lower.includes('bart') ||
    lower.includes('beard') ||
    lower.includes('barbe') ||
    lower.includes('barba')
  ) {
    return {
      src: '/videos/service-schnitt-bart.mp4',
      poster: '/videos/service-schnitt-bart-poster.webp',
    };
  }
  if (lower.includes('blond') || lower.includes('strähnen')) {
    return undefined;
  }
  if (
    lower.includes('haarschnitt') ||
    lower.includes('haircut') ||
    lower.includes('coupe') ||
    lower.includes('taglio') ||
    lower.includes('15') ||
    lower.includes('15j') ||
    lower.includes('15 yrs') ||
    lower.includes('15 ans') ||
    lower.includes('15 anni')
  ) {
    return {
      src: '/videos/service-schnitt.mp4',
      poster: '/videos/service-schnitt-poster.webp',
    };
  }
  return undefined;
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
  videoUrl?: string;
  videoPosterUrl?: string;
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
    cut: 'Präziser Haarschnitt nach persönlicher Beratung mit sauberem Skin-, Mid- oder Taper-Fade. Wir arbeiten Übergänge, Nackenlinie und Schläfen exakt aus und runden den Look auf Wunsch mit Haarwäsche und Styling ab.',
    chinBeard:
      'Typgerechter Haarschnitt mit deinem Wunsch-Fade, ergänzt um eine sauber definierte Kinnbart-Form. Konturen, Länge und Übergang zum Kotelettenbereich werden mit Trimmer und Klinge präzise abgestimmt.',
    fullBeardCut:
      'Unser Komplettpaket für Haar und Bart: ein massgeschneiderter Haarschnitt mit nahtlosem Fade plus ausführliches Vollbart-Trimmen. Wir bringen deinen Bart in Form, arbeiten Wangen- und Halslinien sauber mit dem Rasiermesser nach und pflegen ihn zum Finish.',
    beardCut:
      'Sauberer Haarschnitt mit exaktem Übergang, abgestimmt auf einen gepflegten, symmetrischen Bart. Längen, Konturen und der Übergang an den Koteletten werden präzise angepasst und mit passenden Styling-Produkten fixiert.',
    beardFade:
      'Fokus voll auf deinen Bart: sauber zurücktrimmen, ein fliessender Fade von den Schläfen in den Vollbart und gestochen scharfe Wangen- und Halskonturen. Ideal zwischen zwei Haarschnitten oder vor einem besonderen Anlass.',
    youth:
      'Entspannter, sauberer Haarschnitt für Kinder und Jugendliche bis 15 Jahre, abgestimmt auf Haarstruktur und Alltag. Auf Wunsch mit leichtem Fade oder klassischem Scheren-Finish für ein natürliches, unkompliziertes Styling.',
    highlights:
      'Individuelle blonde Akzente oder fein gesetzte Strähnen für mehr Dimension und Kontrast. Im Termin inbegriffen ist der passende Haarschnitt inklusive Fade und Abschluss-Styling, damit Farbe und Schnitt perfekt zusammenspielen.',
    perm: 'Definierte Locken oder natürliche Struktur fürs Deckhaar, individuell auf deinen gewünschten Lockengrad gewickelt. Direkt danach folgt ein sauberer Haarschnitt mit Fade oder Taper, damit Volumen und Seiten sofort harmonieren.',
    fullBlonde:
      'Komplette Blondierung auf deinen Wunschton vom kühlen Platin- bis zum warmen Naturblond, inklusive schonender Aufhellung und Abstimmung. Ein passender Schnitt und ein Pflegestyling sorgen für ein gleichmässiges, glänzendes Ergebnis.',
    fallback:
      'Individuelle Beratung, präzise Schnitttechnik und gestochen scharfe Konturen direkt im Studio. Jeder Termin schliesst mit einem sauberen Finish, passend zu deinem Haartyp und Style.',
  },
  en: {
    cut: 'Precision haircut starting with a quick consultation and tailored to your head shape, paired with a clean skin, mid, or taper fade. Every transition, neckline, and temple contour is sharply detailed and finished with styling.',
    chinBeard:
      'Tailored haircut with your choice of fade, paired with crisp chin beard shaping. Length, symmetry, and sideburn blending are dialed in cleanly using both clippers and straight-razor detailing.',
    fullBeardCut:
      'Complete grooming for hair and full beard: a bespoke haircut and seamless fade combined with thorough beard sculpting. We balance volume, carve clean cheek and necklines, and finish with conditioning care.',
    beardCut:
      'Clean haircut and sharp fade matched with a balanced, well-groomed beard trim. Lines, sideburn transitions, and beard shape are sculpted to fit your face before finishing with styling products.',
    beardFade:
      'Dedicated beard session focused on even length, a seamless cheek fade from temple to beard, and crisp razor-defined lines. Ideal for keeping your beard sharp between haircuts.',
    youth:
      'Clean, age-appropriate haircut for kids and teens up to 15 years old, tailored to natural hair growth and easy daily styling. Includes tidy scissor work or a smooth fade.',
    highlights:
      'Custom blonde highlights placed for natural contrast and texture, calibrated to your base tone. A precision haircut and fade are included so color and shape sit together cleanly.',
    perm: 'Defined curls or relaxed top movement wrapped to match your hair texture and desired wave pattern. Finished with a clean side fade or taper so volume and outline balance from day one.',
    fullBlonde:
      'Full-head blonde lift and custom toning from cool platinum to clean ash, handled with gentle studio care. Includes balancing cut and styling for an even, sharp finish.',
    fallback:
      'Personal consultation, precise clipper and scissor work, and crisp detailing in the studio. Every appointment wraps up with a clean finish tailored to your hair.',
  },
  fr: {
    cut: 'Coupe précise précédée d’un conseil personnalisé, avec dégradé à blanc, moyen ou taper soigné. Chaque transition, nuque et contour des tempes est tracé net avant le coiffage final.',
    chinBeard:
      'Coupe sur mesure avec dégradé au choix, accompagnée d’une taille nette du bouc. Longueur, symétrie et raccord aux pattes sont travaillés avec précision à la tondeuse et au rasoir.',
    fullBeardCut:
      'Soin complet cheveux et barbe : une coupe structurée avec fondu sans démarcation et une mise en forme complète de la barbe. Nous équilibrons le volume, dessinons les contours et terminons par un soin adapté.',
    beardCut:
      'Coupe soignée avec dégradé fondu et entretien précis de la barbe. Les lignes, le raccord aux tempes et les longueurs sont harmonisés puis fixés avec nos produits coiffants.',
    beardFade:
      'Séance dédiée à la barbe : égalisation précise, fondu progressif des tempes vers les joues et contours nets au rasoir. Idéal pour garder une ligne impeccable entre deux coupes.',
    youth:
      'Coupe nette et confortable pour les enfants et jeunes jusqu’à 15 ans, adaptée à la texture du cheveu et facile à coiffer au quotidien, avec ciseaux ou dégradé doux.',
    highlights:
      'Mèches blondes personnalisées pour apporter relief et contraste selon votre base. La prestation inclut une coupe complète avec dégradé et coiffage pour un rendu parfaitement intégré.',
    perm: 'Boucles définies ou texture souple sur le dessus, enroulées selon l’effet souhaité. Complétée par un dégradé propre sur les côtés afin d’équilibrer immédiatement le volume.',
    fullBlonde:
      'Décoloration complète jusqu’à la nuance voulue avec patine et soin protecteur en studio. Coupe d’harmonisation et coiffage inclus pour une couleur uniforme et nette.',
    fallback:
      'Conseil personnalisé, coupe précise aux ciseaux ou à la tondeuse et contours nets au studio. Chaque séance se termine par un coiffage adapté à votre style.',
  },
  it: {
    cut: 'Taglio preciso preceduto da consulenza su misura, con sfumatura skin, media o taper pulita. Curiamo ogni transizione, linea del collo e contorni sulle tempie fino allo styling finale.',
    chinBeard:
      'Taglio personalizzato con sfumatura a scelta abbinato alla definizione precisa del pizzetto. Lunghezza, simmetria e raccordo con le basette vengono rifiniti con macchinetta e rasoio.',
    fullBeardCut:
      'Trattamento completo per capelli e barba: taglio strutturato con sfumatura fluida più modellatura accurata della barba completa. Equilibriamo i volumi, definiamo guance e collo e completiamo con prodotti curativi.',
    beardCut:
      'Taglio curato con sfumatura pulita e regolazione precisa della barba. Linee, raccordi sulle tempie e proporzioni vengono armonizzati e fissati con styling finale.',
    beardFade:
      'Sessione dedicata alla barba: regolazione uniforme, sfumatura progressiva dalle tempie alle guance e contorni netti a rasoio. Perfetto per mantenere ordine tra un taglio e l’altro.',
    youth:
      'Taglio pulito e pratico per bambini e ragazzi fino ai 15 anni, adattato alla crescita naturale e semplice da gestire ogni giorno, a forbice o con sfumatura leggera.',
    highlights:
      'Colpi di sole biondi su misura per dare profondità e contrasto, calibrati sul tuo colore di base. Include il taglio completo con sfumatura e styling coordinato.',
    perm: 'Ricci definiti o movimento naturale sulla parte superiore, impostati secondo il grado di ondulazione desiderato. Completati da sfumatura pulita ai lati per bilanciare subito il volume.',
    fullBlonde:
      'Decolorazione completa fino alla tonalità desiderata con trattamento protettivo e tonalizzazione in studio. Taglio di rifinitura e styling inclusi per un risultato uniforme.',
    fallback:
      'Consulenza dedicata, tecnica precisa con forbici e macchinetta e contorni definiti direttamente in studio. Ogni appuntamento si conclude con uno styling pulito.',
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

  return Array.from(byKey.values()).map((entry) => {
    const video = inferServiceVideo(entry.canonicalName);
    return {
      key: entry.key,
      name: entry.name,
      canonicalName: entry.canonicalName,
      durationLabel: entry.durations.join(' / '),
      description: entry.description,
      featured: entry.featured,
      imageUrl: entry.imageUrl,
      videoUrl: video?.src,
      videoPosterUrl: video?.poster,
      offers: entry.offers,
    };
  });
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
