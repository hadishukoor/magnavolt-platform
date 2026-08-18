/**
 * Centralized Date & Timezone Utilities for MAGNAVOLT Platform
 * 
 * Policy:
 * 1. Storage/Persistence: Canonical UTC (ISO 8601 string).
 * 2. Source of Truth: All dates and times originate strictly from persisted backend data.
 * 3. Schedule Time: Evaluated directly from stored timestamp; if midnight (00:00), marked 'Time not scheduled'.
 * 4. Persisted Timestamps: Displayed in unambiguous international English standard.
 */

export function parseUtcDate(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  let normalized = dateStr.trim();
  if (!normalized) return null;
  if (!normalized.endsWith('Z') && !/[+-]\d{2}:\d{2}$/.test(normalized)) {
    normalized += 'Z';
  }
  const date = new Date(normalized);
  return isNaN(date.getTime()) ? null : date;
}

export function formatPreferredVisitDate(dateStr?: string | null): string {
  const d = parseUtcDate(dateStr);
  if (!d) return 'Immediate Dispatch';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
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

  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  const minsStr = mins.toString().padStart(2, '0');

  return { hasTime: true, timeText: `${hour12}:${minsStr} ${period}` };
}

export function formatPersistedTimestamp(dateStr?: string | null, includeTime: boolean = true): string {
  const d = parseUtcDate(dateStr);
  if (!d) return 'N/A';
  if (!includeTime) {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(d);
  }
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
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

export function formatUaeDateTime(
  dateStr: string,
  options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }
): string {
  if (!dateStr) return 'N/A';
  try {
    const date = parseUtcDate(dateStr);
    if (!date) return 'N/A';
    return new Intl.DateTimeFormat('en-US', {
      ...options,
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return dateStr;
  }
}
