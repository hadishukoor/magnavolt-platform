import React, { useState } from 'react';
import { Dialog } from '../ui/Dialog';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useCreateCustomer } from '../../features/customers/hooks/useCustomers';
import { CustomerDetailDto } from '../../services/customerService';
import {
  Building,
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  Navigation,
  Loader2,
  Sparkles,
} from 'lucide-react';

interface ClientQuickCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  onCustomerCreated: (customer: CustomerDetailDto) => void;
}

export function ClientQuickCreateModal({
  isOpen,
  onClose,
  initialQuery = '',
  onCustomerCreated,
}: ClientQuickCreateModalProps) {
  const createCustomerMutation = useCreateCustomer();

  // Determine whether initial query looks like a phone or a name
  const isPhoneLike = /^[+0-9\s-]+$/.test(initialQuery.trim()) && initialQuery.trim().length > 3;

  const [form, setForm] = useState({
    companyName: isPhoneLike ? '' : initialQuery.trim(),
    contactPerson: '',
    phone: isPhoneLike ? initialQuery.trim() : '+971 ',
    email: '',
    trnNumber: '',
    locationName: '',
    address: '',
    area: 'Dubai',
    city: 'Dubai',
    landmarkNotes: '',
    mapUrl: '',
  });

  const [includeLocation, setIncludeLocation] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.phone.trim() || form.phone.trim() === '+971') {
      return;
    }

    try {
      const newCustomer = await createCustomerMutation.mutateAsync({
        companyName: form.companyName.trim() || undefined,
        contactPerson: form.contactPerson.trim() || undefined,
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        trnNumber: form.trnNumber.trim() || undefined,
        locationName: includeLocation ? (form.locationName.trim() || undefined) : undefined,
        address: includeLocation ? (form.address.trim() || undefined) : undefined,
        area: includeLocation ? (form.area.trim() || undefined) : undefined,
        city: includeLocation ? (form.city.trim() || 'Dubai') : undefined,
        landmarkNotes: includeLocation ? (form.landmarkNotes.trim() || undefined) : undefined,
        mapUrl: includeLocation ? (form.mapUrl.trim() || undefined) : undefined,
      });

      onCustomerCreated(newCustomer);
      onClose();
    } catch {
      // Handled by mutation hook
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Register New Commercial Client Account"
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[78vh] overflow-y-auto pr-1">
        {/* Banner */}
        <div className="bg-brand-navy/5 border border-brand-navy/15 rounded-xl p-3.5 flex items-start space-x-3">
          <div className="p-2 bg-brand-navy text-white rounded-lg shrink-0 mt-0.5">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">Unified Central Client Registry</h4>
            <p className="text-[11px] text-slate-600">
              This client and primary location will be immediately available across all Admin & Field Technician workflows (Service Requests, Quick Fix, Quotations, and Invoices).
            </p>
          </div>
        </div>

        {/* Section 1: Business & Contact Identity */}
        <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3.5">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
            <Building className="h-4 w-4 text-brand-orange" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Company & Contact Details
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company / Business Name
              </label>
              <Input
                type="text"
                placeholder="e.g. Marina Grand Laundry L.L.C"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="h-9 text-xs"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Person Name
              </label>
              <div className="relative">
                <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="e.g. Khalid Mansoor (Manager)"
                  value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                  className="pl-8 h-9 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Phone / WhatsApp <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <Input
                  required
                  type="text"
                  placeholder="+971 50 123 4567"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="pl-8 h-9 text-xs font-mono font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <Input
                  type="email"
                  placeholder="accounts@marinaglaundry.ae"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="pl-8 h-9 text-xs"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                UAE TRN / Tax Registration Number <span className="text-slate-400 font-normal">(Optional 15 digits)</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="100XXXXXXXXX003"
                  value={form.trnNumber}
                  onChange={(e) => setForm({ ...form, trnNumber: e.target.value })}
                  className="pl-8 h-9 text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Primary Service Location (Optional/Toggleable) */}
        <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-emerald-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Primary Facility / Service Location
              </h3>
            </div>
            <label className="flex items-center space-x-1.5 text-xs cursor-pointer text-slate-600 font-medium select-none">
              <input
                type="checkbox"
                checked={includeLocation}
                onChange={(e) => setIncludeLocation(e.target.checked)}
                className="rounded border-slate-300 text-brand-orange focus:ring-brand-orange/20"
              />
              <span>Add Location Now</span>
            </label>
          </div>

          {includeLocation && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Location / Branch Name
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Dubai Marina Main Facility / Bay Gate 3"
                  value={form.locationName}
                  onChange={(e) => setForm({ ...form, locationName: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Physical Address / Street
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Marina Promenade, Shop 4B, Al Marsa St"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Area / Zone
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Dubai Marina / Al Quoz"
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

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Landmark & Facility Access Notes <span className="text-slate-400 font-normal">(Gate code, loading bay)</span>
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Loading Bay 2 behind tower, Service Elevator #4, Key code 7788"
                  value={form.landmarkNotes}
                  onChange={(e) => setForm({ ...form, landmarkNotes: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Google Maps Link / URL</span>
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
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={createCustomerMutation.isPending}
            className="text-xs font-semibold"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={createCustomerMutation.isPending || !form.phone.trim() || form.phone.trim() === '+971'}
            className="bg-brand-orange hover:bg-brand-orange/90 text-white font-bold text-xs px-5 shadow-sm"
          >
            {createCustomerMutation.isPending ? (
              <span className="flex items-center space-x-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving to Registry...</span>
              </span>
            ) : (
              <span>Save & Select Client</span>
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
