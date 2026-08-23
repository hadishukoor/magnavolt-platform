import React from 'react';
import { MapPin, Navigation, ExternalLink, Info } from 'lucide-react';
import { resolveNavigationUrl, LocationNavigationSource } from '../../utils/locationUtils';

interface ServiceLocationCardProps extends LocationNavigationSource {
  landmarkNotes?: string | null;
  className?: string;
  variant?: 'compact' | 'full' | 'bordered';
  showAuditBadge?: boolean;
  creationSource?: string | null;
  createdByName?: string | null;
}

export const ServiceLocationCard: React.FC<ServiceLocationCardProps> = ({
  locationName,
  serviceAddress,
  locationArea,
  landmarkNotes,
  mapUrl,
  latitude,
  longitude,
  className = '',
  variant = 'bordered',
  showAuditBadge = false,
  creationSource,
  createdByName,
}) => {
  const navUrl = resolveNavigationUrl({
    mapUrl,
    latitude,
    longitude,
    serviceAddress,
    locationArea,
    locationName,
  });

  const displayAddress = serviceAddress || locationArea || 'Dubai, United Arab Emirates';
  const hasSpecificLocation = Boolean(locationName || serviceAddress || locationArea);

  if (variant === 'compact') {
    return (
      <div className={`flex items-start justify-between gap-3 text-xs ${className}`}>
        <div className="flex items-start space-x-2 min-w-0">
          <MapPin className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
          <div className="truncate">
            {locationName && <span className="font-bold text-slate-900 block truncate">{locationName}</span>}
            <span className="text-slate-700 block truncate">{displayAddress}</span>
            {landmarkNotes && <span className="text-slate-400 text-[10px] block truncate">{landmarkNotes}</span>}
          </div>
        </div>

        {navUrl && (
          <a
            href={navUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="navigate-button"
            className="shrink-0 inline-flex items-center space-x-1 px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 rounded-lg text-[11px] font-bold transition-all shadow-2xs active:scale-95"
            title="Open navigation in maps"
          >
            <Navigation className="h-3 w-3 text-brand-orange" />
            <span>Navigate</span>
            <ExternalLink className="h-2.5 w-2.5 text-amber-700 opacity-70" />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className={`rounded-xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden ${className}`}>
      {/* Header Banner */}
      <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-1 rounded bg-amber-100/60 text-brand-orange">
            <MapPin className="h-3.5 w-3.5" />
          </div>
          <h4 className="text-xs font-bold text-slate-800 tracking-wide uppercase">
            Service Location & Site Access
          </h4>
        </div>

        {showAuditBadge && creationSource && (
          <span
            data-testid="creation-source-badge"
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
              creationSource === 'TechnicianPortal'
                ? 'bg-purple-50 text-purple-700 border-purple-200'
                : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}
          >
            {creationSource === 'TechnicianPortal' ? '⚡ Field Tech Intake' : '🏢 Admin Dispatch'}
            {createdByName ? ` (${createdByName})` : ''}
          </span>
        )}
      </div>

      {/* Body Content */}
      <div className="p-4 space-y-3">
        <div>
          {locationName && (
            <h3 className="text-sm font-bold text-slate-900 tracking-tight mb-0.5">
              {locationName}
            </h3>
          )}
          <p className="text-xs font-medium text-slate-700 leading-relaxed">
            {displayAddress}
          </p>
          {locationArea && locationArea !== serviceAddress && (
            <span className="inline-block mt-1 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              Area: {locationArea}
            </span>
          )}
        </div>

        {landmarkNotes && (
          <div className="flex items-start space-x-2 bg-amber-50/60 border border-amber-100/80 rounded-lg p-2.5 text-xs text-amber-950">
            <Info className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[10px] uppercase tracking-wider text-amber-800 block">
                Access / Landmark Instructions:
              </span>
              <p className="mt-0.5 leading-normal text-[11px]">{landmarkNotes}</p>
            </div>
          </div>
        )}

        {/* Navigation Action Button */}
        {navUrl ? (
          <div className="pt-1">
            <a
              href={navUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="navigate-button"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-4 py-2 bg-[#E09C47] hover:bg-[#c98b3c] active:scale-[0.98] text-white rounded-lg text-xs font-bold transition-all shadow-sm"
            >
              <Navigation className="h-3.5 w-3.5 text-white shrink-0" />
              <span>Open in Google Maps & Navigate</span>
              <ExternalLink className="h-3 w-3 text-amber-100 shrink-0" />
            </a>
          </div>
        ) : (
          !hasSpecificLocation && (
            <p className="text-[11px] text-slate-400 italic">
              Exact site location coordinates not provided.
            </p>
          )
        )}
      </div>
    </div>
  );
};
