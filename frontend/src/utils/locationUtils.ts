/**
 * MAGNAVOLT Platform — Intelligent Navigation & Map Resolver Utility
 *
 * Priority Order:
 * 1. Use MapUrl directly if provided (e.g. Google Maps link, Waze, etc.).
 * 2. Otherwise, if Latitude & Longitude exist, construct Google Maps coordinates URL.
 * 3. Otherwise, if Service Address or Location Area exists, construct Google Maps address query URL.
 * 4. Otherwise, return null (action should be cleanly disabled or hidden).
 */

export interface LocationNavigationSource {
  mapUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  serviceAddress?: string | null;
  locationArea?: string | null;
  locationName?: string | null;
}

export function resolveNavigationUrl(source?: LocationNavigationSource | null): string | null {
  if (!source) return null;

  // 1. Direct Map URL
  if (source.mapUrl && typeof source.mapUrl === 'string' && source.mapUrl.trim().length > 0) {
    const trimmed = source.mapUrl.trim();
    // Ensure URL has protocol prefix if missing
    if (/^(https?:\/\/)/i.test(trimmed)) {
      return trimmed;
    }
    return `https://${trimmed}`;
  }

  // 2. Latitude & Longitude Coordinates
  if (
    typeof source.latitude === 'number' &&
    !isNaN(source.latitude) &&
    typeof source.longitude === 'number' &&
    !isNaN(source.longitude) &&
    (source.latitude !== 0 || source.longitude !== 0)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${source.latitude},${source.longitude}`;
  }

  // 3. Address Query (Full Address or Area + UAE)
  const fullAddress = [
    source.locationName,
    source.serviceAddress,
    source.locationArea,
    'UAE'
  ]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .join(', ');

  const hasSpecificLocation = Boolean(
    (source.serviceAddress && source.serviceAddress.trim().length > 0) ||
    (source.locationName && source.locationName.trim().length > 0) ||
    (source.locationArea && source.locationArea.trim().length > 0)
  );

  if (hasSpecificLocation && fullAddress.length > 5) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
  }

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

  const primary = source.locationName?.trim() || source.serviceAddress?.trim() || source.locationArea?.trim() || 'Dubai, UAE';
  const secondary = source.locationName ? (source.serviceAddress?.trim() || source.locationArea?.trim()) : undefined;
  const area = source.locationArea?.trim();

  return { primary, secondary, area };
}
