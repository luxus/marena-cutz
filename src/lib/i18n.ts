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

export function detectSuggestedLocale(
  languages: readonly string[] | undefined | null,
  currentLocale: SiteLocale = DEFAULT_LOCALE
): Exclude<SiteLocale, 'de'> | null {
  if (currentLocale !== DEFAULT_LOCALE || !languages || languages.length === 0) {
    return null;
  }
  for (const raw of languages) {
    if (!raw) continue;
    const lower = raw.trim().toLowerCase();
    if (lower.startsWith('de')) return null;
    if (lower.startsWith('en')) return 'en';
    if (lower.startsWith('fr')) return 'fr';
    if (lower.startsWith('it')) return 'it';
  }
  return null;
}

export interface UiStrings {
  nav: {
    prices: string;
    barbers: string;
    cuts: string;
    location: string;
    info: string;
    book: string;
    homeAria: string;
    languageAria: string;
    menuLabel: string;
    mobileMenuLabel: string;
    skipToContent: string;
  };
  theme: {
    toLight: string;
    toDark: string;
  };
  hero: {
    scrollToPrices: string;
  };
  prices: {
    servicesTitle: string;
    servicesHeading: string;
    paymentsLabel: string;
    bookAction: string;
    selectServiceHint: string;
  };
  barbers: {
    bookWith: (name: string) => string;
    teamLabel: string;
    galleryLabel: string;
    galleryOpen: (count: number) => string;
    galleryPrev: string;
    galleryNext: string;
    galleryCloseAria: string;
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
    mapAlt: string;
    regionLabel: string;
  };
  social: {
    eyebrow: string;
    instagramAria: string;
    tiktokAria: string;
  };
  booking: {
    closeAria: string;
    slotsCount: (n: number) => string;
    availabilityCountShort: (n: number) => string;
    nextSlotInlineJoin: string;
    searchingNextSlot: string;
    bookButtonTitle: string;
    nextSlotShort: string;
    noSlots: string;
    barberLabel: string;
    serviceLabel: string;
    dateLabel: string;
    timesLabel: string;
    prevMonthLabel: string;
    nextMonthLabel: string;
    loadingLabel: string;
    loadErrorLabel: string;
    pickTimePrompt: string;
    noTimesForDate: string;
    deepLinkHint: string;
    continueAtPortal: string;
    windowNote: string;
    backToPoliciesLabel: string;
    calendarDrawerTitle: string;
    inquiryButtonLabel: string;
    inquiryHint: string;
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
    imprint: string;
    privacy: string;
  };
  legal: {
    backHome: string;
    eyebrow: string;
    countrySwitzerland: string;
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
      cuts: 'Cuts',
      location: 'Standort',
      info: 'Über uns',
      book: 'Termin',
      homeAria: 'Zur Startseite',
      languageAria: 'Sprache wählen',
      menuLabel: 'Navigation',
      mobileMenuLabel: 'Mobilnavigation',
      skipToContent: 'Direkt zum Inhalt',
    },
    theme: {
      toLight: 'Zum Hellmodus wechseln',
      toDark: 'Zum Dunkelmodus wechseln',
    },
    hero: {
      scrollToPrices: 'Preise ansehen',
    },
    prices: {
      servicesTitle: 'Services',
      servicesHeading: 'Präzision & Preise',
      paymentsLabel: 'Zahlungsmittel',
      bookAction: 'Buchen',
      selectServiceHint: 'Service auswählen zum Termin vereinbaren',
    },
    barbers: {
      bookWith: (name) => `Bei ${name} buchen`,
      teamLabel: 'Barbers',
      galleryLabel: 'Galerie',
      galleryOpen: (count) => `Galerie (${count})`,
      galleryPrev: 'Vorheriges Foto',
      galleryNext: 'Nächstes Foto',
      galleryCloseAria: 'Galerie schliessen',
    },
    location: {
      eyebrow: 'Studio & Zeiten',
      hoursLabel: 'Öffnungszeiten',
      parkingButton: 'Hinweise: Anreise & Parken',
      routeButton: 'Route öffnen',
      ownerLabel: 'Inhaber',
      contactLabel: 'Kontakt',
      phoneLabel: 'Telefon',
      emailLabel: 'E-Mail',
      mapAlt: 'Standortkarte Marena Cutz an der Kasernenstrasse 4 in Bülach',
      regionLabel: 'Bülach · Zürich Unterland',
    },
    social: {
      eyebrow: 'Instagram & TikTok',
      instagramAria: 'Instagram ansehen',
      tiktokAria: 'TikTok ansehen',
    },
    booking: {
      closeAria: 'Buchungsfenster schliessen',
      slotsCount: (n) =>
        n > 10 ? 'Über 10 freie Termine' : n === 1 ? '1 freier Termin' : `${n} freie Termine`,
      availabilityCountShort: (n) =>
        n > 10 ? 'Über 10 verfügbar' : n === 1 ? '1 verfügbar' : `${n} verfügbar`,
      nextSlotInlineJoin: ', nächster am ',
      searchingNextSlot: 'Suche nach dem nächsten Termin…',
      bookButtonTitle: 'Termin buchen',
      nextSlotShort: 'Nächster',
      noSlots: 'Aktuell ausgebucht',
      barberLabel: 'Barber',
      serviceLabel: 'Service',
      dateLabel: 'Datum',
      timesLabel: 'Verfügbare Zeiten',
      prevMonthLabel: 'Vorheriger Monat',
      nextMonthLabel: 'Nächster Monat',
      loadingLabel: 'Termine werden geladen…',
      loadErrorLabel:
        'Live-Termine konnten nicht geladen werden. Du kannst direkt über localsearch buchen.',
      pickTimePrompt: 'Datum & Zeit im Kalender wählen.',
      noTimesForDate: 'Keine freien Zeiten an diesem Tag.',
      deepLinkHint:
        'Barber, Service und Datum sind bei localsearch bereits vorgewählt — dort nur noch Zeit bestätigen & Angaben ausfüllen.',
      continueAtPortal: 'Buchung auf localsearch abschliessen',
      windowNote: 'Nächste 3 Wochen',
      backToPoliciesLabel: 'Richtlinien',
      calendarDrawerTitle: 'Termin wählen',
      inquiryButtonLabel: 'Andere Termine auf Anfrage',
      inquiryHint:
        'Für diesen Service sind online aktuell keine Termine frei — sende uns gerne eine unverbindliche Terminanfrage per E-Mail.',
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
      imprint: 'Impressum',
      privacy: 'Datenschutz',
    },
    legal: {
      backHome: 'Zurück zur Startseite',
      eyebrow: 'Rechtliches',
      countrySwitzerland: 'Schweiz',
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
      cuts: 'Cuts',
      location: 'Location',
      info: 'About',
      book: 'Book',
      homeAria: 'Back to homepage',
      languageAria: 'Choose language',
      menuLabel: 'Navigation',
      mobileMenuLabel: 'Mobile navigation',
      skipToContent: 'Skip to content',
    },
    theme: {
      toLight: 'Switch to light mode',
      toDark: 'Switch to dark mode',
    },
    hero: {
      scrollToPrices: 'View prices',
    },
    prices: {
      servicesTitle: 'Services',
      servicesHeading: 'Precision & Pricing',
      paymentsLabel: 'Accepted payments',
      bookAction: 'Book',
      selectServiceHint: 'Select a service to book an appointment',
    },
    barbers: {
      bookWith: (name) => `Book with ${name}`,
      teamLabel: 'Barbers',
      galleryLabel: 'Gallery',
      galleryOpen: (count) => `Gallery (${count})`,
      galleryPrev: 'Previous photo',
      galleryNext: 'Next photo',
      galleryCloseAria: 'Close gallery',
    },
    location: {
      eyebrow: 'Studio & Hours',
      hoursLabel: 'Opening Hours',
      parkingButton: 'Arrival & Parking Info',
      routeButton: 'Open directions',
      ownerLabel: 'Owner',
      contactLabel: 'Contact',
      phoneLabel: 'Phone',
      emailLabel: 'Email',
      mapAlt: 'Location map of Marena Cutz at Kasernenstrasse 4 in Bülach',
      regionLabel: 'Bülach · Zurich North',
    },
    social: {
      eyebrow: 'Instagram & TikTok',
      instagramAria: 'Open Instagram',
      tiktokAria: 'Open TikTok',
    },
    booking: {
      closeAria: 'Close booking drawer',
      slotsCount: (n) =>
        n > 10 ? 'Over 10 open slots' : n === 1 ? '1 open slot' : `${n} open slots`,
      availabilityCountShort: (n) => (n > 10 ? 'Over 10 open' : n === 1 ? '1 open' : `${n} open`),
      nextSlotInlineJoin: ', next ',
      searchingNextSlot: 'Searching for next slot…',
      bookButtonTitle: 'Book appointment',
      nextSlotShort: 'Next',
      noSlots: 'Fully booked',
      barberLabel: 'Barber',
      serviceLabel: 'Service',
      dateLabel: 'Date',
      timesLabel: 'Available times',
      prevMonthLabel: 'Previous month',
      nextMonthLabel: 'Next month',
      loadingLabel: 'Loading availability…',
      loadErrorLabel: 'Could not load live slots. You can still book directly on localsearch.',
      pickTimePrompt: 'Select a date & time in the calendar.',
      noTimesForDate: 'No open times on this day.',
      deepLinkHint:
        'Barber, service and date are pre-selected on localsearch — just confirm the time & enter your details.',
      continueAtPortal: 'Complete booking on localsearch',
      windowNote: 'Next 3 weeks',
      backToPoliciesLabel: 'Policies',
      calendarDrawerTitle: 'Select Appointment',
      inquiryButtonLabel: 'Other dates on request',
      inquiryHint:
        'No online slots are currently available for this service — feel free to send us a booking inquiry by email.',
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
      imprint: 'Imprint',
      privacy: 'Privacy Policy',
    },
    legal: {
      backHome: 'Back to home',
      eyebrow: 'Legal',
      countrySwitzerland: 'Switzerland',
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
      cuts: 'Cuts',
      location: 'Accès',
      info: 'À propos',
      book: 'Réserver',
      homeAria: "Retour à l'accueil",
      languageAria: 'Choisir la langue',
      menuLabel: 'Navigation',
      mobileMenuLabel: 'Navigation mobile',
      skipToContent: 'Aller au contenu',
    },
    theme: {
      toLight: 'Passer en mode clair',
      toDark: 'Passer en mode sombre',
    },
    hero: {
      scrollToPrices: 'Voir les tarifs',
    },
    prices: {
      servicesTitle: 'Prestations',
      servicesHeading: 'Précision & Tarifs',
      paymentsLabel: 'Paiements acceptés',
      bookAction: 'Réserver',
      selectServiceHint: 'Choisissez une prestation pour réserver',
    },
    barbers: {
      bookWith: (name) => `Réserver avec ${name}`,
      teamLabel: 'Barbers',
      galleryLabel: 'Galerie',
      galleryOpen: (count) => `Galerie (${count})`,
      galleryPrev: 'Photo précédente',
      galleryNext: 'Photo suivante',
      galleryCloseAria: 'Fermer la galerie',
    },
    location: {
      eyebrow: 'Studio & Horaires',
      hoursLabel: "Horaires d'ouverture",
      parkingButton: 'Infos accès & parking',
      routeButton: "Ouvrir l'itinéraire",
      ownerLabel: 'Propriétaire',
      contactLabel: 'Contact',
      phoneLabel: 'Téléphone',
      emailLabel: 'E-mail',
      mapAlt: 'Plan de situation Marena Cutz à Kasernenstrasse 4, Bülach',
      regionLabel: 'Bülach · Zurich Nord',
    },
    social: {
      eyebrow: 'Instagram & TikTok',
      instagramAria: 'Voir Instagram',
      tiktokAria: 'Voir TikTok',
    },
    booking: {
      closeAria: 'Fermer la fenêtre de réservation',
      slotsCount: (n) =>
        n > 10
          ? 'Plus de 10 créneaux libres'
          : n === 1
            ? '1 créneau libre'
            : `${n} créneaux libres`,
      availabilityCountShort: (n) =>
        n > 10 ? 'Plus de 10 libres' : n === 1 ? '1 libre' : `${n} libres`,
      nextSlotInlineJoin: ', prochain ',
      searchingNextSlot: 'Recherche du prochain créneau…',
      bookButtonTitle: 'Prendre rendez-vous',
      nextSlotShort: 'Prochain',
      noSlots: 'Complet',
      barberLabel: 'Barber',
      serviceLabel: 'Prestation',
      dateLabel: 'Date',
      timesLabel: 'Horaires disponibles',
      prevMonthLabel: 'Mois précédent',
      nextMonthLabel: 'Mois suivant',
      loadingLabel: 'Chargement des disponibilités…',
      loadErrorLabel:
        'Impossible de charger les créneaux en direct. Vous pouvez réserver via localsearch.',
      pickTimePrompt: 'Choisissez une date et un horaire.',
      noTimesForDate: 'Aucun créneau libre ce jour.',
      deepLinkHint:
        'Barber, prestation et date sont présélectionnés sur localsearch — confirmez l’heure et vos coordonnées.',
      continueAtPortal: 'Finaliser la réservation sur localsearch',
      windowNote: '3 prochaines semaines',
      backToPoliciesLabel: 'Conditions',
      calendarDrawerTitle: 'Choisir un créneau',
      inquiryButtonLabel: 'Autres créneaux sur demande',
      inquiryHint:
        'Aucun créneau en ligne n’est disponible actuellement pour cette prestation — envoyez-nous une demande par e-mail.',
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
      imprint: 'Mentions légales',
      privacy: 'Confidentialité',
    },
    legal: {
      backHome: "Retour à l'accueil",
      eyebrow: 'Informations légales',
      countrySwitzerland: 'Suisse',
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
      cuts: 'Cuts',
      location: 'Posizione',
      info: 'Studio',
      book: 'Prenota',
      homeAria: 'Torna alla home',
      languageAria: 'Seleziona lingua',
      menuLabel: 'Navigazione',
      mobileMenuLabel: 'Navigazione mobile',
      skipToContent: 'Vai al contenuto',
    },
    theme: {
      toLight: 'Passa alla modalità chiara',
      toDark: 'Passa alla modalità scura',
    },
    hero: {
      scrollToPrices: 'Vedi i prezzi',
    },
    prices: {
      servicesTitle: 'Servizi',
      servicesHeading: 'Precisione & Prezzi',
      paymentsLabel: 'Metodi di pagamento',
      bookAction: 'Prenota',
      selectServiceHint: 'Seleziona un servizio per prenotare',
    },
    barbers: {
      bookWith: (name) => `Prenota con ${name}`,
      teamLabel: 'Barbers',
      galleryLabel: 'Galleria',
      galleryOpen: (count) => `Galleria (${count})`,
      galleryPrev: 'Foto precedente',
      galleryNext: 'Foto successiva',
      galleryCloseAria: 'Chiudi galleria',
    },
    location: {
      eyebrow: 'Studio & Orari',
      hoursLabel: 'Orari di apertura',
      parkingButton: 'Info arrivo & parcheggio',
      routeButton: 'Apri percorso',
      ownerLabel: 'Titolare',
      contactLabel: 'Contatti',
      phoneLabel: 'Telefono',
      emailLabel: 'E-mail',
      mapAlt: 'Mappa della sede Marena Cutz in Kasernenstrasse 4 a Bülach',
      regionLabel: 'Bülach · Zurigo Nord',
    },
    social: {
      eyebrow: 'Instagram & TikTok',
      instagramAria: 'Apri Instagram',
      tiktokAria: 'Apri TikTok',
    },
    booking: {
      closeAria: 'Chiudi finestra di prenotazione',
      slotsCount: (n) =>
        n > 10 ? 'Oltre 10 posti liberi' : n === 1 ? '1 posto libero' : `${n} posti liberi`,
      availabilityCountShort: (n) =>
        n > 10 ? 'Oltre 10 liberi' : n === 1 ? '1 libero' : `${n} liberi`,
      nextSlotInlineJoin: ', prossimo ',
      searchingNextSlot: 'Ricerca del prossimo appuntamento…',
      bookButtonTitle: 'Prenota appuntamento',
      nextSlotShort: 'Prossimo',
      noSlots: 'Tutto esaurito',
      barberLabel: 'Barber',
      serviceLabel: 'Servizio',
      dateLabel: 'Data',
      timesLabel: 'Orari disponibili',
      prevMonthLabel: 'Mese precedente',
      nextMonthLabel: 'Mese successivo',
      loadingLabel: 'Caricamento disponibilità…',
      loadErrorLabel:
        'Impossibile caricare gli orari live. Puoi prenotare direttamente su localsearch.',
      pickTimePrompt: 'Seleziona una data e un orario.',
      noTimesForDate: 'Nessun orario disponibile in questa data.',
      deepLinkHint:
        'Barber, servizio e data sono già preselezionati su localsearch — conferma solo l’orario e i tuoi dati.',
      continueAtPortal: 'Completa prenotazione su localsearch',
      windowNote: 'Prossime 3 settimane',
      backToPoliciesLabel: 'Regole',
      calendarDrawerTitle: 'Scegli appuntamento',
      inquiryButtonLabel: 'Altre date su richiesta',
      inquiryHint:
        'Al momento non ci sono orari online per questo servizio — inviaci una richiesta via e-mail.',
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
      imprint: 'Note legali',
      privacy: 'Privacy',
    },
    legal: {
      backHome: 'Torna alla home',
      eyebrow: 'Note legali',
      countrySwitzerland: 'Svizzera',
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
