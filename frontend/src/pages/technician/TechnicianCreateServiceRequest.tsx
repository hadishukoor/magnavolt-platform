import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Wrench,
  User,
  AlertCircle,
  Calendar,
  FileText,
  ShieldCheck,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useCreateServiceRequest } from '../../features/servicerequests/hooks/useServiceRequests';
import {
  CustomerSearchDto,
  CustomerDetailDto,
  CustomerLocationDto,
} from '../../services/customerService';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { ServiceLocationFields } from '../../components/common/ServiceLocationFields';
import { ClientSelector } from '../../components/common/ClientSelector';
import { ClientLocationSelector } from '../../components/common/ClientLocationSelector';
import { ClientSummaryCard } from '../../components/common/ClientSummaryCard';
import { ClientAddLocationModal } from '../../components/common/ClientAddLocationModal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ROUTES } from '../../app/routes';

export function TechnicianCreateServiceRequest() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const createMutation = useCreateServiceRequest();

  // Mode: Selected Central Client & Location
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerSearchDto | CustomerDetailDto | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<CustomerLocationDto | null>(null);
  const [isAddLocationOpen, setIsAddLocationOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    businessName: '',
    contactPerson: '',
    phone: '+971 ',
    whatsAppNumber: '',
    locationName: '',
    locationArea: 'Dubai',
    serviceAddress: '',
    landmarkNotes: '',
    mapUrl: '',
    equipmentType: '',
    equipmentModel: '',
    problemDescription: '',
    priority: 2, // 1=Low, 2=Normal, 3=High, 4=Emergency
    preferredVisitDate: new Date().toISOString().split('T')[0],
    additionalNotes: '',
  });

  const handleFieldChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectCustomer = (customer: CustomerSearchDto | CustomerDetailDto | null) => {
    setSelectedCustomer(customer);
    if (!customer) {
      setSelectedLocation(null);
      return;
    }

    const primaryLoc = customer.locations?.find((l) => l.isPrimary) || customer.locations?.[0] || null;
    setSelectedLocation(primaryLoc);

    setFormData((prev) => ({
      ...prev,
      contactPerson: customer.fullName || `${customer.firstName} ${customer.lastName}`.trim(),
      businessName: customer.companyName || prev.businessName,
      phone: customer.phone || prev.phone,
      whatsAppNumber: customer.phone || prev.whatsAppNumber,
      serviceAddress: primaryLoc?.address || customer.primaryAddress || prev.serviceAddress,
      locationArea: primaryLoc?.area || primaryLoc?.city || customer.primaryArea || prev.locationArea,
      locationName: primaryLoc?.locationName || prev.locationName,
      landmarkNotes: primaryLoc?.landmarkNotes || prev.landmarkNotes,
      mapUrl: primaryLoc?.mapUrl || prev.mapUrl,
    }));
  };

  const handleSelectLocation = (loc: CustomerLocationDto | null) => {
    setSelectedLocation(loc);
    if (loc) {
      setFormData((prev) => ({
        ...prev,
        locationName: loc.locationName,
        serviceAddress: loc.address,
        locationArea: loc.area || loc.city,
        landmarkNotes: loc.landmarkNotes || '',
        mapUrl: loc.mapUrl || '',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.problemDescription.trim()) {
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        customerId: selectedCustomer?.id,
        businessName: formData.businessName.trim() || undefined,
        contactPerson: formData.contactPerson.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        whatsAppNumber: formData.whatsAppNumber.trim() || undefined,
        locationName: formData.locationName.trim() || undefined,
        locationArea: formData.locationArea.trim() || undefined,
        serviceAddress: formData.serviceAddress.trim() || undefined,
        landmarkNotes: formData.landmarkNotes.trim() || undefined,
        mapUrl: formData.mapUrl.trim() || undefined,
        equipmentType: formData.equipmentType.trim() || undefined,
        equipmentModel: formData.equipmentModel.trim() || undefined,
        problemDescription: formData.problemDescription.trim(),
        priority: Number(formData.priority),
        preferredVisitDate: formData.preferredVisitDate ? new Date(formData.preferredVisitDate).toISOString() : undefined,
        additionalNotes: formData.additionalNotes.trim() || undefined,
      });

      if (result && result.id) {
        navigate(ROUTES.TECH.JOB_DETAIL(result.id));
      }
    } catch {
      // Error handled by mutation hook
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Breadcrumbs
          items={[
            { label: 'Assigned Jobs', path: ROUTES.TECH.JOBS },
            { label: 'Create Normal Service' },
          ]}
        />
        <Link
          to={ROUTES.TECH.JOBS}
          className="inline-flex items-center text-xs font-bold text-slate-500 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs transition-colors"
        >
          <ChevronLeft className="h-3.5 w-3.5 mr-1" />
          Back to Assigned Jobs
        </Link>
      </div>

      {/* Hero Header & Server Assignment Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Wrench className="h-5 w-5" />
              </span>
              <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                Field Technician Intake
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-2">
              New Normal Service Work Order
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
              Creates a standard work order under your active assignment with full on-site diagnosis, quotation revision, parts approval, and commercial invoicing.
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3.5 shrink-0 flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Assigned Specialist
              </span>
              <span className="text-xs font-bold text-white block">
                {user?.username || 'Field Specialist'}
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold flex items-center mt-0.5">
                <Sparkles className="h-3 w-3 mr-1 inline" /> Self-Assigned
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Intake Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Section 1: Unified Client & Location Selection */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center space-x-2">
              <User className="h-4 w-4 text-brand-orange" />
              <span>Client & Facility Selection</span>
            </h2>
            {selectedCustomer && (
              <button
                type="button"
                onClick={() => handleSelectCustomer(null)}
                className="text-[11px] text-amber-700 hover:text-amber-800 font-semibold underline"
              >
                Clear Client
              </button>
            )}
          </div>

          {selectedCustomer ? (
            <div className="space-y-4">
              <ClientSummaryCard
                customer={selectedCustomer}
                location={selectedLocation}
                onChangeClient={() => handleSelectCustomer(null)}
                onAddLocation={() => setIsAddLocationOpen(true)}
              />

              <ClientLocationSelector
                customerId={selectedCustomer.id}
                selectedLocationId={selectedLocation?.id || null}
                onSelectLocation={handleSelectLocation}
                onAddLocationRequested={() => setIsAddLocationOpen(true)}
              />
            </div>
          ) : (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Search Central Client Directory <span className="text-slate-400 font-normal">(Company, Contact, Phone, TRN)</span>
              </label>
              <ClientSelector
                selectedCustomer={selectedCustomer}
                onSelectClient={handleSelectCustomer}
                placeholder="Type to search existing company name, contact person, or +971 phone..."
              />
            </div>
          )}

          {/* Contact Details (Editable/Customizable) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company / Business Name
              </label>
              <Input
                type="text"
                placeholder="e.g. Al Safa Commercial Laundry"
                value={formData.businessName}
                onChange={(e) => handleFieldChange('businessName', e.target.value)}
                className="h-9 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Person Name
              </label>
              <Input
                type="text"
                placeholder="e.g. Mohammed Al Mansoori"
                value={formData.contactPerson}
                onChange={(e) => handleFieldChange('contactPerson', e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number <span className="text-slate-400 font-normal">(Direct)</span>
              </label>
              <Input
                type="text"
                placeholder="+971 50 123 4567"
                value={formData.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                className="h-9 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                WhatsApp Number <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <Input
                type="text"
                placeholder="Leave blank if same as phone"
                value={formData.whatsAppNumber}
                onChange={(e) => handleFieldChange('whatsAppNumber', e.target.value)}
                className="h-9 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Reusable Service Location & Map Fields */}
        <ServiceLocationFields
          locationName={formData.locationName}
          locationArea={formData.locationArea}
          serviceAddress={formData.serviceAddress}
          landmarkNotes={formData.landmarkNotes}
          mapUrl={formData.mapUrl}
          onChange={(field, val) => handleFieldChange(field, val)}
          requiredAddress={false}
        />

        {/* Section 3: Equipment & Machinery Details */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-3.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center space-x-2 border-b border-slate-100 pb-2">
            <Wrench className="h-4 w-4 text-brand-orange" />
            <span>Equipment & Machinery Information <span className="text-slate-400 font-normal lowercase">(optional)</span></span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Machine / Equipment Type
              </label>
              <Input
                type="text"
                placeholder="e.g. Commercial Washing Extractor, Industrial Boiler"
                value={formData.equipmentType}
                onChange={(e) => handleFieldChange('equipmentType', e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Brand / Model Code
              </label>
              <Input
                type="text"
                placeholder="e.g. Electrolux W5250N / Grundfos CR-32"
                value={formData.equipmentModel}
                onChange={(e) => handleFieldChange('equipmentModel', e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Problem Scope, Priority & Scheduling */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-3.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center space-x-2 border-b border-slate-100 pb-2">
            <AlertCircle className="h-4 w-4 text-brand-orange" />
            <span>Problem Description & Priority</span>
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reported Problem / Initial Scope <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              data-testid="problem-description-input"
              placeholder="Describe machine issue or customer requirement (e.g. High vibration on spin cycle, bearing noise, thermal overload error)..."
              value={formData.problemDescription}
              onChange={(e) => handleFieldChange('problemDescription', e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-slate-900 focus:outline-none leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Priority Level <span className="text-rose-600">*</span>
              </label>
              <select
                value={formData.priority}
                onChange={(e) => handleFieldChange('priority', Number(e.target.value))}
                className="w-full h-9 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900 bg-white cursor-pointer"
              >
                <option value={4}>EMERGENCY — Immediate attention</option>
                <option value={3}>HIGH — Attend as soon as possible</option>
                <option value={2}>MEDIUM — Normal scheduled service</option>
                <option value={1}>LOW — Routine maintenance</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Visit / Service Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="date"
                  value={formData.preferredVisitDate}
                  onChange={(e) => handleFieldChange('preferredVisitDate', e.target.value)}
                  className="w-full pl-9 h-9 pr-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900 bg-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Internal / Site Notes <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                placeholder="e.g. Bring replacement 9kW heating element and seal kit"
                value={formData.additionalNotes}
                onChange={(e) => handleFieldChange('additionalNotes', e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(ROUTES.TECH.JOBS)}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            isLoading={createMutation.isPending}
            data-testid="submit-normal-service-button"
            className="w-full sm:w-auto bg-brand-orange hover:bg-[#c98b3c] text-white font-extrabold px-6"
          >
            <Wrench className="h-4 w-4 mr-1.5" />
            Create Normal Service Request
          </Button>
        </div>
      </form>

      {/* Add Location Modal */}
      {selectedCustomer && isAddLocationOpen && (
        <ClientAddLocationModal
          isOpen={isAddLocationOpen}
          onClose={() => setIsAddLocationOpen(false)}
          customerId={selectedCustomer.id}
          customerName={selectedCustomer.companyName || selectedCustomer.fullName}
          onLocationAdded={(newLoc) => {
            handleSelectLocation(newLoc);
            setIsAddLocationOpen(false);
          }}
        />
      )}
    </div>
  );
}
