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
    pickerAria: string;
    fontPickerAria: string;
    logoAccentAria: string;
    studioLabel: string;
    paleLabel: string;
    softLabel: string;
  };
  hero: {
    scrollToPrices: string;
    googleReviews: (rating: string, count: string) => string;
    googleReviewsAria: string;
  };
  prices: {
    servicesTitle: string;
    servicesHeading: string;
    paymentsLabel: string;
    bookAction: string;
    selectServiceHint: string;
    allPricesChfNote: string;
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
    continueToDetails: string;
    acceptPoliciesLabel: string;
    continueAtPortalBackup: string;
    detailsDrawerTitle: string;
    changeSlotLabel: string;
    emailLabel: string;
    firstNameLabel: string;
    lastNameLabel: string;
    phoneLabel: string;
    phoneOptionalHint: string;
    marketingOptInLabel: string;
    cashOnlyReminder: string;
    submitBookingLabel: string;
    submittingBookingLabel: string;
    backupPortalInlineLabel: string;
    otpNoticeTitle: string;
    otpNoticeBody: string;
    otpSendSmsLabel: string;
    otpSendEmailLabel: string;
    otpSendingLabel: string;
    otpCodeLabel: string;
    otpCodeSentSms: (target: string) => string;
    otpCodeSentEmail: (target: string) => string;
    otpVerifyLabel: string;
    otpVerifyingLabel: string;
    otpResendEmailLabel: string;
    otpVerifiedLabel: string;
    otpInvalidError: string;
    otpExpiredError: string;
    otpMultipleClientsError: string;
    otpGenericError: string;
    slotUnavailableError: string;
    pickAnotherTimeLabel: string;
    alreadyRegisteredError: string;
    bookingLimitError: string;
    unsupportedFormNotice: string;
    bookingGenericError: string;
    fallbackPortalCta: string;
    confirmedDrawerTitle: string;
    confirmedHeading: string;
    confirmedPendingHeading: string;
    confirmedEmailNote: (email: string) => string;
    confirmedCashNote: string;
    confirmedAddressNote: string;
    doneLabel: string;
    returningCustomerTitle: string;
    returningCustomerHint: string;
    returningCustomerOpenLabel: string;
    returningCustomerCloseLabel: string;
    otpContactLabel: string;
    otpContactPlaceholder: string;
    otpInvalidContactError: string;
    otpNotFoundError: string;
    otpChangeContactLabel: string;
    otpLogoutLabel: string;
    otpVerifiedAs: (target: string) => string;
    anyBarberTitle: string;
    anyBarberSubtitle: string;
    chooseBarberTitle: string;
    chooseServiceTitle: string;
    priceFromPrefix: string;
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
      pickerAria: 'Farbschema wählen',
      fontPickerAria: 'Schriftart wählen',
      logoAccentAria: 'Logo-Farbe wählen',
      studioLabel: 'Studio',
      paleLabel: 'Pale',
      softLabel: 'Soft',
    },
    hero: {
      scrollToPrices: 'Preise ansehen',
      googleReviews: (rating, count) => `${rating} Durchschnitt aus ${count} Google-Bewertungen`,
      googleReviewsAria: 'Google-Bewertungen für Marena Cutz ansehen',
    },
    prices: {
      servicesTitle: 'Services',
      servicesHeading: 'Services & Preise',
      paymentsLabel: 'Zahlungsmittel',
      bookAction: 'Buchen',
      selectServiceHint: 'Service auswählen zum Termin vereinbaren',
      allPricesChfNote: 'Alle Preise in CHF',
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
      nextSlotInlineJoin: ', nächster: ',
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
        'Barber, Service und Datum sind bei localsearch bereits vorgewählt. Dort nur noch Zeit bestätigen & Angaben ausfüllen.',
      continueAtPortal: 'Buchung auf localsearch abschliessen',
      windowNote: 'Nächste 3 Wochen',
      backToPoliciesLabel: 'Richtlinien',
      calendarDrawerTitle: 'Termin wählen',
      inquiryButtonLabel: 'Andere Termine auf Anfrage',
      inquiryHint:
        'Für diesen Service sind online aktuell keine Termine frei. Sende uns gerne eine unverbindliche Terminanfrage per E-Mail.',
      continueToDetails: 'Weiter',
      acceptPoliciesLabel: 'Akzeptieren',
      continueAtPortalBackup: 'Oder direkt auf localsearch buchen',
      detailsDrawerTitle: 'Deine Angaben',
      changeSlotLabel: 'Ändern',
      emailLabel: 'E-Mail',
      firstNameLabel: 'Vorname',
      lastNameLabel: 'Nachname',
      phoneLabel: 'Telefon',
      phoneOptionalHint: 'Optional (für SMS-Erinnerung)',
      marketingOptInLabel: 'Aktuelle Informationen & Aktionen erhalten',
      cashOnlyReminder: 'Zahlung vor Ort: nur Barzahlung möglich.',
      submitBookingLabel: 'Termin verbindlich buchen',
      submittingBookingLabel: 'Termin wird gebucht…',
      backupPortalInlineLabel: 'Lieber auf localsearch buchen',
      otpNoticeTitle: 'Konto bestätigen',
      otpNoticeBody:
        'Mit dieser E-Mail besteht bereits ein Kundenprofil. Bitte bestätige kurz mit einem 6-stelligen Einmalcode.',
      otpSendSmsLabel: 'Code per SMS senden',
      otpSendEmailLabel: 'Code per E-Mail senden',
      otpSendingLabel: 'Code wird gesendet…',
      otpCodeLabel: '6-stelliger Bestätigungscode',
      otpCodeSentSms: (target) => `Code per SMS an ${target} gesendet.`,
      otpCodeSentEmail: (target) => `Code per E-Mail an ${target} gesendet.`,
      otpVerifyLabel: 'Code bestätigen',
      otpVerifyingLabel: 'Code wird geprüft…',
      otpResendEmailLabel: 'Code per E-Mail erneut senden',
      otpVerifiedLabel: 'Verifiziert',
      otpInvalidError: 'Dieser Code ist ungültig. Bitte prüfe die 6 Ziffern.',
      otpExpiredError: 'Der Code ist abgelaufen. Bitte fordere einen neuen Code an.',
      otpMultipleClientsError: 'Mehrere Profile gefunden: bitte sende den Code direkt per E-Mail.',
      otpGenericError:
        'Code konnte gerade nicht verarbeitet werden. Du kannst direkt über localsearch buchen.',
      slotUnavailableError:
        'Dieser Termin ist inzwischen vergriffen. Bitte wähle eine andere Uhrzeit.',
      pickAnotherTimeLabel: 'Andere Zeit wählen',
      alreadyRegisteredError: 'Für diesen Termin besteht bereits eine Buchung.',
      bookingLimitError:
        'Das Buchungslimit wurde erreicht. Bitte kontaktiere das Studio oder buche über localsearch.',
      unsupportedFormNotice:
        'Für diesen Service werden weitere Angaben benötigt. Bitte schliesse die Buchung direkt auf localsearch ab.',
      bookingGenericError:
        'Die direkte Buchung ist fehlgeschlagen. Deine Angaben sind unten für localsearch vorbereitet.',
      fallbackPortalCta: 'Mit Angaben auf localsearch abschliessen',
      confirmedDrawerTitle: 'Termin bestätigt',
      confirmedHeading: 'Dein Termin ist gebucht',
      confirmedPendingHeading: 'Deine Terminanfrage wurde gesendet',
      confirmedEmailNote: (email) => `Eine Bestätigung wurde an ${email} gesendet.`,
      confirmedCashNote: 'Zahlung vor Ort: Nur Barzahlung möglich.',
      confirmedAddressNote: 'Kasernenstrasse 4, 8180 Bülach · Gelbe Kundenparkplätze Nr. 1/2/3',
      doneLabel: 'Fertig',
      returningCustomerTitle: 'Schon Kunde?',
      returningCustomerHint: 'Mit E-Mail oder Handynummer anmelden & Daten automatisch ausfüllen',
      returningCustomerOpenLabel: 'Anmelden',
      returningCustomerCloseLabel: 'Schliessen',
      otpContactLabel: 'E-Mail oder Handynummer',
      otpContactPlaceholder: 'name@beispiel.ch oder 079 123 45 67',
      otpInvalidContactError: 'Bitte gib eine gültige E-Mail-Adresse oder Telefonnummer ein.',
      otpNotFoundError:
        'Kein Profil zu dieser E-Mail oder Nummer gefunden. Du kannst einfach unten direkt buchen.',
      otpChangeContactLabel: 'Andere E-Mail/Nummer',
      otpLogoutLabel: 'Abmelden',
      otpVerifiedAs: (target) => `Angemeldet als ${target}`,
      anyBarberTitle: 'Beliebiger Barber',
      anyBarberSubtitle: 'Wer zuerst frei ist',
      chooseBarberTitle: 'Barber wählen',
      chooseServiceTitle: 'Service wählen',
      priceFromPrefix: 'ab ',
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
      pickerAria: 'Select theme',
      fontPickerAria: 'Choose typeface',
      logoAccentAria: 'Choose logo color',
      studioLabel: 'Studio',
      paleLabel: 'Pale',
      softLabel: 'Soft',
    },
    hero: {
      scrollToPrices: 'View prices',
      googleReviews: (rating, count) => `${rating} average across ${count} Google reviews`,
      googleReviewsAria: 'View Google reviews for Marena Cutz',
    },
    prices: {
      servicesTitle: 'Services',
      servicesHeading: 'Services & Pricing',
      paymentsLabel: 'Accepted payments',
      bookAction: 'Book',
      selectServiceHint: 'Select a service to book an appointment',
      allPricesChfNote: 'All prices in CHF',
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
      nextSlotInlineJoin: ', next: ',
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
        'Barber, service and date are pre-selected on localsearch. Just confirm the time & enter your details.',
      continueAtPortal: 'Complete booking on localsearch',
      windowNote: 'Next 3 weeks',
      backToPoliciesLabel: 'Policies',
      calendarDrawerTitle: 'Select Appointment',
      inquiryButtonLabel: 'Other dates on request',
      inquiryHint:
        'No online slots are currently available for this service. Feel free to send us a booking inquiry by email.',
      continueToDetails: 'Continue',
      acceptPoliciesLabel: 'Accept',
      continueAtPortalBackup: 'Or book directly on localsearch',
      detailsDrawerTitle: 'Your Details',
      changeSlotLabel: 'Change',
      emailLabel: 'Email',
      firstNameLabel: 'First name',
      lastNameLabel: 'Last name',
      phoneLabel: 'Phone',
      phoneOptionalHint: 'Optional (for SMS reminders)',
      marketingOptInLabel: 'Receive updates & promotions',
      cashOnlyReminder: 'Payment on site: cash only.',
      submitBookingLabel: 'Confirm booking',
      submittingBookingLabel: 'Booking appointment…',
      backupPortalInlineLabel: 'Book on localsearch instead',
      otpNoticeTitle: 'Verify your profile',
      otpNoticeBody:
        'This email already has a client profile. Please verify with a 6-digit one-time code.',
      otpSendSmsLabel: 'Send code via SMS',
      otpSendEmailLabel: 'Send code via email',
      otpSendingLabel: 'Sending code…',
      otpCodeLabel: '6-digit verification code',
      otpCodeSentSms: (target) => `Code sent via SMS to ${target}.`,
      otpCodeSentEmail: (target) => `Code sent via email to ${target}.`,
      otpVerifyLabel: 'Verify code',
      otpVerifyingLabel: 'Verifying code…',
      otpResendEmailLabel: 'Resend code via email',
      otpVerifiedLabel: 'Verified',
      otpInvalidError: 'That code is invalid. Please check the 6 digits.',
      otpExpiredError: 'This code has expired. Please request a new one.',
      otpMultipleClientsError:
        'Multiple profiles matched. Please send the verification code via email.',
      otpGenericError:
        'Could not process the code right now. You can complete booking directly on localsearch.',
      slotUnavailableError: 'This time slot is no longer available. Please pick another time.',
      pickAnotherTimeLabel: 'Pick another time',
      alreadyRegisteredError: 'A booking already exists for this slot.',
      bookingLimitError: 'Booking limit reached. Please contact the shop or book on localsearch.',
      unsupportedFormNotice:
        'This service requires additional fields. Please complete your booking on localsearch.',
      bookingGenericError:
        'Direct booking could not be completed. Your details are ready for localsearch below.',
      fallbackPortalCta: 'Continue with details on localsearch',
      confirmedDrawerTitle: 'Appointment Confirmed',
      confirmedHeading: 'Your appointment is booked',
      confirmedPendingHeading: 'Your appointment request was sent',
      confirmedEmailNote: (email) => `A confirmation has been sent to ${email}.`,
      confirmedCashNote: 'On-site payment: cash only.',
      confirmedAddressNote: 'Kasernenstrasse 4, 8180 Bülach · Yellow customer parking 1/2/3',
      doneLabel: 'Done',
      returningCustomerTitle: 'Already a client?',
      returningCustomerHint: 'Sign in with email or mobile number to auto-fill your details',
      returningCustomerOpenLabel: 'Sign in',
      returningCustomerCloseLabel: 'Close',
      otpContactLabel: 'Email or mobile number',
      otpContactPlaceholder: 'name@example.com or 079 123 45 67',
      otpInvalidContactError: 'Please enter a valid email address or phone number.',
      otpNotFoundError: 'No profile found for that email or number. You can book directly below.',
      otpChangeContactLabel: 'Change email/number',
      otpLogoutLabel: 'Sign out',
      otpVerifiedAs: (target) => `Signed in as ${target}`,
      anyBarberTitle: 'Any available barber',
      anyBarberSubtitle: 'Whoever is free first',
      chooseBarberTitle: 'Choose barber',
      chooseServiceTitle: 'Choose service',
      priceFromPrefix: 'from ',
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
      pickerAria: 'Choisir un thème',
      fontPickerAria: 'Choisir la police',
      logoAccentAria: 'Choisir la couleur du logo',
      studioLabel: 'Studio',
      paleLabel: 'Pale',
      softLabel: 'Soft',
    },
    hero: {
      scrollToPrices: 'Voir les tarifs',
      googleReviews: (rating, count) => `${rating} en moyenne sur ${count} avis Google`,
      googleReviewsAria: 'Voir les avis Google de Marena Cutz',
    },
    prices: {
      servicesTitle: 'Prestations',
      servicesHeading: 'Prestations & Tarifs',
      paymentsLabel: 'Paiements acceptés',
      bookAction: 'Réserver',
      selectServiceHint: 'Choisissez une prestation pour réserver',
      allPricesChfNote: 'Tous les prix en CHF',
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
      nextSlotInlineJoin: ', prochain : ',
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
        'Barber, prestation et date sont présélectionnés sur localsearch. Confirmez l’heure et vos coordonnées.',
      continueAtPortal: 'Finaliser la réservation sur localsearch',
      windowNote: '3 prochaines semaines',
      backToPoliciesLabel: 'Conditions',
      calendarDrawerTitle: 'Choisir un créneau',
      inquiryButtonLabel: 'Autres créneaux sur demande',
      inquiryHint:
        'Aucun créneau en ligne n’est disponible actuellement pour cette prestation. Envoyez-nous une demande par e-mail.',
      continueToDetails: 'Continuer',
      acceptPoliciesLabel: 'Accepter',
      continueAtPortalBackup: 'Ou réserver directement sur localsearch',
      detailsDrawerTitle: 'Vos coordonnées',
      changeSlotLabel: 'Modifier',
      emailLabel: 'E-mail',
      firstNameLabel: 'Prénom',
      lastNameLabel: 'Nom',
      phoneLabel: 'Téléphone',
      phoneOptionalHint: 'Optionnel (pour rappel SMS)',
      marketingOptInLabel: 'Recevoir les actualités et offres',
      cashOnlyReminder: 'Paiement sur place : espèces uniquement.',
      submitBookingLabel: 'Confirmer le rendez-vous',
      submittingBookingLabel: 'Réservation en cours…',
      backupPortalInlineLabel: 'Réserver plutôt sur localsearch',
      otpNoticeTitle: 'Vérifier votre profil',
      otpNoticeBody:
        'Un profil client existe déjà pour cet e-mail. Confirmez avec un code à 6 chiffres.',
      otpSendSmsLabel: 'Envoyer le code par SMS',
      otpSendEmailLabel: 'Envoyer le code par e-mail',
      otpSendingLabel: 'Envoi du code…',
      otpCodeLabel: 'Code de vérification à 6 chiffres',
      otpCodeSentSms: (target) => `Code envoyé par SMS au ${target}.`,
      otpCodeSentEmail: (target) => `Code envoyé par e-mail à ${target}.`,
      otpVerifyLabel: 'Vérifier le code',
      otpVerifyingLabel: 'Vérification…',
      otpResendEmailLabel: 'Renvoyer par e-mail',
      otpVerifiedLabel: 'Vérifié',
      otpInvalidError: 'Code invalide. Veuillez vérifier les 6 chiffres.',
      otpExpiredError: 'Ce code a expiré. Veuillez en demander un nouveau.',
      otpMultipleClientsError: 'Plusieurs profils trouvés. Veuillez envoyer le code par e-mail.',
      otpGenericError:
        'Impossible de vérifier le code pour le moment. Vous pouvez réserver sur localsearch.',
      slotUnavailableError: 'Ce créneau n’est plus disponible. Veuillez choisir un autre horaire.',
      pickAnotherTimeLabel: 'Choisir un autre horaire',
      alreadyRegisteredError: 'Une réservation existe déjà pour ce créneau.',
      bookingLimitError:
        'Limite de réservation atteinte. Contactez le salon ou réservez sur localsearch.',
      unsupportedFormNotice:
        'Cette prestation demande des informations supplémentaires. Finalisez sur localsearch.',
      bookingGenericError:
        'La réservation directe a échoué. Vos coordonnées sont prêtes pour localsearch ci-dessous.',
      fallbackPortalCta: 'Finaliser avec vos infos sur localsearch',
      confirmedDrawerTitle: 'Rendez-vous confirmé',
      confirmedHeading: 'Votre rendez-vous est réservé',
      confirmedPendingHeading: 'Votre demande de rendez-vous est envoyée',
      confirmedEmailNote: (email) => `Une confirmation a été envoyée à ${email}.`,
      confirmedCashNote: 'Paiement sur place : espèces uniquement.',
      confirmedAddressNote: 'Kasernenstrasse 4, 8180 Bülach · Places clients jaunes n° 1/2/3',
      doneLabel: 'Terminer',
      returningCustomerTitle: 'Déjà client ?',
      returningCustomerHint: 'Connectez-vous par e-mail ou téléphone pour préremplir vos infos',
      returningCustomerOpenLabel: 'Se connecter',
      returningCustomerCloseLabel: 'Fermer',
      otpContactLabel: 'E-mail ou numéro de téléphone',
      otpContactPlaceholder: 'nom@exemple.ch ou 079 123 45 67',
      otpInvalidContactError: 'Veuillez saisir une adresse e-mail ou un numéro valide.',
      otpNotFoundError:
        'Aucun profil trouvé pour cet e-mail ou numéro. Vous pouvez réserver directement ci-dessous.',
      otpChangeContactLabel: 'Autre e-mail/numéro',
      otpLogoutLabel: 'Déconnexion',
      otpVerifiedAs: (target) => `Connecté en tant que ${target}`,
      anyBarberTitle: 'N’importe quel barber',
      anyBarberSubtitle: 'Le premier disponible',
      chooseBarberTitle: 'Choisir un barber',
      chooseServiceTitle: 'Choisir une prestation',
      priceFromPrefix: 'dès ',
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
      pickerAria: 'Seleziona tema',
      fontPickerAria: 'Scegli il carattere',
      logoAccentAria: 'Scegli il colore del logo',
      studioLabel: 'Studio',
      paleLabel: 'Pale',
      softLabel: 'Soft',
    },
    hero: {
      scrollToPrices: 'Vedi i prezzi',
      googleReviews: (rating, count) => `${rating} di media su ${count} recensioni Google`,
      googleReviewsAria: 'Vedi le recensioni Google di Marena Cutz',
    },
    prices: {
      servicesTitle: 'Servizi',
      servicesHeading: 'Servizi & Prezzi',
      paymentsLabel: 'Metodi di pagamento',
      bookAction: 'Prenota',
      selectServiceHint: 'Seleziona un servizio per prenotare',
      allPricesChfNote: 'Tutti i prezzi in CHF',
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
      nextSlotInlineJoin: ', prossimo: ',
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
        'Barber, servizio e data sono già preselezionati su localsearch. Conferma solo l’orario e i tuoi dati.',
      continueAtPortal: 'Completa prenotazione su localsearch',
      windowNote: 'Prossime 3 settimane',
      backToPoliciesLabel: 'Regole',
      calendarDrawerTitle: 'Scegli appuntamento',
      inquiryButtonLabel: 'Altre date su richiesta',
      inquiryHint:
        'Al momento non ci sono orari online per questo servizio. Inviaci una richiesta via e-mail.',
      continueToDetails: 'Continua',
      acceptPoliciesLabel: 'Accetta',
      continueAtPortalBackup: 'Oppure prenota direttamente su localsearch',
      detailsDrawerTitle: 'I tuoi dati',
      changeSlotLabel: 'Modifica',
      emailLabel: 'E-mail',
      firstNameLabel: 'Nome',
      lastNameLabel: 'Cognome',
      phoneLabel: 'Telefono',
      phoneOptionalHint: 'Opzionale (per promemoria SMS)',
      marketingOptInLabel: 'Ricevi aggiornamenti e promozioni',
      cashOnlyReminder: 'Pagamento in sede: solo contanti.',
      submitBookingLabel: 'Conferma appuntamento',
      submittingBookingLabel: 'Prenotazione in corso…',
      backupPortalInlineLabel: 'Prenota su localsearch',
      otpNoticeTitle: 'Verifica il tuo profilo',
      otpNoticeBody:
        'Esiste già un profilo con questa e-mail. Conferma con un codice monouso a 6 cifre.',
      otpSendSmsLabel: 'Invia codice via SMS',
      otpSendEmailLabel: 'Invia codice via e-mail',
      otpSendingLabel: 'Invio codice…',
      otpCodeLabel: 'Codice di verifica a 6 cifre',
      otpCodeSentSms: (target) => `Codice inviato via SMS a ${target}.`,
      otpCodeSentEmail: (target) => `Codice inviato via e-mail a ${target}.`,
      otpVerifyLabel: 'Verifica codice',
      otpVerifyingLabel: 'Verifica in corso…',
      otpResendEmailLabel: 'Invia di nuovo via e-mail',
      otpVerifiedLabel: 'Verificato',
      otpInvalidError: 'Codice non valido. Controlla le 6 cifre.',
      otpExpiredError: 'Il codice è scaduto. Richiedine uno nuovo.',
      otpMultipleClientsError: 'Trovati più profili. Invia il codice direttamente via e-mail.',
      otpGenericError:
        'Impossibile elaborare il codice ora. Puoi prenotare direttamente su localsearch.',
      slotUnavailableError: 'Questo orario non è più disponibile. Scegli un altro orario.',
      pickAnotherTimeLabel: 'Scegli un altro orario',
      alreadyRegisteredError: 'Esiste già una prenotazione per questo orario.',
      bookingLimitError:
        'Limite di prenotazioni raggiunto. Contatta il salone o prenota su localsearch.',
      unsupportedFormNotice:
        'Questo servizio richiede campi aggiuntivi. Completa la prenotazione su localsearch.',
      bookingGenericError:
        'Prenotazione diretta non riuscita. I tuoi dati sono pronti per localsearch qui sotto.',
      fallbackPortalCta: 'Completa con i dati su localsearch',
      confirmedDrawerTitle: 'Appuntamento confermato',
      confirmedHeading: 'Il tuo appuntamento è prenotato',
      confirmedPendingHeading: 'La richiesta di appuntamento è stata inviata',
      confirmedEmailNote: (email) => `Una conferma è stata inviata a ${email}.`,
      confirmedCashNote: 'Pagamento in sede: solo contanti.',
      confirmedAddressNote: 'Kasernenstrasse 4, 8180 Bülach · Parcheggi gialli clienti n. 1/2/3',
      doneLabel: 'Fatto',
      returningCustomerTitle: 'Già cliente?',
      returningCustomerHint: 'Accedi con e-mail o numero per compilare automaticamente i tuoi dati',
      returningCustomerOpenLabel: 'Accedi',
      returningCustomerCloseLabel: 'Chiudi',
      otpContactLabel: 'E-mail o numero di cellulare',
      otpContactPlaceholder: 'nome@esempio.ch o 079 123 45 67',
      otpInvalidContactError: 'Inserisci un indirizzo e-mail o un numero di telefono valido.',
      otpNotFoundError:
        'Nessun profilo trovato per questa e-mail o numero. Puoi prenotare direttamente qui sotto.',
      otpChangeContactLabel: 'Altra e-mail/numero',
      otpLogoutLabel: 'Esci',
      otpVerifiedAs: (target) => `Accesso effettuato come ${target}`,
      anyBarberTitle: 'Qualsiasi barber',
      anyBarberSubtitle: 'Il primo disponibile',
      chooseBarberTitle: 'Scegli il barber',
      chooseServiceTitle: 'Scegli il servizio',
      priceFromPrefix: 'da ',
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
