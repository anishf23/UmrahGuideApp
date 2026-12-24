import { CalculationMethod, Coordinates, Prayer, PrayerTimes } from 'adhan';
import {
  GeoCoords,
  getDeviceTimeZone,
  MAKKAH_COORDS,
  MAKKAH_TIMEZONE,
} from './location';

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerScheduleItem {
  key: PrayerKey;
  label: string;
  /** Short 12-hour time without meridiem (e.g. "5:34"). */
  shortTime: string;
  /** Short meridiem label ("AM" or "PM"). */
  meridiem: 'AM' | 'PM';
  /** Full 12-hour time with meridiem in active timezone (e.g. "3:28 PM"). */
  fullTime: string;
  /** Exact calculated timestamp. */
  date: Date;
  isNext: boolean;
}

export interface PrayerSummary {
  /** Active IANA timezone (e.g. "Asia/Kolkata" or "Asia/Riyadh"). */
  timeZone: string;
  /** Short readable timezone badge (e.g. "IST" or "GMT+3"). */
  timeZoneLabel: string;
  dateLabel: string;
  /** Live current time with seconds in active timezone (e.g. "1:42:08 PM"). */
  currentTimeLabel: string;
  prayers: PrayerScheduleItem[];
  nextPrayer: PrayerScheduleItem;
  /** Live countdown to the next prayer (e.g. "in 01:42:18"). */
  countdownLabel: string;
  /** Remaining milliseconds until the next prayer. */
  remainingMs: number;
  /** True when GPS longitude solar time is > 3.5h away from active timezone (e.g. emulator default GPS). */
  isTimeZoneMismatch: boolean;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const pad2 = (value: number): string => (value < 10 ? `0${value}` : `${value}`);

const getZonedParts = (
  date: Date,
  timeZone: string,
): {
  year: number;
  month: number;
  day: number;
  weekday: string;
  hour24: number;
  minute: number;
  second: number;
} => {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const readNum = (type: Intl.DateTimeFormatPartTypes, fallback: number) => {
      const found = parts.find(p => p.type === type)?.value;
      const parsed = found ? parseInt(found, 10) : NaN;
      return Number.isFinite(parsed) ? parsed : fallback;
    };
    const rawHour = readNum('hour', date.getHours());
    const hour24 = rawHour === 24 ? 0 : rawHour;
    const weekday =
      parts.find(p => p.type === 'weekday')?.value ?? WEEKDAYS[date.getDay()];

    return {
      year: readNum('year', date.getFullYear()),
      month: readNum('month', date.getMonth() + 1),
      day: readNum('day', date.getDate()),
      weekday,
      hour24,
      minute: readNum('minute', date.getMinutes()),
      second: readNum('second', date.getSeconds()),
    };
  } catch {
    if (timeZone === MAKKAH_TIMEZONE) {
      const utcMs = date.getTime() + date.getTimezoneOffset() * 60000;
      const makkah = new Date(utcMs + 3 * 3600000);
      return {
        year: makkah.getFullYear(),
        month: makkah.getMonth() + 1,
        day: makkah.getDate(),
        weekday: WEEKDAYS[makkah.getDay()],
        hour24: makkah.getHours(),
        minute: makkah.getMinutes(),
        second: makkah.getSeconds(),
      };
    }
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      weekday: WEEKDAYS[date.getDay()],
      hour24: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds(),
    };
  }
};

const getUtcOffsetHours = (date: Date, timeZone: string): number => {
  const zoned = getZonedParts(date, timeZone);
  const zonedAsUtc = Date.UTC(
    zoned.year,
    zoned.month - 1,
    zoned.day,
    zoned.hour24,
    zoned.minute,
    zoned.second,
  );
  return (zonedAsUtc - date.getTime()) / 3600000;
};

const getShortTimeZoneLabel = (date: Date, timeZone: string): string => {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'short',
    }).formatToParts(date);
    const shortName = parts.find(p => p.type === 'timeZoneName')?.value;
    if (shortName) {
      return shortName;
    }
  } catch {
    // Ignore Intl errors
  }
  return timeZone;
};

const formatTimeParts12 = (
  date: Date,
  timeZone: string,
): { shortTime: string; meridiem: 'AM' | 'PM'; fullTime: string } => {
  const { hour24, minute } = getZonedParts(date, timeZone);
  const meridiem: 'AM' | 'PM' = hour24 >= 12 ? 'PM' : 'AM';
  const h = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const shortTime = `${h}:${pad2(minute)}`;
  return {
    shortTime,
    meridiem,
    fullTime: `${shortTime} ${meridiem}`,
  };
};

const formatClockWithSeconds = (date: Date, timeZone: string): string => {
  const { hour24, minute, second } = getZonedParts(date, timeZone);
  const h = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const meridiem = hour24 >= 12 ? 'PM' : 'AM';
  return `${h}:${pad2(minute)}:${pad2(second)} ${meridiem}`;
};

const formatDateLabel = (date: Date, timeZone: string): string => {
  const { weekday, day, month, year } = getZonedParts(date, timeZone);
  return `${weekday}, ${day} ${MONTHS[month - 1] ?? ''} ${year}`;
};

