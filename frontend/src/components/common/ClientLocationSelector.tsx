import React, { useEffect } from 'react';
import { useCustomerLocations } from '../../features/customers/hooks/useCustomers';
import { CustomerLocationDto } from '../../services/customerService';
import { MapPin, Plus, Check } from 'lucide-react';
import { Button } from '../ui/Button';

interface ClientLocationSelectorProps {
  customerId: number;
  selectedLocationId: number | null;
  onSelectLocation: (location: CustomerLocationDto | null) => void;
  onAddLocationRequested: () => void;
  className?: string;
}

export function ClientLocationSelector({
  customerId,
  selectedLocationId,
  onSelectLocation,
  onAddLocationRequested,
  className = '',
}: ClientLocationSelectorProps) {
  const { data: locations = [], isLoading } = useCustomerLocations(customerId, customerId > 0);

  // Auto-select primary or first location if nothing selected
  useEffect(() => {
    if (locations.length > 0 && selectedLocationId === null) {
      const primary = locations.find((l) => l.isPrimary) || locations[0];
      onSelectLocation(primary);
    }
  }, [locations, selectedLocationId, onSelectLocation]);

  if (isLoading) {
    return (
      <div className={`text-xs text-slate-500 animate-pulse flex items-center space-x-1.5 py-1 ${className}`}>
        <MapPin className="h-3.5 w-3.5 text-slate-400" />
        <span>Loading registered locations...</span>
      </div>
    );
  }

  const selectedLocation = locations.find((l) => l.id === selectedLocationId);

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
          <MapPin className="h-3.5 w-3.5 text-emerald-600" />
          <span>Client Service Location ({locations.length})</span>
        </label>
        <button
          type="button"
          onClick={onAddLocationRequested}
          className="text-[11px] font-bold text-brand-orange hover:text-brand-orange/80 flex items-center space-x-1 transition-colors"
        >
          <Plus className="h-3 w-3" />
          <span>Add New Location</span>
        </button>
      </div>

      {locations.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-300 rounded-lg p-3 text-center space-y-1.5">
          <p className="text-xs text-slate-600 font-medium">No saved facility locations for this client.</p>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={onAddLocationRequested}
            className="text-xs font-bold border-slate-300 hover:bg-slate-100"
          >
            <Plus className="h-3 w-3 mr-1" /> Add First Location
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Select Dropdown */}
          <select
            value={selectedLocationId || ''}
            onChange={(e) => {
              const val = e.target.value ? Number(e.target.value) : null;
              const loc = locations.find((l) => l.id === val) || null;
              onSelectLocation(loc);
            }}
            className="w-full h-9 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900 bg-white"
          >
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.locationName} — {loc.address} ({loc.area || loc.city}) {loc.isPrimary ? '★ Primary' : ''}
              </option>
            ))}
          </select>

          {/* Active Selected Location Snippet */}
          {selectedLocation && (
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-lg p-2.5 text-xs text-slate-700 space-y-1">
              <div className="flex items-center justify-between font-bold text-slate-900">
                <span className="flex items-center space-x-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{selectedLocation.locationName}</span>
                </span>
                {selectedLocation.isPrimary && (
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">
                    Primary Site
                  </span>
                )}
              </div>
              <p className="text-slate-600 text-[11px] pl-5">{selectedLocation.address}, {selectedLocation.area || selectedLocation.city}</p>
              {selectedLocation.landmarkNotes && (
                <p className="text-[11px] text-amber-700 bg-amber-50/80 border border-amber-200/60 rounded px-2 py-0.5 mt-1">
                  <span className="font-bold">Access Notes:</span> {selectedLocation.landmarkNotes}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
