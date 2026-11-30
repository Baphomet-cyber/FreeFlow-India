/**
 * Indian Standard Time (IST / Asia/Kolkata, UTC+05:30) Date & Time Utilities
 * Guarantees consistent calendar-day boundaries regardless of client browser timezone.
 */

export const IST_TIMEZONE = 'Asia/Kolkata';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface DateParts {
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  second: string;
}

function getISTParts(date: Date = new Date()): DateParts {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  });

  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }

  return {
    year: map.year || '2026',
    month: map.month || '01',
    day: map.day || '01',
    hour: map.hour === '24' ? '00' : map.hour || '00',
    minute: map.minute || '00',
    second: map.second || '00'
  };
}

/**
 * Returns today's date in IST as 'YYYY-MM-DD'
 */
export function getTodayISTDateString(now: Date = new Date()): string {
  const p = getISTParts(now);
  return `${p.year}-${p.month}-${p.day}`;
}

/**
 * Returns compact IST date digits 'YYYYMMDD' for ID generation
 */
export function getTodayISTCompact(now: Date = new Date()): string {
  const p = getISTParts(now);
  return `${p.year}${p.month}${p.day}`;
}

/**
 * Returns full IST timestamp string 'YYYY-MM-DD HH:mm:ss'
 */
export function formatISTTimestamp(date: Date = new Date()): string {
  const p = getISTParts(date);
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
}

/**
 * Returns IST time only 'HH:mm:ss'
 */
export function formatISTTimeOnly(date: Date = new Date()): string {
  const p = getISTParts(date);
  return `${p.hour}:${p.minute}:${p.second}`;
}

/**
 * Formats live IST clock string for Navbar display (e.g., "30 Nov 2026 • 10:35:12 PM IST")
 */
