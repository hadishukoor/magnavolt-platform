import React from 'react';
import { CustomerSearchDto, CustomerDetailDto, CustomerLocationDto } from '../../services/customerService';
import { WhatsAppIcon } from './WhatsAppIcon';
import {
  Building,
  User,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  X,
  Plus,
} from 'lucide-react';
import { Button } from '../ui/Button';

interface ClientSummaryCardProps {
  customer: CustomerSearchDto | CustomerDetailDto;
  location?: CustomerLocationDto | null;
  onChangeClient: () => void;
  onAddLocation?: () => void;
  className?: string;
}

export function ClientSummaryCard({
  customer,
  location,
  onChangeClient,
  onAddLocation,
  className = '',
}: ClientSummaryCardProps) {
  const cleanPhone = customer.phone?.replace(/[^\d+]/g, '') || '';
  const whatsAppUrl = `https://wa.me/${cleanPhone.replace('+', '')}?text=Hello%20${encodeURIComponent(
    customer.fullName || customer.companyName || 'Valued Client'
  )},%20this%20is%20MAGNAVOLT%20Technical%20Services.`;

  return (
    <div
      className={`bg-slate-50/90 border border-slate-200/90 rounded-xl p-4 space-y-3.5 ${className}`}
    >
      {/* Header Bar */}
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-emerald-500 text-white rounded-lg shrink-0">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
                Active Client Record Linked
              </span>
              {customer.trnNumber && (
                <span className="text-[10px] font-mono bg-white text-slate-700 px-1.5 py-0.5 rounded border border-slate-200 font-semibold">
                  TRN: {customer.trnNumber}
                </span>
              )}
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1.5">
              {customer.companyName ? (
                <>
                  <Building className="h-3.5 w-3.5 text-brand-orange shrink-0" />
                  <span>{customer.companyName}</span>
                </>
              ) : (
                <>
                  <User className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                  <span>{customer.fullName}</span>
                </>
              )}
            </h3>
          </div>
        </div>

        <Button
          type="button"
          size="xs"
          variant="outline"
          onClick={onChangeClient}
          className="text-xs font-bold border-slate-300 hover:bg-white text-slate-700"
        >
          <X className="h-3 w-3 mr-1" /> Change
        </Button>
      </div>

      {/* Grid: Contact Info & Active Location */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 border-t border-slate-200/80">
        {/* Left: Contact Person & Communication */}
        <div className="space-y-1.5 text-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Contact Details
          </div>
          {customer.companyName && customer.fullName && (
            <div className="flex items-center space-x-1.5 text-slate-700">
              <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="font-semibold">{customer.fullName}</span>
            </div>
          )}
          <div className="flex items-center space-x-2">
            <a
              href={`tel:${cleanPhone}`}
              className="font-mono text-slate-800 font-medium hover:underline flex items-center"
            >
              <Phone className="h-3.5 w-3.5 mr-1 text-slate-400" />
              {customer.phone}
            </a>
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#25D366] hover:opacity-80 transition-opacity"
              title="Message via WhatsApp"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
            </a>
          </div>
          {customer.email && (
            <div className="flex items-center space-x-1.5 text-slate-600 font-mono text-[11px]">
              <Mail className="h-3 w-3 text-slate-400 shrink-0" />
              <span>{customer.email}</span>
            </div>
          )}
        </div>

        {/* Right: Active Service Location */}
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Service Location
            </span>
            {onAddLocation && (
              <button
                type="button"
                onClick={onAddLocation}
                className="text-[11px] font-bold text-brand-orange hover:underline flex items-center space-x-0.5"
              >
                <Plus className="h-3 w-3" />
                <span>Add Site</span>
              </button>
            )}
          </div>

          {location ? (
            <div className="space-y-1">
              <div className="font-bold text-slate-900 flex items-center space-x-1">
                <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>{location.locationName}</span>
                {location.isPrimary && (
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                    Primary
                  </span>
                )}
              </div>
              <p className="text-slate-600 text-[11px] pl-4.5">{location.address}, {location.area || location.city}</p>
              {location.landmarkNotes && (
                <p className="text-[11px] text-amber-800 bg-amber-50/80 border border-amber-200/50 rounded px-2 py-0.5 mt-0.5">
                  <span className="font-semibold">Access:</span> {location.landmarkNotes}
                </p>
              )}
            </div>
          ) : (
            <p className="text-slate-500 italic text-[11px]">
              {customer.primaryAddress || 'No primary location configured yet.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
