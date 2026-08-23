/**
 * MAGNAVOLT Platform — Intelligent Google Maps Navigation Resolver
 *
 * Strict Priority Order:
 * 1. If MapUrl contains a real, user-provided Google Maps / web URL:
 *    Open that URL directly (auto-prefixed with https:// if protocol was omitted).
 * 2. If valid Latitude and Longitude exist:
 *    https://www.google.com/maps/search/?api=1&query={latitude},{longitude}
 * 3. Otherwise, if an Address or Location Name exists:
 *    https://www.google.com/maps/search/?api=1&query={encodeURIComponent(locationName + " " + address)}
 * 4. If no usable location information exists:
 *    Return null (Do not show an active Navigate button).
 *
 * Note: Never construct maps.app.goo.gl URLs manually from text/slugs.
 */

export interface LocationNavigationSource {
  mapUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  serviceAddress?: string | null;
  address?: string | null;
  locationArea?: string | null;
  locationName?: string | null;
}

export function isValidMapUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length < 4) return false;
  try {
    const parsed = new URL(trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function resolveNavigationUrl(source?: LocationNavigationSource | null): string | null {
  if (!source) return null;

  // 1. User-Provided Real Map URL
  if (source.mapUrl && isValidMapUrl(source.mapUrl)) {
    const trimmed = source.mapUrl.trim();
    return trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? trimmed
      : `https://${trimmed}`;
  }

  // 2. Latitude & Longitude Coordinates
  if (
    source.latitude !== null &&
    source.latitude !== undefined &&
    source.longitude !== null &&
    source.longitude !== undefined &&
    typeof source.latitude === 'number' &&
    typeof source.longitude === 'number' &&
    !isNaN(source.latitude) &&
    !isNaN(source.longitude) &&
    (source.latitude !== 0 || source.longitude !== 0)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${source.latitude},${source.longitude}`;
  }

  // 3. Location Name and/or Address Query
  const addressPart = source.serviceAddress || source.address || source.locationArea;
  const locationQuery = [
    source.locationName?.trim(),
    addressPart?.trim(),
  ]
    .filter((part): part is string => Boolean(part && part.length > 0))
    // Filter duplicates if locationName and address are identical
    .filter((item, index, arr) => arr.indexOf(item) === index)
    .join(' ');

  if (locationQuery && locationQuery.length > 0) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationQuery)}`;
  }

  // 4. No Usable Location Information
  return null;
}

export function getFormattedLocationDisplay(source?: LocationNavigationSource | null): {
  primary: string;
  secondary?: string;
  area?: string;
} {
  if (!source) {
    return { primary: 'Location Not Specified' };
  }

  const primary = source.locationName?.trim() || source.serviceAddress?.trim() || source.address?.trim() || source.locationArea?.trim() || 'Dubai, UAE';
  const secondary = source.locationName ? (source.serviceAddress?.trim() || source.address?.trim() || source.locationArea?.trim()) : undefined;
  const area = source.locationArea?.trim();

  return { primary, secondary, area };
}