export function formatISTLiveClock(date: Date = new Date()): { dateText: string; timeText: string } {
  const dateKey = getTodayISTDateString(date);
  const timeText = date.toLocaleTimeString('en-IN', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
  return {
    dateText: formatDateHuman(dateKey),
    timeText: `${timeText.toUpperCase()} IST`
  };
}

/**
 * Adds or subtracts calendar days from a 'YYYY-MM-DD' string safely using UTC calendar math
 */
export function addDaysToDateString(dateStr: string, daysOffset: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return getTodayISTDateString();
  const utc = new Date(Date.UTC(y, m - 1, d + daysOffset));
  const yy = utc.getUTCFullYear().toString().padStart(4, '0');
  const mm = (utc.getUTCMonth() + 1).toString().padStart(2, '0');
  const dd = utc.getUTCDate().toString().padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Returns a date string offset from Today (IST), e.g., -1 for Yesterday, -6 for Last 7 Days start
 */
export function getOffsetISTDateString(daysOffset: number, now: Date = new Date()): string {
  return addDaysToDateString(getTodayISTDateString(now), daysOffset);
}

/**
 * Extracts canonical 'YYYY-MM-DD' date key (IST) from a record timestamp or explicit dateIst field.
 * Preserves original dates stored in 'YYYY-MM-DD HH:mm:ss' format without altering them.
 */
export function extractDateKeyIST(timestamp: string, explicitDateIst?: string): string {
  if (explicitDateIst && /^\d{4}-\d{2}-\d{2}$/.test(explicitDateIst)) {
    return explicitDateIst;
  }
  if (!timestamp) return '';

  // ISO with explicit timezone (e.g., ends in Z or +HH:MM / -HH:MM after T)
  if (/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/.test(timestamp)) {
    const parsed = new Date(timestamp);
    if (!Number.isNaN(parsed.getTime())) {
      return getTodayISTDateString(parsed);
    }
  }

  // Standard FreeFlow format 'YYYY-MM-DD HH:mm:ss' (already IST) or 'YYYY-MM-DD'
  const match = timestamp.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) {
    return match[1];
  }

  const fallback = new Date(timestamp);
  if (!Number.isNaN(fallback.getTime())) {
    return getTodayISTDateString(fallback);
  }
  return '';
}

/**
 * Extracts hour (0-23) in IST from a record timestamp
 */
export function extractHourIST(timestamp: string): number {
  if (!timestamp) return 0;

  if (/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/.test(timestamp)) {
    const parsed = new Date(timestamp);
    if (!Number.isNaN(parsed.getTime())) {
      return Number(getISTParts(parsed).hour);
    }
  }

  const timeMatch = timestamp.match(/(?:T|\s)(\d{2}):(\d{2})/);
  if (timeMatch) {
    const h = Number(timeMatch[1]);
    return h >= 0 && h <= 23 ? h : 0;
  }

  const simpleTimeMatch = timestamp.match(/^(\d{2}):(\d{2})/);
  if (simpleTimeMatch) {
    const h = Number(simpleTimeMatch[1]);
    return h >= 0 && h <= 23 ? h : 0;
  }

  return 0;
}

/**
 * Extracts displayable time string (e.g., '10:14:22 IST') from timestamp
 */
export function extractDisplayTimeIST(timestamp: string): string {
  if (!timestamp) return '—';

  if (/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/.test(timestamp)) {
    const parsed = new Date(timestamp);
    if (!Number.isNaN(parsed.getTime())) {
      return `${formatISTTimeOnly(parsed)} IST`;
    }
  }

  const match = timestamp.match(/(?:T|\s)(\d{2}:\d{2}:\d{2})/);
  if (match) {
    return `${match[1]} IST`;
  }
  return `${timestamp} IST`;
}

/**
 * Formats 'YYYY-MM-DD' into human-friendly format: e.g., "30 Nov 2026"
 */
export function formatDateHuman(dateStr: string, includeWeekday = false): string {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || '—';
  const [y, m, d] = dateStr.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  const monthName = MONTHS_SHORT[utc.getUTCMonth()] || '';
  const dayNum = utc.getUTCDate().toString().padStart(2, '0');
  if (includeWeekday) {
    const weekday = DAYS_SHORT[utc.getUTCDay()] || '';
    return `${weekday}, ${dayNum} ${monthName} ${y}`;
  }
  return `${dayNum} ${monthName} ${y}`;
}

/**
 * Formats a short chart label for 'YYYY-MM-DD' (e.g., "30 Nov")
 */
export function formatDateShort(dateStr: string): string {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  const monthName = MONTHS_SHORT[utc.getUTCMonth()] || '';
  return `${utc.getUTCDate().toString().padStart(2, '0')} ${monthName}`;
}

/**
 * Formats a date range nicely
 */
export function formatDateRangeHuman(startDate: string, endDate: string): string {
  if (!startDate && !endDate) return 'All Dates';
  if (startDate === endDate) {
    return formatDateHuman(startDate, true);
  }
  return `${formatDateHuman(startDate)} – ${formatDateHuman(endDate)}`;
}

/**
 * Inclusive 'YYYY-MM-DD' range membership check
 */
export function isDateInRange(dateKey: string, startDate: string, endDate: string): boolean {
  if (!dateKey) return false;
  const minDate = startDate <= endDate ? startDate : endDate;
  const maxDate = startDate <= endDate ? endDate : startDate;
  return dateKey >= minDate && dateKey <= maxDate;
}

/**
 * Enumerates every calendar date 'YYYY-MM-DD' in an inclusive range (max 90 days for chart readability;
 * if larger, caller can aggregate over dates that have records or sample cleanly).
 */
export function enumerateDatesInRange(startDate: string, endDate: string, maxDays = 62): string[] {
  if (!startDate || !endDate) return [];
  const minDate = startDate <= endDate ? startDate : endDate;
  const maxDate = startDate <= endDate ? endDate : startDate;

  const result: string[] = [];
  let cursor = minDate;
  let guard = 0;
  while (cursor <= maxDate && guard < maxDays) {
    result.push(cursor);
    cursor = addDaysToDateString(cursor, 1);
    guard += 1;
  }
  return result;
}
