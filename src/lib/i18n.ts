export const LOCALES = ['de', 'en', 'fr', 'it'] as const;
export type SiteLocale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: SiteLocale = 'de';

export const LOCALE_LABELS: Record<SiteLocale, string> = {
  de: 'DE',
  en: 'EN',
  fr: 'FR',
  it: 'IT',
};

export const LOCALE_NAMES: Record<SiteLocale, string> = {
  de: 'Deutsch',
  en: 'English',
  fr: 'Français',
  it: 'Italiano',
};

export const LOCALE_HTML_LANG: Record<SiteLocale, string> = {
  de: 'de-CH',
  en: 'en',
  fr: 'fr-CH',
  it: 'it-CH',
};

export function normalizeLocale(input: string | undefined | null): SiteLocale {
  if (!input) return DEFAULT_LOCALE;
  const lower = input.toLowerCase();
  if (lower.startsWith('en')) return 'en';
  if (lower.startsWith('fr')) return 'fr';
  if (lower.startsWith('it')) return 'it';
  return 'de';
}

export function localePath(locale: SiteLocale, path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) {
    return normalized;
  }
  return normalized === '/' ? `/${locale}` : `/${locale}${normalized}`;
}

export interface UiStrings {
  nav: {
    prices: string;
    barbers: string;
    location: string;
    info: string;
    book: string;
    homeAria: string;
    languageAria: string;
    menuLabel: string;
  };
  theme: {
    toLight: string;
    toDark: string;
    lightShort: string;
    darkShort: string;
  };
  hero: {
    scrollToPrices: string;
  };
  prices: {
    servicesTitle: string;
    servicesHeading: string;
    paymentsLabel: string;
    bookAction: string;
    bookBarberAria: (name: string) => string;
  };
  barbers: {
    bookWith: (name: string) => string;
    viewPrices: string;
    teamLabel: string;
  };
  location: {
    eyebrow: string;
    hoursLabel: string;
    parkingButton: string;
    routeButton: string;
    ownerLabel: string;
    contactLabel: string;
    phoneLabel: string;
    emailLabel: string;
    mapTitle: string;
    mapAlt: string;
    addressLabel: string;
  };
  social: {
    eyebrow: string;
    instagramAria: string;
    tiktokAria: string;
    playLabel: string;
  };
  booking: {
    chooseBarberLabel: string;
    hintFallback: string;
    closeAria: string;
    viaSms: string;
    directAction: string;
    externalLabel: string;
  };
  parking: {
    closeAria: string;
    imageAlt: string;
    routeButton: string;
    entranceLabel: string;
    parkingLabel: string;
    transitLabel: string;
  };
  footer: {
    tagline: string;
    imprint: string;
    privacy: string;
    copyright: string;
    adminLink: string;
  };
  legal: {
    backHome: string;
    eyebrow: string;
  };
  notFound: {
    code: string;
    title: string;
    description: string;
    backHome: string;
  };
}

