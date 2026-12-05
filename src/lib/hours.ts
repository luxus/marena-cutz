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

const WEEKDAYS_SHORT: Record<string, string> = {
  montag: 'Mo',
  dienstag: 'Di',
  mittwoch: 'Mi',
  donnerstag: 'Do',
  freitag: 'Fr',
  samstag: 'Sa',
  sonntag: 'So',
};

function parseTimeRange(
  hoursStr: string
): { openMin: number; closeMin: number; openText: string; closeText: string } | null {
  const normalized = hoursStr.trim();
  if (!normalized || normalized.toLowerCase().includes('geschlossen')) {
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

function getZurichTimeParts(now: Date): { weekdayDe: string; minutesOfDay: number } {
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

  // Some ICU builds emit "24" for midnight in 24h mode
  const normalizedHour = hourPart === 24 ? 0 : hourPart;

  return {
    weekdayDe: weekdayPart,
    minutesOfDay: normalizedHour * 60 + minutePart,
  };
}

export function getSwissOpeningStatus(
  openingHours: OpeningHourItem[],
  now: Date = new Date()
): SwissOpeningStatus {
  const { weekdayDe, minutesOfDay } = getZurichTimeParts(now);
  const normalizedWeekday = weekdayDe.toLowerCase();

  let todayIndex = openingHours.findIndex(
    (row) => row.day.trim().toLowerCase() === normalizedWeekday
  );
  if (todayIndex === -1) {
    todayIndex = WEEKDAYS_DE.findIndex((d) => d.toLowerCase() === normalizedWeekday);
  }
  if (todayIndex === -1) todayIndex = 0;

  const todayRow = openingHours[todayIndex];
  const todayDay = todayRow?.day ?? WEEKDAYS_DE[todayIndex] ?? weekdayDe;
  const todayRange = todayRow ? parseTimeRange(todayRow.hours) : null;

  if (todayRange && minutesOfDay >= todayRange.openMin && minutesOfDay < todayRange.closeMin) {
    return {
      isOpen: true,
      todayIndex,
      todayDay,
      label: 'Jetzt geöffnet',
      sublabel: `Heute bis ${todayRange.closeText}`,
    };
  }

  // Opening later today
  if (todayRange && minutesOfDay < todayRange.openMin) {
    return {
      isOpen: false,
      todayIndex,
      todayDay,
      label: 'Geschlossen',
      sublabel: `Heute ab ${todayRange.openText}`,
    };
  }

  // Find next open day
  const len = openingHours.length;
  for (let offset = 1; offset <= len; offset++) {
    const nextIdx = (todayIndex + offset) % len;
    const candidate = openingHours[nextIdx];
    if (!candidate) continue;
    const range = parseTimeRange(candidate.hours);
    if (range) {
      const shortDay = WEEKDAYS_SHORT[candidate.day.trim().toLowerCase()] ?? candidate.day;
      return {
        isOpen: false,
        todayIndex,
        todayDay,
        label: 'Geschlossen',
        sublabel: `${shortDay} ab ${range.openText}`,
      };
    }
  }

  return {
    isOpen: false,
    todayIndex,
    todayDay,
    label: 'Geschlossen',
    sublabel: 'Zeiten auf Anfrage',
  };
}
