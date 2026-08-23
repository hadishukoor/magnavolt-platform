import React from 'react';
import { MapPin, Navigation, ExternalLink } from 'lucide-react';
import { Input } from '../ui/Input';
import { resolveNavigationUrl } from '../../utils/locationUtils';

interface ServiceLocationFieldsProps {
  locationName?: string;
  locationArea?: string;
  serviceAddress?: string;
  landmarkNotes?: string;
  mapUrl?: string;
  onChange: (field: string, value: string) => void;
  requiredAddress?: boolean;
}

export const ServiceLocationFields: React.FC<ServiceLocationFieldsProps> = ({
  locationName = '',
  locationArea = '',
  serviceAddress = '',
  landmarkNotes = '',
  mapUrl = '',
  onChange,
  requiredAddress = false,
}) => {
  const previewUrl = resolveNavigationUrl({
    mapUrl,
    serviceAddress,
    locationArea,
    locationName,
  });

  return (
    <div className="border border-slate-200 rounded-xl p-4 space-y-3.5 bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
          <MapPin className="h-4 w-4 text-brand-orange" />
          <span>Service Location & Map Navigation</span>
        </h3>
        {previewUrl && (
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-bold text-amber-700 hover:text-amber-800 flex items-center space-x-1 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60 transition-colors"
          >
            <Navigation className="h-3 w-3 text-brand-orange" />
            <span>Test Map Link</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Site / Facility Name <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <Input
            type="text"
            placeholder="e.g. Dubai Marina Luxury Laundry, Warehouse 4"
            value={locationName}
            onChange={(e) => onChange('locationName', e.target.value)}
            className="h-9 text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Location Area / City {requiredAddress && <span className="text-rose-600">*</span>}
          </label>
          <Input
            required={requiredAddress}
            type="text"
            placeholder="e.g. Al Quoz Industrial 3, Deira, Business Bay"
            value={locationArea}
            onChange={(e) => onChange('locationArea', e.target.value)}
            className="h-9 text-xs"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Full Street / Site Address {requiredAddress && <span className="text-rose-600">*</span>}
        </label>
        <Input
          required={requiredAddress}
          type="text"
          placeholder="e.g. Street 18, Near Times Square Mall, Al Quoz 3"
          value={serviceAddress}
          onChange={(e) => onChange('serviceAddress', e.target.value)}
          className="h-9 text-xs"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Map URL / Google Maps Link <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <Input
            type="text"
            placeholder="Paste Google Maps share link (e.g. https://maps.app.goo.gl/...)"
            value={mapUrl}
            onChange={(e) => onChange('mapUrl', e.target.value)}
            className="h-9 text-xs font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Access / Landmark Notes <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <Input
            type="text"
            placeholder="e.g. Back door loading dock, buzzer #12"
            value={landmarkNotes}
            onChange={(e) => onChange('landmarkNotes', e.target.value)}
            className="h-9 text-xs"
          />
        </div>
      </div>
    </div>
  );
};