const UI_STRINGS: Record<SiteLocale, UiStrings> = {
  de: {
    nav: {
      prices: 'Preise',
      barbers: 'Barbers',
      location: 'Standort',
      info: 'Über uns',
      book: 'Termin',
      homeAria: 'Zur Startseite',
      languageAria: 'Sprache wählen',
      menuLabel: 'Navigation',
    },
    theme: {
      toLight: 'Zum Hellmodus wechseln',
      toDark: 'Zum Dunkelmodus wechseln',
      lightShort: 'Hell',
      darkShort: 'Dunkel',
    },
    hero: {
      scrollToPrices: 'Preise ansehen',
    },
    prices: {
      servicesTitle: 'Services',
      servicesHeading: 'Präzision & Preise',
      paymentsLabel: 'Zahlungsmittel',
      bookAction: 'Buchen',
      bookBarberAria: (name) => `Termin bei ${name} buchen`,
    },
    barbers: {
      bookWith: (name) => `Bei ${name} buchen`,
      viewPrices: 'Zu den Preisen',
      teamLabel: 'Barbers',
    },
    location: {
      eyebrow: 'Studio & Zeiten',
      hoursLabel: 'Öffnungszeiten',
      parkingButton: 'Anfahrt & Parken',
      routeButton: 'Route öffnen',
      ownerLabel: 'Inhaber',
      contactLabel: 'Kontakt',
      phoneLabel: 'Telefon',
      emailLabel: 'E-Mail',
      mapTitle: 'Karte Bülach',
      mapAlt: 'Standortkarte Marena Cutz an der Kasernenstrasse 4 in Bülach',
      addressLabel: 'Adresse',
    },
    social: {
      eyebrow: 'Instagram & TikTok',
      instagramAria: 'Instagram ansehen',
      tiktokAria: 'TikTok ansehen',
      playLabel: 'Video',
    },
    booking: {
      chooseBarberLabel: 'Barber wählen',
      hintFallback: 'Wähle deinen Barber und buche deinen Wunschtermin direkt online.',
      closeAria: 'Buchungsfenster schliessen',
      viaSms: 'Termin per SMS vereinbaren',
      directAction: 'Jetzt buchen',
      externalLabel: 'Direktbuchung',
    },
    parking: {
      closeAria: 'Parkplatz-Informationen schliessen',
      imageAlt: 'Parkplatz-Situation an der Kasernenstrasse in Bülach',
      routeButton: 'Google Maps Route öffnen',
      entranceLabel: 'Eingang',
      parkingLabel: 'Parkplätze',
      transitLabel: 'ÖV',
    },
    footer: {
      tagline: 'Modern Barber · Kasernenstrasse 4 · 8180 Bülach',
      imprint: 'Impressum',
      privacy: 'Datenschutz',
      copyright: '© Marena Cutz Bülach',
      adminLink: 'Studio CMS',
    },
    legal: {
      backHome: 'Zurück zur Startseite',
      eyebrow: 'Rechtliches',
    },
    notFound: {
      code: '404',
      title: 'Seite nicht gefunden',
      description: 'Diese Seite existiert nicht oder wurde verschoben.',
      backHome: 'Zur Startseite',
    },
  },
  en: {
    nav: {
      prices: 'Prices',
      barbers: 'Barbers',
      location: 'Location',
      info: 'About',
      book: 'Book',
      homeAria: 'Back to homepage',
      languageAria: 'Choose language',
      menuLabel: 'Navigation',
    },
    theme: {
      toLight: 'Switch to light mode',
      toDark: 'Switch to dark mode',
      lightShort: 'Light',
      darkShort: 'Dark',
    },
    hero: {
      scrollToPrices: 'View prices',
    },
    prices: {
      servicesTitle: 'Services',
      servicesHeading: 'Precision & Pricing',
      paymentsLabel: 'Accepted payments',
      bookAction: 'Book',
      bookBarberAria: (name) => `Book with ${name}`,
    },
    barbers: {
      bookWith: (name) => `Book with ${name}`,
      viewPrices: 'View prices',
      teamLabel: 'Barbers',
    },
    location: {
      eyebrow: 'Studio & Hours',
      hoursLabel: 'Opening Hours',
      parkingButton: 'Directions & Parking',
      routeButton: 'Open directions',
      ownerLabel: 'Owner',
      contactLabel: 'Contact',
      phoneLabel: 'Phone',
      emailLabel: 'Email',
      mapTitle: 'Bülach Map',
      mapAlt: 'Location map of Marena Cutz at Kasernenstrasse 4 in Bülach',
      addressLabel: 'Address',
    },
    social: {
      eyebrow: 'Instagram & TikTok',
      instagramAria: 'Open Instagram',
      tiktokAria: 'Open TikTok',
      playLabel: 'Video',
    },
    booking: {
      chooseBarberLabel: 'Select barber',
      hintFallback: 'Select your barber and book your appointment directly.',
      closeAria: 'Close booking drawer',
      viaSms: 'Book via SMS',
      directAction: 'Book now',
      externalLabel: 'Direct booking',
    },
    parking: {
      closeAria: 'Close parking info',
      imageAlt: 'Parking overview at Kasernenstrasse in Bülach',
      routeButton: 'Open Google Maps route',
      entranceLabel: 'Entrance',
      parkingLabel: 'Parking',
      transitLabel: 'Public Transit',
    },
    footer: {
      tagline: 'Modern Barber · Kasernenstrasse 4 · 8180 Bülach',
      imprint: 'Imprint',
      privacy: 'Privacy Policy',
      copyright: '© Marena Cutz Bülach',
      adminLink: 'Studio CMS',
    },
    legal: {
      backHome: 'Back to home',
      eyebrow: 'Legal',
    },
    notFound: {
      code: '404',
      title: 'Page not found',
      description: 'This page does not exist or has been moved.',
      backHome: 'Back to home',
    },
  },
  fr: {
    nav: {
      prices: 'Tarifs',
      barbers: 'Barbers',
      location: 'Accès',
      info: 'À propos',
      book: 'Réserver',
      homeAria: "Retour à l'accueil",
      languageAria: 'Choisir la langue',
      menuLabel: 'Navigation',
    },
    theme: {
      toLight: 'Passer en mode clair',
      toDark: 'Passer en mode sombre',
      lightShort: 'Clair',
      darkShort: 'Sombre',
    },
    hero: {
      scrollToPrices: 'Voir les tarifs',
    },
    prices: {
      servicesTitle: 'Prestations',
      servicesHeading: 'Précision & Tarifs',
      paymentsLabel: 'Paiements acceptés',
      bookAction: 'Réserver',
      bookBarberAria: (name) => `Réserver avec ${name}`,
    },
    barbers: {
      bookWith: (name) => `Réserver avec ${name}`,
      viewPrices: 'Voir les tarifs',
      teamLabel: 'Barbers',
    },
    location: {
      eyebrow: 'Studio & Horaires',
      hoursLabel: "Horaires d'ouverture",
      parkingButton: 'Accès & Parking',
      routeButton: "Ouvrir l'itinéraire",
      ownerLabel: 'Propriétaire',
      contactLabel: 'Contact',
      phoneLabel: 'Téléphone',
      emailLabel: 'E-mail',
      mapTitle: 'Plan de Bülach',
      mapAlt: 'Plan de situation Marena Cutz à Kasernenstrasse 4, Bülach',
      addressLabel: 'Adresse',
    },
    social: {
      eyebrow: 'Instagram & TikTok',
      instagramAria: 'Voir Instagram',
      tiktokAria: 'Voir TikTok',
      playLabel: 'Vidéo',
    },
    booking: {
      chooseBarberLabel: 'Choisir votre barber',
      hintFallback: 'Choisissez votre barber et réservez votre créneau directement.',
      closeAria: 'Fermer la fenêtre de réservation',
      viaSms: 'Réserver par SMS',
      directAction: 'Réserver',
      externalLabel: 'Réservation directe',
    },
    parking: {
      closeAria: 'Fermer les infos parking',
      imageAlt: 'Situation de stationnement à Kasernenstrasse, Bülach',
      routeButton: 'Ouvrir Google Maps',
      entranceLabel: 'Entrée',
      parkingLabel: 'Parking',
      transitLabel: 'Transports',
    },
    footer: {
      tagline: 'Modern Barber · Kasernenstrasse 4 · 8180 Bülach',
      imprint: 'Mentions légales',
      privacy: 'Confidentialité',
      copyright: '© Marena Cutz Bülach',
      adminLink: 'Studio CMS',
    },
    legal: {
      backHome: "Retour à l'accueil",
      eyebrow: 'Informations légales',
    },
    notFound: {
      code: '404',
      title: 'Page introuvable',
      description: "Cette page n'existe pas ou a été déplacée.",
      backHome: "Retour à l'accueil",
    },
  },
  it: {
    nav: {
      prices: 'Prezzi',
      barbers: 'Barbers',
      location: 'Posizione',
      info: 'Studio',
      book: 'Prenota',
      homeAria: 'Torna alla home',
      languageAria: 'Seleziona lingua',
      menuLabel: 'Navigazione',
    },
    theme: {
      toLight: 'Passa alla modalità chiara',
      toDark: 'Passa alla modalità scura',
      lightShort: 'Chiaro',
      darkShort: 'Scuro',
    },
    hero: {
      scrollToPrices: 'Vedi i prezzi',
    },
    prices: {
      servicesTitle: 'Servizi',
      servicesHeading: 'Precisione & Prezzi',
      paymentsLabel: 'Metodi di pagamento',
      bookAction: 'Prenota',
      bookBarberAria: (name) => `Prenota con ${name}`,
    },
    barbers: {
      bookWith: (name) => `Prenota con ${name}`,
      viewPrices: 'Vedi i prezzi',
      teamLabel: 'Barbers',
    },
    location: {
      eyebrow: 'Studio & Orari',
      hoursLabel: 'Orari di apertura',
      parkingButton: 'Indicazioni & Parcheggio',
      routeButton: 'Apri percorso',
      ownerLabel: 'Titolare',
      contactLabel: 'Contatti',
      phoneLabel: 'Telefono',
      emailLabel: 'E-mail',
      mapTitle: 'Mappa di Bülach',
      mapAlt: 'Mappa della sede Marena Cutz in Kasernenstrasse 4 a Bülach',
      addressLabel: 'Indirizzo',
    },
    social: {
      eyebrow: 'Instagram & TikTok',
      instagramAria: 'Apri Instagram',
      tiktokAria: 'Apri TikTok',
      playLabel: 'Video',
    },
    booking: {
      chooseBarberLabel: 'Scegli barber',
      hintFallback: 'Scegli il tuo barber e prenota direttamente online.',
      closeAria: 'Chiudi finestra di prenotazione',
      viaSms: 'Prenota via SMS',
      directAction: 'Prenota ora',
      externalLabel: 'Prenotazione diretta',
    },
    parking: {
      closeAria: 'Chiudi info parcheggio',
      imageAlt: 'Parcheggio disponibile in Kasernenstrasse a Bülach',
      routeButton: 'Apri percorso Google Maps',
      entranceLabel: 'Ingresso',
      parkingLabel: 'Parcheggi',
      transitLabel: 'Trasporti',
    },
    footer: {
      tagline: 'Modern Barber · Kasernenstrasse 4 · 8180 Bülach',
      imprint: 'Note legali',
      privacy: 'Privacy',
      copyright: '© Marena Cutz Bülach',
      adminLink: 'Studio CMS',
    },
    legal: {
      backHome: 'Torna alla home',
      eyebrow: 'Note legali',
    },
    notFound: {
      code: '404',
      title: 'Pagina non trovata',
      description: 'Questa pagina non esiste o è stata spostata.',
      backHome: 'Torna alla home',
    },
  },
};

export function getUiStrings(locale: SiteLocale = DEFAULT_LOCALE): UiStrings {
  return UI_STRINGS[locale] ?? UI_STRINGS.de;
}
