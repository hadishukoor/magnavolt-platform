import { MapPin, Navigation, ExternalLink, Zap, Building, Edit2 } from 'lucide-react';
import { resolveNavigationUrl, LocationNavigationSource } from '../../utils/locationUtils';

interface ServiceLocationCardProps extends LocationNavigationSource {
  landmarkNotes?: string | null;
  className?: string;
  variant?: 'compact' | 'full' | 'bordered';
  showAuditBadge?: boolean;
  creationSource?: string | null;
  createdByName?: string | null;
  onEdit?: () => void;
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
  onEdit,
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

  if (variant === 'compact') {
    return (
      <div className={`flex items-start justify-between gap-3 text-xs ${className}`}>
        <div className="flex items-start space-x-2 min-w-0">
          <MapPin className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
          <div className="truncate">
            {locationName && <span className="font-bold text-slate-900 block truncate">{locationName}</span>}
            <span className="text-slate-700 block truncate">{displayAddress}</span>
            {landmarkNotes && <span className="text-slate-500 text-xs block truncate">{landmarkNotes}</span>}
          </div>
        </div>

        {navUrl && (
          <a
            href={navUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="navigate-button"
            className="shrink-0 inline-flex items-center space-x-1 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300 rounded-md text-xs font-bold transition-all shadow-2xs active:scale-95"
            title="Open navigation in Google Maps"
          >
            <Navigation className="h-3.5 w-3.5 text-brand-orange" />
            <span>Navigate</span>
            <ExternalLink className="h-3 w-3 text-slate-400" />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className={`rounded-xl bg-white border border-slate-200 shadow-2xs overflow-hidden ${className}`}>
      {/* Header Banner */}
      <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <div className="p-1 rounded bg-orange-50 text-brand-orange shrink-0">
            <MapPin className="h-3.5 w-3.5" />
          </div>
          <h4 className="text-xs font-bold text-slate-700 tracking-wide uppercase">
            Service Location & Site Access
          </h4>
        </div>

        {/* Actions in Header */}
        <div className="flex items-center justify-between sm:justify-end space-x-2 w-full sm:w-auto">
          {showAuditBadge && creationSource && (
            <div
              data-testid="creation-source-badge"
              className="inline-flex items-center bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide"
            >
              {creationSource === 'TechnicianPortal' ? (
                <>
                  <Zap className="w-3.5 h-3.5 mr-1.5 text-slate-500 fill-current" />
                  <span>Field Tech Intake{createdByName ? ` (${createdByName})` : ''}</span>
                </>
              ) : (
                <>
                  <Building className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                  <span>Admin Dispatch{createdByName ? ` (${createdByName})` : ''}</span>
                </>
              )}
            </div>
          )}

          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center space-x-1 px-2.5 py-1 min-h-[30px] rounded text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer ml-auto sm:ml-0"
              title="Edit Location & Map URL"
            >
              <Edit2 className="h-3 w-3 text-slate-500" />
              <span>Edit</span>
            </button>
          )}
        </div>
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
            <span className="inline-block mt-1 text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
              Area: {locationArea}
            </span>
          )}
        </div>

        {/* Access / Landmark Instructions - Clean Typography */}
        {landmarkNotes && (
          <div className="pt-2 border-t border-slate-100">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block mb-1">
              Access / Landmark Instructions
            </span>
            <p className="text-xs text-slate-900 leading-relaxed font-sans">{landmarkNotes}</p>
          </div>
        )}

        {/* Navigation Action Button - Premium Secondary Style */}
        {navUrl ? (
          <div className="pt-1">
            <a
              href={navUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="navigate-button"
              className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-bold transition-all shadow-2xs active:scale-[0.98]"
            >
              <Navigation className="h-4 w-4 text-brand-orange shrink-0" />
              <span>Open in Google Maps & Navigate</span>
              <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
            </a>
          </div>
        ) : (
          <div className="pt-1 flex items-center space-x-1.5 text-[11px] text-slate-400 italic">
            <Navigation className="h-3.5 w-3.5 text-slate-300 shrink-0" />
            <span>Location map not available</span>
          </div>
        )}
      </div>
    </div>
  );
};
