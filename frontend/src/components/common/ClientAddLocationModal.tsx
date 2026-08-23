import React, { useState } from 'react';
import { Dialog } from '../ui/Dialog';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useAddCustomerLocation } from '../../features/customers/hooks/useCustomers';
import { CustomerLocationDto } from '../../services/customerService';
import { Navigation, User, Phone, Loader2 } from 'lucide-react';

interface ClientAddLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerId: number;
  customerName: string;
  onLocationAdded: (location: CustomerLocationDto) => void;
}

export function ClientAddLocationModal({
  isOpen,
  onClose,
  customerId,
  customerName,
  onLocationAdded,
}: ClientAddLocationModalProps) {
  const addLocationMutation = useAddCustomerLocation();

  const [form, setForm] = useState({
    locationName: '',
    address: '',
    area: 'Dubai',
    city: 'Dubai',
    landmarkNotes: '',
    mapUrl: '',
    contactPerson: '',
    contactPhone: '',
    isPrimary: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.locationName.trim() || !form.address.trim()) {
      return;
    }

    try {
      const newLoc = await addLocationMutation.mutateAsync({
        customerId,
        payload: {
          locationName: form.locationName.trim(),
          address: form.address.trim(),
          area: form.area.trim() || undefined,
          city: form.city.trim() || 'Dubai',
          landmarkNotes: form.landmarkNotes.trim() || undefined,
          mapUrl: form.mapUrl.trim() || undefined,
          contactPerson: form.contactPerson.trim() || undefined,
          contactPhone: form.contactPhone.trim() || undefined,
          isPrimary: form.isPrimary,
        },
      });

      onLocationAdded(newLoc);
      onClose();
    } catch {
      // Handled by hook
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={`Add Service Location for ${customerName}`}
      className="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Location / Branch Name <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              type="text"
              placeholder="e.g. Al Quoz Central Warehouse / Palm Jumeirah Branch"
              value={form.locationName}
              onChange={(e) => setForm({ ...form, locationName: e.target.value })}
              className="h-9 text-xs"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Physical Address / Street <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              type="text"
              placeholder="e.g. Plot 368-219, Street 8, Industrial 1"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Area / Zone
              </label>
              <Input
                type="text"
                placeholder="e.g. Al Quoz / JAFZA"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                City / Emirate
              </label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full h-9 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900 bg-white"
              >
                <option value="Dubai">Dubai</option>
                <option value="Abu Dhabi">Abu Dhabi</option>
                <option value="Sharjah">Sharjah</option>
                <option value="Ajman">Ajman</option>
                <option value="Ras Al Khaimah">Ras Al Khaimah</option>
                <option value="Fujairah">Fujairah</option>
                <option value="Umm Al Quwain">Umm Al Quwain</option>
                <option value="Al Ain">Al Ain</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Site Contact Person <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="e.g. Supervisor Tariq"
                  value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                  className="pl-8 h-9 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Site Phone <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="+971 50 ..."
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  className="pl-8 h-9 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Landmark & Access Instructions <span className="text-slate-400 font-normal">(Gate code, loading bay)</span>
            </label>
            <Input
              type="text"
              placeholder="e.g. Gate 4, tell security attending boiler maintenance"
              value={form.landmarkNotes}
              onChange={(e) => setForm({ ...form, landmarkNotes: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
              <span>Google Maps Link</span>
              <span className="text-[11px] text-slate-400 font-normal">Optional</span>
            </label>
            <div className="relative">
              <Navigation className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <Input
                type="url"
                placeholder="https://maps.app.goo.gl/... or https://google.com/maps?q=..."
                value={form.mapUrl}
                onChange={(e) => setForm({ ...form, mapUrl: e.target.value })}
                className="pl-8 h-9 text-xs"
              />
            </div>
          </div>

          <label className="flex items-center space-x-2 pt-1 text-xs cursor-pointer select-none text-slate-700 font-medium">
            <input
              type="checkbox"
              checked={form.isPrimary}
              onChange={(e) => setForm({ ...form, isPrimary: e.target.checked })}
              className="rounded border-slate-300 text-brand-orange focus:ring-brand-orange/20"
            />
            <span>Set as primary default location for this client</span>
          </label>
        </div>

        <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={addLocationMutation.isPending}
            className="text-xs font-semibold"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={addLocationMutation.isPending || !form.locationName.trim() || !form.address.trim()}
            className="bg-brand-orange hover:bg-brand-orange/90 text-white font-bold text-xs px-4 shadow-sm"
          >
            {addLocationMutation.isPending ? (
              <span className="flex items-center space-x-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving Location...</span>
              </span>
            ) : (
              <span>Add Location</span>
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
