/**
 * MAGNAVOLT Technical Services Platform
 * Google Analytics 4 (GA4) Client Integration
 *
 * Strict Governance Rules:
 * 1. Tracks the public corporate website only (https://magnavoltuae.com).
 * 2. Never tracks internal operations, admin, technician, or auth routes.
 * 3. Never captures or transmits personally identifiable information (PII).
 * 4. Preserves Google's Enhanced Measurement functionality for SPAs.
 */

export const GA_MEASUREMENT_ID: string =
  (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined) || 'G-GE1YCCJWXS';

const PUBLIC_HOSTS = new Set([
  'magnavoltuae.com',
  'www.magnavoltuae.com',
]);

const INTERNAL_PATH_PREFIXES = [
  '/admin',
  '/tech',
  '/login',
  '/api',
  '/hubs',
];

const PUBLIC_PAGE_TITLES: Record<string, string> = {
  '/': 'MAGNAVOLT Technical Services L.L.C - S.P.C | Industrial Equipment Technical Services UAE',
  '/services': 'Services | MAGNAVOLT Technical Services UAE',
  '/parts': 'Spare Parts Catalog | MAGNAVOLT Technical Services UAE',
  '/refurbished-machines': 'Refurbished Equipment | MAGNAVOLT Technical Services UAE',
  '/request-service': 'Request Technical Service | MAGNAVOLT Technical Services UAE',
  '/about': 'About Us | MAGNAVOLT Technical Services UAE',
  '/contact': 'Contact Technical Support | MAGNAVOLT Technical Services UAE',
};

/**
 * Returns true if the hostname belongs to the public corporate website
 * (or localhost in development mode).
 */
export function isPublicHost(hostname: string = window.location.hostname): boolean {
  if (import.meta.env.DEV) {
    return hostname === 'localhost' || hostname === '127.0.0.1';
  }
  return PUBLIC_HOSTS.has(hostname);
}

/**
 * Returns true if the path is a public marketing route and not an admin/tech/auth route.
 */
export function isPublicPath(pathname: string = window.location.pathname): boolean {
  return !INTERNAL_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Validates whether analytics tracking is permitted for the current context.
 */
export function shouldTrack(): boolean {
  if (typeof window === 'undefined') return false;
  const { hostname, pathname } = window.location;

  // Never track internal app subdomain or non-public paths
  if (hostname === 'app.magnavoltuae.com') return false;
  if (!isPublicHost(hostname)) return false;
  if (!isPublicPath(pathname)) return false;

  return true;
}

let isInitialized = false;

/**
 * Enables Google Analytics tracking for the active public session.
 */
export function enableGoogleAnalytics(): void {
  if (typeof window === 'undefined') return;
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
}

/**
 * Disables Google Analytics tracking programmatically (e.g. when leaving public routes).
 */
export function disableGoogleAnalytics(): void {
  if (typeof window === 'undefined') return;
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
}

/**
 * Returns the canonical title for a given public route.
 */
export function getPublicPageTitle(pathname: string): string {
  return PUBLIC_PAGE_TITLES[pathname] || document.title;
}

/**
 * Initializes the Google Tag (gtag.js) asynchronously on the public website.
 */
export function initGoogleAnalytics(): void {
  if (typeof window === 'undefined') return;

  // If on non-public host or internal route, immediately disable tracking
  if (!shouldTrack()) {
    disableGoogleAnalytics();
    return;
  }

  // Ensure GA is enabled for public site
  enableGoogleAnalytics();

  if (isInitialized) return;

  // Initialize dataLayer and gtag stub if not present
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function (...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  // Prevent duplicate script insertion
  const scriptId = 'ga4-gtag-script';
  if (!document.getElementById(scriptId)) {
    const script = document.createElement('script');
    script.id = scriptId;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: true, // Let GA4 handle initial view and browser history events via Enhanced Measurement
    anonymize_ip: true,
  });

  isInitialized = true;
}

/**
 * Safe custom event tracking that strictly strips any PII.
 */
export function trackPublicEvent(
  eventName: string,
  params: Record<string, unknown> = {}
): void {
  if (!shouldTrack() || !window.gtag) return;

  const FORBIDDEN_PII_KEYS = new Set([
    'email',
    'user_email',
    'phone',
    'phone_number',
    'mobile',
    'telephone',
    'name',
    'first_name',
    'last_name',
    'full_name',
    'customer_name',
    'password',
    'token',
    'access_token',
    'refresh_token',
    'session_id',
    'address',
    'street_address',
  ]);

  const sanitizedParams: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (!FORBIDDEN_PII_KEYS.has(key.toLowerCase()) && typeof value !== 'function') {
      sanitizedParams[key] = value;
    }
  }

  window.gtag('event', eventName, sanitizedParams);
}
