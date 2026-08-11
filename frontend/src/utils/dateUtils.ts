/**
 * Centralized Date & Timezone Utilities for MAGNAVOLT Platform
 * 
 * Policy:
 * 1. Storage/Persistence: Canonical UTC (ISO 8601 ending with Z).
 * 2. Relative Notifications: Elapsed time between actual UTC instant and browser's current instant.
 * 3. Absolute Business Displays: Formatted in UAE Business Timezone ('Asia/Dubai' - GST UTC+4).
 */

export function parseUtcDate(dateStr: string): Date {
  if (!dateStr) return new Date();
  let normalized = dateStr.trim();
  if (!normalized.endsWith('Z') && !/[+-]\d{2}:\d{2}$/.test(normalized)) {
    normalized += 'Z';
  }
  return new Date(normalized);
}

export function getRelativeTimeAgo(dateStr: string): string {
  try {
    const date = parseUtcDate(dateStr);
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
    return new Intl.DateTimeFormat('en-US', {
      ...options,
      timeZone: 'Asia/Dubai',
    }).format(date);
  } catch {
    return dateStr;
  }
}