const formatCountdown = (remainingMs: number): string => {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  }
  return `${pad2(minutes)}:${pad2(seconds)}`;
};

const mapAdhanPrayerToKey = (
  prayer: (typeof Prayer)[keyof typeof Prayer],
): PrayerKey | null => {
  switch (prayer) {
    case Prayer.Fajr:
      return 'fajr';
    case Prayer.Dhuhr:
      return 'dhuhr';
    case Prayer.Asr:
      return 'asr';
    case Prayer.Maghrib:
      return 'maghrib';
    case Prayer.Isha:
      return 'isha';
    default:
      return null;
  }
};

/**
 * Calculates real prayer times for the given GPS coordinates using `adhan`
 * (Umm al-Qura calculation method) and formats every displayed date/time in
 * the active IANA `timeZone` (defaulting to the device's current timezone).
 */
export const getPrayerSummary = (
  coords: GeoCoords = MAKKAH_COORDS,
  now: Date = new Date(),
  timeZone: string = getDeviceTimeZone(),
): PrayerSummary => {
  const coordinates = new Coordinates(coords.latitude, coords.longitude);
  const params = CalculationMethod.UmmAlQura();

  // Compute today's calendar date in the active timezone (local midday prevents UTC day shift inside adhan)
  const zonedNow = getZonedParts(now, timeZone);
  const zonedTodayRef = new Date(
    zonedNow.year,
    zonedNow.month - 1,
    zonedNow.day,
    12,
    0,
    0,
  );
  const todayPrayers = new PrayerTimes(coordinates, zonedTodayRef, params);

  const rawNext = todayPrayers.nextPrayer(now);
  let nextKey: PrayerKey;
  let nextDate: Date;

  if (rawNext === Prayer.None) {
    // After Isha -> roll over to tomorrow's Fajr in active timezone
    const tomorrowRef = new Date(
      zonedNow.year,
      zonedNow.month - 1,
      zonedNow.day + 1,
      12,
      0,
      0,
    );
    const tomorrowPrayers = new PrayerTimes(coordinates, tomorrowRef, params);
    nextKey = 'fajr';
    nextDate = tomorrowPrayers.fajr;
  } else if (rawNext === Prayer.Sunrise) {
    // Skip Sunrise in the 5-fard chip strip; point to Dhuhr
    nextKey = 'dhuhr';
    nextDate = todayPrayers.dhuhr;
  } else {
    const mapped = mapAdhanPrayerToKey(rawNext) ?? 'fajr';
    nextKey = mapped;
    nextDate = todayPrayers[mapped];
  }

  const orderedEntries: ReadonlyArray<{
    key: PrayerKey;
    label: string;
    date: Date;
  }> = [
    { key: 'fajr', label: 'Fajr', date: todayPrayers.fajr },
    { key: 'dhuhr', label: 'Dhuhr', date: todayPrayers.dhuhr },
    { key: 'asr', label: 'Asr', date: todayPrayers.asr },
    { key: 'maghrib', label: 'Maghrib', date: todayPrayers.maghrib },
    { key: 'isha', label: 'Isha', date: todayPrayers.isha },
  ];

  const prayers: PrayerScheduleItem[] = orderedEntries.map(entry => {
    const formatted = formatTimeParts12(entry.date, timeZone);
    return {
      key: entry.key,
      label: entry.label,
      shortTime: formatted.shortTime,
      meridiem: formatted.meridiem,
      fullTime: formatted.fullTime,
      date: entry.date,
      isNext: entry.key === nextKey,
    };
  });

  const nextFormatted = formatTimeParts12(nextDate, timeZone);
  const nextBase = prayers.find(item => item.key === nextKey) ?? prayers[0];
  const nextPrayer: PrayerScheduleItem = {
    ...nextBase,
    date: nextDate,
    shortTime: nextFormatted.shortTime,
    meridiem: nextFormatted.meridiem,
    fullTime: nextFormatted.fullTime,
    isNext: true,
  };

  // Detect emulator default GPS mismatch (e.g. Mountain View -8h vs Asia/Kolkata +5.5h)
  const expectedSolarOffset = coords.longitude / 15;
  const activeTzOffset = getUtcOffsetHours(now, timeZone);
  const isTimeZoneMismatch = Math.abs(expectedSolarOffset - activeTzOffset) > 3.5;

  const remainingMs = Math.max(0, nextDate.getTime() - now.getTime());

  return {
    timeZone,
    timeZoneLabel: getShortTimeZoneLabel(now, timeZone),
    dateLabel: formatDateLabel(now, timeZone),
    currentTimeLabel: formatClockWithSeconds(now, timeZone),
    prayers,
    nextPrayer,
    countdownLabel: `in ${formatCountdown(remainingMs)}`,
    remainingMs,
    isTimeZoneMismatch,
  };
};

/** Backwards-compatible alias defaulting to Makkah coordinates & timezone. */
export const getMakkahPrayerSummary = (now: Date = new Date()): PrayerSummary =>
  getPrayerSummary(MAKKAH_COORDS, now, MAKKAH_TIMEZONE);
