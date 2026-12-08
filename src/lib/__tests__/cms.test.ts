import { describe, expect, it } from 'vitest';
import {
  collectInquiryServiceTargets,
  mergeBarberPriceRows,
  normalizeChairAccent,
  reconcileBarberServicesWithSynced,
  resolveHeroImages,
  resolveImage,
  stripLocalePrefix,
  type InquiryTargetBarberInput,
} from '../cms-helpers';

describe('cms helpers', () => {
  it('strips non-default locale prefixes from EmDash entry IDs', () => {
    expect(stripLocalePrefix('angelo')).toBe('angelo');
    expect(stripLocalePrefix('en/angelo')).toBe('angelo');
    expect(stripLocalePrefix('fr/eros')).toBe('eros');
    expect(stripLocalePrefix('it/angelo')).toBe('angelo');
    expect(stripLocalePrefix('de/angelo')).toBe('angelo');
  });

  it('uses uploaded single hero_image for dark mode when no separate darkVariant is uploaded', () => {
    const singleUpload = resolveHeroImages(
      { id: 'img-1', src: 'https://cdn.example/custom-hero.jpg', alt: 'Custom Hero' },
      'Marena Cutz',
      'Fallback Alt'
    );
    expect(singleUpload.lightImage.src).toBe('https://cdn.example/custom-hero.jpg');
    expect(singleUpload.darkImage.src).toBe('https://cdn.example/custom-hero.jpg');

    const dualUpload = resolveHeroImages(
      {
        id: 'img-1',
        src: 'https://cdn.example/light-hero.jpg',
        darkVariant: { id: 'img-2', src: 'https://cdn.example/dark-hero.jpg', alt: 'Dark Hero' },
      },
      'Marena Cutz',
      'Fallback Alt'
    );
    expect(dualUpload.lightImage.src).toBe('https://cdn.example/light-hero.jpg');
    expect(dualUpload.darkImage.src).toBe('https://cdn.example/dark-hero.jpg');

    const noUpload = resolveHeroImages(null, 'Marena Cutz', 'Fallback Alt');
    expect(noUpload.lightImage.src).toBe('/images/about-salon-hero.webp');
    expect(noUpload.darkImage.src).toBe('/images/salon-hero-new.webp');

    const legacyImg = resolveImage(null, '/images/angelo.jpg', 'Angelo');
    expect(legacyImg.src).toBe('/images/angelo.webp');
  });

  it('scopes inquiry_on_empty service targets per barber without cross-barber leakage', () => {
    const barbers: InquiryTargetBarberInput[] = [
      {
        slug: 'angelo',
        services: [
          {
            serviceId: 'svc-angelo-perm',
            name: 'Dauerwelle inkl. Haarschnitt',
            price: '190 CHF',
            inquiryOnEmpty: true,
          },
          { serviceId: 'svc-angelo-cut', name: 'Haarschnitt', price: '45 CHF' },
        ],
      },
      {
        slug: 'eros',
        services: [
          {
            serviceId: 'svc-eros-perm',
            name: 'Dauerwelle inkl. Haarschnitt',
            price: '180 CHF',
            inquiryOnEmpty: false,
          },
        ],
      },
    ];

    const targets = collectInquiryServiceTargets(barbers);
    expect(targets.byBarber.angelo.ids).toEqual(['svc-angelo-perm']);
    expect(targets.byBarber.angelo.names).toEqual(['dauerwelle inkl. haarschnitt']);
    expect(targets.byBarber.eros.ids).toEqual([]);
    expect(targets.byBarber.eros.names).toEqual([]);
  });

  it('normalizes legacy tangerine accent safely', () => {
    expect(normalizeChairAccent('tangerine', 'Angelo', 1)).toBe('teal');
    expect(normalizeChairAccent('orange', 'Eros', 2)).toBe('pink');
    expect(normalizeChairAccent(undefined, 'Eros', 2)).toBe('pink');
    expect(normalizeChairAccent('orange', 'Sean', 3)).toBe('orange');
    expect(normalizeChairAccent('pink', 'Sean', 3)).toBe('pink');
  });

  it('merges shared services into 2-offer rows and keeps exclusive services as 1-offer rows', () => {
    const merged = mergeBarberPriceRows([
      {
        slug: 'angelo',
        name: 'Angelo',
        chairAccent: 'teal',
        services: [
          {
            serviceId: 'svc-a-cut',
            name: 'Haarschnitt',
            canonicalName: 'Haarschnitt',
            duration: '30 min',
            price: '45 CHF',
            featured: true,
          },
          {
            serviceId: 'svc-a-beard',
            name: 'Haarschnitt inkl. Vollbart',
            canonicalName: 'Haarschnitt inkl. Vollbart',
            duration: '1 Stunde',
            price: '60 CHF',
          },
          {
            serviceId: 'svc-a-perm',
            name: 'Dauerwelle inkl. Haarschnitt',
            canonicalName: 'Dauerwelle inkl. Haarschnitt',
            duration: '2 Stunden 30 min',
            price: '190 CHF',
          },
        ],
      },
      {
        slug: 'eros',
        name: 'Eros',
        chairAccent: 'pink',
        services: [
          {
            serviceId: 'svc-e-cut',
            name: 'Haarschnitt',
            canonicalName: 'Haarschnitt',
            duration: '30 min',
            price: '35 CHF',
            featured: true,
          },
          {
            serviceId: 'svc-e-perm',
            name: 'Dauerwelle inkl. Haarschnitt',
            canonicalName: 'Dauerwelle inkl. Haarschnitt',
            duration: '3 Stunden 30 min',
            price: '135 CHF',
          },
        ],
      },
    ]);

    expect(merged.map((r) => r.name)).toEqual([
      'Haarschnitt',
      'Haarschnitt inkl. Vollbart',
      'Dauerwelle inkl. Haarschnitt',
    ]);
    expect(merged[0].durationLabel).toBe('30 min');
    expect(merged[0].offers.map((o) => [o.barberSlug, o.price, o.chairAccent])).toEqual([
      ['angelo', '45 CHF', 'teal'],
      ['eros', '35 CHF', 'pink'],
    ]);
    expect(merged[0].description).toContain('Präziser Haarschnitt');
    expect(merged[0].videoUrl).toBe('/videos/service-schnitt.mp4');
    expect(merged[0].videoPosterUrl).toBe('/videos/service-schnitt-poster.webp');
    expect(merged[1].offers).toHaveLength(1);
    expect(merged[1].videoUrl).toBe('/videos/service-schnitt-bart.mp4');
    expect(merged[1].videoPosterUrl).toBe('/videos/service-schnitt-bart-poster.webp');
    expect(merged[2].durationLabel).toBe('2 Stunden 30 min / 3 Stunden 30 min');
    expect(merged[2].offers).toHaveLength(2);
    expect(merged[2].videoUrl).toBe('/videos/service-dauerwelle.mp4');
    expect(merged[2].videoPosterUrl).toBe('/videos/service-dauerwelle-poster.webp');

    const english = mergeBarberPriceRows(
      [
        {
          slug: 'angelo',
          name: 'Angelo',
          chairAccent: 'teal',
          services: [
            {
              serviceId: 'svc-a-cut',
              name: 'Haircut',
              canonicalName: 'Haarschnitt',
              duration: '30 min',
              price: '45 CHF',
            },
            {
              serviceId: 'svc-a-custom',
              name: 'Custom Service',
              canonicalName: 'Custom Service',
              duration: '45 min',
              price: '70 CHF',
              description: 'Explicit custom description.',
            },
          ],
        },
      ],
      'en'
    );
    expect(english[0].description).toContain('Precision haircut');
    expect(english[1].description).toBe('Explicit custom description.');
  });

  it('reconciles stale D1 CMS durations and missing services with authoritative localsearch sync', () => {
    const reverse = new Map<string, string>([['haircut', 'Haarschnitt']]);
    const reconciled = reconcileBarberServicesWithSynced(
      [
        {
          serviceId: 'p8elzfyucg67fzpy',
          name: 'Haarschnitt',
          duration: '30 min',
          price: '35 CHF',
          featured: true,
        },
        {
          serviceId: 'qsg0ww9op4rldssx',
          name: 'Haarschnitt inkl. Bart',
          duration: '1 Stunde',
          price: '45 CHF',
        },
      ],
      [
        {
          service_id: 'p8elzfyucg67fzpy',
          name: 'Haircut',
          duration: '45 min',
          price: '35 CHF',
          image: { id: 'media-1', src: 'https://cdn.example/custom-cut.jpg' },
        },
      ],
      {
        isNonDefaultLocale: true,
        translateName: (n) => (n === 'Haarschnitt inkl. Bart' ? 'Haircut incl. Beard' : n),
        translateDuration: (d) => (d === '1 Stunde' ? '1 hour' : d),
        reverseNameLookup: reverse,
        resolveImageUrl: (raw, fallback) =>
          (raw as { src?: string } | null)?.src ? (raw as { src: string }).src : fallback,
      }
    );

    expect(reconciled).toHaveLength(2);
    expect(reconciled[0].name).toBe('Haircut');
    expect(reconciled[0].duration).toBe('30 min');
    expect(reconciled[0].imageUrl).toBe('https://cdn.example/custom-cut.jpg');
    expect(reconciled[1].name).toBe('Haircut incl. Beard');
    expect(reconciled[1].duration).toBe('1 hour');
  });
});
