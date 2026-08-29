import React, { useState, useEffect } from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { ServiceLocationFields } from '../common/ServiceLocationFields';
import { useUpdateServiceRequest } from '../../features/servicerequests/hooks/useServiceRequests';
import { ServiceRequestDto, ServicePriority } from '../../types/serviceRequest.types';
import {
  User,
  Building,
  Phone,
  Layers,
  Cpu,
  Save,
  X,
  Calendar,
  Clock,
  Sparkles,
} from 'lucide-react';

interface EditServiceRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: ServiceRequestDto;
}

export const EditServiceRequestModal: React.FC<EditServiceRequestModalProps> = ({
  isOpen,
  onClose,
  request,
}) => {
  const updateMutation = useUpdateServiceRequest();

  const [activeTab, setActiveTab] = useState<'details' | 'equipment' | 'location'>('details');

  const [form, setForm] = useState({
    businessName: '',
    contactPerson: '',
    customerPhone: '',
    whatsAppNumber: '',
    locationName: '',
    locationArea: '',
    serviceAddress: '',
    landmarkNotes: '',
    mapUrl: '',
    problemDescription: '',
    priority: 'Normal' as ServicePriority,
    serviceType: 'Standard',
    preferredVisitDate: '',
    preferredVisitTime: '',
    equipmentType: '',
    equipmentModel: '',
    additionalNotes: '',
  });

  useEffect(() => {
    if (isOpen && request) {
      let datePart = '';
      let timePart = '';
      if (request.preferredVisitDate) {
        const d = new Date(request.preferredVisitDate);
        if (!isNaN(d.getTime())) {
          datePart = d.toISOString().split('T')[0];
          timePart = d.toTimeString().slice(0, 5);
        }
      }

      setForm({
        businessName: request.companyName || request.businessName || '',
        contactPerson: request.customerName || request.contactPerson || '',
        customerPhone: request.customerPhone || request.assignedStaffPhone || '',
        whatsAppNumber: request.customerPhone || '',
        locationName: request.locationName || '',
        locationArea: request.locationArea || '',
        serviceAddress: request.serviceAddress || request.serviceLocation || '',
        landmarkNotes: request.landmarkNotes || '',
        mapUrl: request.mapUrl || '',
        problemDescription: request.problemDescription || '',
        priority: (typeof request.priority === 'string' ? request.priority : 'Normal') as ServicePriority,
        serviceType: typeof request.serviceType === 'string' ? request.serviceType : 'Standard',
        preferredVisitDate: datePart,
        preferredVisitTime: timePart,
        equipmentType: request.equipmentType || request.equipmentSummary || '',
        equipmentModel: request.equipmentModel || '',
        additionalNotes: request.additionalNotes || '',
      });
    }
  }, [isOpen, request]);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.problemDescription.trim()) {
      return;
    }

    let combinedVisitDate: string | null = null;
    if (form.preferredVisitDate) {
      if (form.preferredVisitTime) {
        combinedVisitDate = `${form.preferredVisitDate}T${form.preferredVisitTime}:00Z`;
      } else {
        combinedVisitDate = `${form.preferredVisitDate}T09:00:00Z`;
      }
    }

    await updateMutation.mutateAsync({
      id: request.id,
      data: {
        businessName: form.businessName.trim() || undefined,
        contactPerson: form.contactPerson.trim() || undefined,
        customerPhone: form.customerPhone.trim() || undefined,
        whatsAppNumber: form.whatsAppNumber.trim() || undefined,
        locationName: form.locationName.trim() || undefined,
        locationArea: form.locationArea.trim() || undefined,
        serviceAddress: form.serviceAddress.trim() || undefined,
        landmarkNotes: form.landmarkNotes.trim() || undefined,
        mapUrl: form.mapUrl.trim() || undefined,
        problemDescription: form.problemDescription.trim(),
        priority: form.priority,
        serviceType: form.serviceType,
        preferredVisitDate: combinedVisitDate,
        equipmentType: form.equipmentType.trim() || undefined,
        equipmentModel: form.equipmentModel.trim() || undefined,
        additionalNotes: form.additionalNotes.trim() || undefined,
      },
    });

    onClose();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={`Edit Service Card — ${request.referenceCode}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-1 max-h-[80vh] overflow-y-auto px-1">
        {/* Banner */}
        <div className="flex items-center space-x-2 text-xs text-amber-900 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
          <Sparkles className="h-4 w-4 text-brand-orange shrink-0" />
          <span>
            You are editing pre-commercial service intake details for <strong>{request.referenceCode}</strong>. Changes will immediately sync to technician cards.
          </span>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'details'
                ? 'border-brand-orange text-brand-orange'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Scope & Contact
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('equipment')}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'equipment'
                ? 'border-brand-orange text-brand-orange'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Machinery & Equipment
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('location')}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'location'
                ? 'border-brand-orange text-brand-orange'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Site & Map Location
          </button>
        </div>

        {/* Tab 1: Scope & Contact */}
        {activeTab === 'details' && (
          <div className="space-y-4 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Customer / Contact Person
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    value={form.contactPerson}
                    onChange={(e) => handleChange('contactPerson', e.target.value)}
                    placeholder="e.g. John Doe"
                    className="pl-9 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Company / Business Name
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    value={form.businessName}
                    onChange={(e) => handleChange('businessName', e.target.value)}
                    placeholder="e.g. Grand Laundry LLC"
                    className="pl-9 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    value={form.customerPhone}
                    onChange={(e) => handleChange('customerPhone', e.target.value)}
                    placeholder="+971 50 123 4567"
                    className="pl-9 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  WhatsApp Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-emerald-500" />
                  <Input
                    value={form.whatsAppNumber}
                    onChange={(e) => handleChange('whatsAppNumber', e.target.value)}
                    placeholder="+971 50 123 4567"
                    className="pl-9 text-xs"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reported Issue / Problem Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={form.problemDescription}
                onChange={(e) => handleChange('problemDescription', e.target.value)}
                rows={3}
                required
                placeholder="Describe the breakdown or client request..."
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Priority Level
                </label>
                <select
                  value={form.priority}
                  onChange={(e) => handleChange('priority', e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none bg-white font-medium"
                >
                  <option value="Normal">Normal Priority</option>
                  <option value="High">High Priority</option>
                  <option value="Emergency">Emergency Priority</option>
                  <option value="Low">Low Priority</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Service Type
                </label>
                <select
                  value={form.serviceType}
                  onChange={(e) => handleChange('serviceType', e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none bg-white font-medium"
                >
                  <option value="Standard">Standard Breakdown Repair</option>
                  <option value="Emergency">Emergency Rapid Service</option>
                  <option value="Maintenance">Preventive Maintenance</option>
                  <option value="Installation">Equipment Installation</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Visit Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    type="date"
                    value={form.preferredVisitDate}
                    onChange={(e) => handleChange('preferredVisitDate', e.target.value)}
                    className="pl-9 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Visit Time
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    type="time"
                    value={form.preferredVisitTime}
                    onChange={(e) => handleChange('preferredVisitTime', e.target.value)}
                    className="pl-9 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Machinery & Equipment */}
        {activeTab === 'equipment' && (
          <div className="space-y-4 pt-1">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Equipment Type / Machinery
              </label>
              <div className="relative">
                <Layers className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  value={form.equipmentType}
                  onChange={(e) => handleChange('equipmentType', e.target.value)}
                  placeholder="e.g. Commercial Washer-Extractor 50kg"
                  className="pl-9 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Model / Specification
              </label>
              <div className="relative">
                <Cpu className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  value={form.equipmentModel}
                  onChange={(e) => handleChange('equipmentModel', e.target.value)}
                  placeholder="e.g. MAG-W50-PRO / CSE"
                  className="pl-9 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Machinery Notes / Brand / Serial Number
              </label>
              <textarea
                value={form.additionalNotes}
                onChange={(e) => handleChange('additionalNotes', e.target.value)}
                rows={3}
                placeholder="e.g. Brand: Primus, Serial: 12301210, Location: Main Laundry Room"
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none"
              />
            </div>
          </div>
        )}

        {/* Tab 3: Site & Map Location */}
        {activeTab === 'location' && (
          <div className="space-y-4 pt-1">
            <ServiceLocationFields
              locationName={form.locationName}
              locationArea={form.locationArea}
              serviceAddress={form.serviceAddress}
              landmarkNotes={form.landmarkNotes}
              mapUrl={form.mapUrl}
              onChange={handleChange}
              requiredAddress={false}
            />
          </div>
        )}

        {/* Modal Footer */}
        <div className="flex justify-between items-center pt-3 border-t border-slate-100">
          <span className="text-[11px] text-slate-400">
            All updates are recorded in the audit trail.
          </span>
          <div className="flex space-x-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={updateMutation.isPending}
            >
              <X className="h-3.5 w-3.5 mr-1" /> Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-brand-orange hover:bg-[#CD832A] text-white font-bold"
              disabled={updateMutation.isPending}
            >
              <Save className="h-3.5 w-3.5 mr-1" />
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
};
