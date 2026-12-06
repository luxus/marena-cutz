import type { SiteLocale } from './i18n';

export interface OpeningHourItem {
  day: string;
  hours: string;
}

export interface SwissOpeningStatus {
  isOpen: boolean;
  todayIndex: number;
  todayDay: string;
  label: string;
  sublabel: string;
}

const WEEKDAYS_DE = [
  'Montag',
  'Dienstag',
  'Mittwoch',
  'Donnerstag',
  'Freitag',
  'Samstag',
  'Sonntag',
] as const;

const DAY_INDEX_BY_NAME: Record<string, number> = {
  montag: 0,
  monday: 0,
  lundi: 0,
  lunedì: 0,
  lunedi: 0,
  dienstag: 1,
  tuesday: 1,
  mardi: 1,
  martedì: 1,
  martedi: 1,
  mittwoch: 2,
  wednesday: 2,
  mercredi: 2,
  mercoledì: 2,
  mercoledi: 2,
  donnerstag: 3,
  thursday: 3,
  jeudi: 3,
  giovedì: 3,
  giovedi: 3,
  freitag: 4,
  friday: 4,
  vendredi: 4,
  venerdì: 4,
  venerdi: 4,
  samstag: 5,
  saturday: 5,
  samedi: 5,
  sabato: 5,
  sonntag: 6,
  sunday: 6,
  dimanche: 6,
  domenica: 6,
};

const WEEKDAYS_SHORT_BY_LOCALE: Record<SiteLocale, readonly string[]> = {
  de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  fr: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  it: ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'],
};

const CLOSED_KEYWORDS = ['geschlossen', 'closed', 'fermé', 'ferme', 'chiuso'];

interface StatusCopy {
  openLabel: string;
  closedLabel: string;
  todayUntil: (time: string) => string;
  todayFrom: (time: string) => string;
  nextOpen: (shortDay: string, time: string) => string;
  byRequest: string;
}

const STATUS_COPY: Record<SiteLocale, StatusCopy> = {
  de: {
    openLabel: 'Jetzt geöffnet',
    closedLabel: 'Geschlossen',
    todayUntil: (t) => `Heute bis ${t}`,
    todayFrom: (t) => `Heute ab ${t}`,
    nextOpen: (d, t) => `${d} ab ${t}`,
    byRequest: 'Zeiten auf Anfrage',
  },
  en: {
    openLabel: 'Open now',
    closedLabel: 'Closed',
    todayUntil: (t) => `Today until ${t}`,
    todayFrom: (t) => `Today from ${t}`,
    nextOpen: (d, t) => `${d} from ${t}`,
    byRequest: 'Hours on request',
  },
  fr: {
    openLabel: 'Ouvert',
    closedLabel: 'Fermé',
    todayUntil: (t) => `Aujourd'hui jusqu'à ${t}`,
    todayFrom: (t) => `Aujourd'hui dès ${t}`,
    nextOpen: (d, t) => `${d} dès ${t}`,
    byRequest: 'Horaires sur demande',
  },
  it: {
    openLabel: 'Aperto ora',
    closedLabel: 'Chiuso',
    todayUntil: (t) => `Oggi fino alle ${t}`,
    todayFrom: (t) => `Oggi dalle ${t}`,
    nextOpen: (d, t) => `${d} dalle ${t}`,
    byRequest: 'Orari su richiesta',
  },
};

export function parseTimeRange(
  hoursStr: string
): { openMin: number; closeMin: number; openText: string; closeText: string } | null {
  const normalized = hoursStr.trim();
  const lower = normalized.toLowerCase();
  if (!normalized || CLOSED_KEYWORDS.some((kw) => lower.includes(kw))) {
    return null;
  }

  const match = normalized.match(/(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})/);
  if (!match) return null;

  const openHour = Number(match[1]);
  const openMinute = Number(match[2]);
  const closeHour = Number(match[3]);
  const closeMinute = Number(match[4]);

  return {
    openMin: openHour * 60 + openMinute,
    closeMin: closeHour * 60 + closeMinute,
    openText: `${String(openHour).padStart(2, '0')}:${String(openMinute).padStart(2, '0')}`,
    closeText: `${String(closeHour).padStart(2, '0')}:${String(closeMinute).padStart(2, '0')}`,
  };
}

function getZurichTimeParts(now: Date): {
  weekdayDe: string;
  weekdayIndex: number;
  minutesOfDay: number;
} {
  const formatter = new Intl.DateTimeFormat('de-CH', {
    timeZone: 'Europe/Zurich',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const weekdayPart = parts.find((p) => p.type === 'weekday')?.value ?? 'Montag';
  const hourPart = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minutePart = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

  const normalizedHour = hourPart === 24 ? 0 : hourPart;
  const idx =
    DAY_INDEX_BY_NAME[weekdayPart.trim().toLowerCase()] ??
    WEEKDAYS_DE.findIndex((d) => d.toLowerCase() === weekdayPart.toLowerCase());

  return {
    weekdayDe: WEEKDAYS_DE[idx === -1 ? 0 : idx] ?? weekdayPart,
    weekdayIndex: idx === -1 ? 0 : idx,
    minutesOfDay: normalizedHour * 60 + minutePart,
  };
}

export function getSwissOpeningStatus(
  openingHours: OpeningHourItem[],
  now: Date = new Date(),
  locale: SiteLocale = 'de'
): SwissOpeningStatus {
  const copy = STATUS_COPY[locale] ?? STATUS_COPY.de;
  const shortDays = WEEKDAYS_SHORT_BY_LOCALE[locale] ?? WEEKDAYS_SHORT_BY_LOCALE.de;
  const { weekdayDe, weekdayIndex, minutesOfDay } = getZurichTimeParts(now);

  let todayIndex = openingHours.findIndex((row) => {
    const idx = DAY_INDEX_BY_NAME[row.day.trim().toLowerCase()];
    return idx === weekdayIndex;
  });
  if (todayIndex === -1) {
    todayIndex = weekdayIndex < openingHours.length ? weekdayIndex : 0;
  }

  const todayRow = openingHours[todayIndex];
  const todayDay = todayRow?.day ?? WEEKDAYS_DE[weekdayIndex] ?? weekdayDe;
  const todayRange = todayRow ? parseTimeRange(todayRow.hours) : null;

  if (todayRange && minutesOfDay >= todayRange.openMin && minutesOfDay < todayRange.closeMin) {
    return {
      isOpen: true,
      todayIndex,
      todayDay,
      label: copy.openLabel,
      sublabel: copy.todayUntil(todayRange.closeText),
    };
  }

  if (todayRange && minutesOfDay < todayRange.openMin) {
    return {
      isOpen: false,
      todayIndex,
      todayDay,
      label: copy.closedLabel,
      sublabel: copy.todayFrom(todayRange.openText),
    };
  }

  const len = openingHours.length;
  for (let offset = 1; offset <= len; offset++) {
    const nextIdx = (todayIndex + offset) % len;
    const candidate = openingHours[nextIdx];
    if (!candidate) continue;
    const range = parseTimeRange(candidate.hours);
    if (range) {
      const candidateDayIdx = DAY_INDEX_BY_NAME[candidate.day.trim().toLowerCase()] ?? nextIdx;
      const shortDay = shortDays[candidateDayIdx] ?? candidate.day;
      return {
        isOpen: false,
        todayIndex,
        todayDay,
        label: copy.closedLabel,
        sublabel: copy.nextOpen(shortDay, range.openText),
      };
    }
  }

  return {
    isOpen: false,
    todayIndex,
    todayDay,
    label: copy.closedLabel,
    sublabel: copy.byRequest,
  };
}
