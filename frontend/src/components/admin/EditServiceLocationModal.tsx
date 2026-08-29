import React, { useState, useEffect } from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { ServiceLocationFields } from '../common/ServiceLocationFields';
import { useUpdateServiceRequestLocation } from '../../features/servicerequests/hooks/useServiceRequests';
import { MapPin, Save, X } from 'lucide-react';

interface EditServiceLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceRequestId: number;
  initialLocationName?: string | null;
  initialLocationArea?: string | null;
  initialServiceAddress?: string | null;
  initialLandmarkNotes?: string | null;
  initialMapUrl?: string | null;
}

export const EditServiceLocationModal: React.FC<EditServiceLocationModalProps> = ({
  isOpen,
  onClose,
  serviceRequestId,
  initialLocationName = '',
  initialLocationArea = '',
  initialServiceAddress = '',
  initialLandmarkNotes = '',
  initialMapUrl = '',
}) => {
  const updateLocationMutation = useUpdateServiceRequestLocation();

  const [form, setForm] = useState({
    locationName: initialLocationName || '',
    locationArea: initialLocationArea || '',
    serviceAddress: initialServiceAddress || '',
    landmarkNotes: initialLandmarkNotes || '',
    mapUrl: initialMapUrl || '',
  });

  useEffect(() => {
    if (isOpen) {
      setForm({
        locationName: initialLocationName || '',
        locationArea: initialLocationArea || '',
        serviceAddress: initialServiceAddress || '',
        landmarkNotes: initialLandmarkNotes || '',
        mapUrl: initialMapUrl || '',
      });
    }
  }, [isOpen, initialLocationName, initialLocationArea, initialServiceAddress, initialLandmarkNotes, initialMapUrl]);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateLocationMutation.mutateAsync({
      id: serviceRequestId,
      data: {
        locationName: form.locationName.trim() || undefined,
        locationArea: form.locationArea.trim() || undefined,
        serviceAddress: form.serviceAddress.trim() || undefined,
        landmarkNotes: form.landmarkNotes.trim() || undefined,
        mapUrl: form.mapUrl.trim() || undefined,
      },
    });
    onClose();
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Update Service Location & Map URL">
      <form onSubmit={handleSubmit} className="space-y-4 pt-2">
        <div className="flex items-center space-x-2 text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <MapPin className="h-4 w-4 text-brand-orange shrink-0" />
          <span>
            Update the physical site address, landmark instructions, or direct Google Maps link for this service request.
          </span>
        </div>

        <ServiceLocationFields
          locationName={form.locationName}
          locationArea={form.locationArea}
          serviceAddress={form.serviceAddress}
          landmarkNotes={form.landmarkNotes}
          mapUrl={form.mapUrl}
          onChange={handleChange}
          requiredAddress={false}
        />

        <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={updateLocationMutation.isPending}
          >
            <X className="h-3.5 w-3.5 mr-1" /> Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-brand-orange hover:bg-[#CD832A] text-white font-bold"
            disabled={updateLocationMutation.isPending}
          >
            <Save className="h-3.5 w-3.5 mr-1" />
            {updateLocationMutation.isPending ? 'Saving...' : 'Save Location & Map'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
