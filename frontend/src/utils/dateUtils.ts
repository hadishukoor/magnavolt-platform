/**
 * Centralized Date & Timezone Utilities for MAGNAVOLT Platform
 * 
 * Policy:
 * 1. Operational Timezone Standard: Asia/Dubai (UAE, UTC+04:00).
 * 2. Storage/Persistence: Canonical UTC (ISO 8601 string).
 * 3. Source of Truth: All dates and times originate strictly from persisted backend data.
 * 4. Display Conversion: Explicit timezone-aware formatting using Intl.DateTimeFormat with Asia/Dubai.
 * 5. Schedule Time: Evaluated directly from stored timestamp; if midnight UTC (00:00:00) with no time component, handled gracefully.
 */

export const UAE_TIMEZONE = 'Asia/Dubai';

export function parseUtcDate(dateStr?: string | Date | null): Date | null {
  if (!dateStr) return null;
  if (dateStr instanceof Date) {
    return isNaN(dateStr.getTime()) ? null : dateStr;
  }
  let normalized = dateStr.trim();
  if (!normalized) return null;
  if (!normalized.endsWith('Z') && !/[+-]\d{2}:\d{2}$/.test(normalized)) {
    normalized += 'Z';
  }
  const date = new Date(normalized);
  return isNaN(date.getTime()) ? null : date;
}

/**
 * Formats date into UAE standard format (e.g. "18 Aug 2026")
 */
export function formatUaeDate(dateStr?: string | Date | null): string {
  const d = parseUtcDate(dateStr);
  if (!d) return 'N/A';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: UAE_TIMEZONE,
  }).format(d);
}

/**
 * Formats time into UAE standard 12-hour format (e.g. "06:30 PM")
 */
export function formatUaeTime(dateStr?: string | null): string {
  const d = parseUtcDate(dateStr);
  if (!d) return 'Time not scheduled';
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: UAE_TIMEZONE,
  }).format(d);
}

/**
 * Formats a timestamp into combined UAE Date & Time (e.g. "18 Aug 2026 · 06:30 PM")
 */
export function formatUaeDateTime(dateStr?: string | null, separator: string = ' · '): string {
  const d = parseUtcDate(dateStr);
  if (!d) return 'N/A';
  const datePart = formatUaeDate(dateStr);
  const timePart = formatUaeTime(dateStr);
  return `${datePart}${separator}${timePart}`;
}

/**
 * Returns structured UAE Date and Time for stacked table/card display
 */
export function formatUaeDateAndStackedTime(dateStr?: string | null): { dateText: string; timeText: string; hasTime: boolean } {
  const d = parseUtcDate(dateStr);
  if (!d) {
    return { dateText: 'N/A', timeText: 'Time not scheduled', hasTime: false };
  }

  const hours = d.getUTCHours();
  const mins = d.getUTCMinutes();
  const secs = d.getUTCSeconds();

  // If timestamp is exactly midnight UTC (00:00:00), check if it's a date-only entry
  const isMidnightUtc = hours === 0 && mins === 0 && secs === 0;

  const dateText = formatUaeDate(dateStr);
  const timeText = formatUaeTime(dateStr);

  return {
    dateText,
    timeText: isMidnightUtc ? 'Time not scheduled' : timeText,
    hasTime: !isMidnightUtc,
  };
}

export function formatPreferredVisitDate(dateStr?: string | null): string {
  const d = parseUtcDate(dateStr);
  if (!d) return 'Immediate Dispatch';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: UAE_TIMEZONE,
  }).format(d);
}

export function formatPreferredVisitTime(dateStr?: string | null): { hasTime: boolean; timeText: string } {
  if (!dateStr) return { hasTime: false, timeText: 'Time not scheduled' };
  const d = parseUtcDate(dateStr);
  if (!d) return { hasTime: false, timeText: 'Time not scheduled' };

  const hours = d.getUTCHours();
  const mins = d.getUTCMinutes();
  const secs = d.getUTCSeconds();

  // If the timestamp is midnight UTC (00:00:00), it represents a date-only entry without a scheduled time
  if (hours === 0 && mins === 0 && secs === 0) {
    return { hasTime: false, timeText: 'Time not scheduled' };
  }

  const timeText = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: UAE_TIMEZONE,
  }).format(d);

  return { hasTime: true, timeText };
}

export function formatPersistedTimestamp(dateStr?: string | null, includeTime: boolean = true): string {
  const d = parseUtcDate(dateStr);
  if (!d) return 'N/A';
  if (!includeTime) {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: UAE_TIMEZONE,
    }).format(d);
  }
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: UAE_TIMEZONE,
  }).format(d);
}

export function getRelativeTimeAgo(dateStr: string): string {
  try {
    const date = parseUtcDate(dateStr);
    if (!date) return 'recently';
    const now = new Date();
    const diffSeconds = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));
    if (diffSeconds < 60) return 'Just now';
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  } catch {
    return 'recently';
  }
}
