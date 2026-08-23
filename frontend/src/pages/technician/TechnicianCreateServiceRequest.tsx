import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Wrench,
  User,
  Building,
  Phone,
  AlertCircle,
  Calendar,
  FileText,
  ShieldCheck,
  ChevronLeft,
  Search,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useCreateServiceRequest } from '../../features/servicerequests/hooks/useServiceRequests';
import { useCustomers } from '../../features/customers/hooks/useCustomers';
import { CustomerLookupDto } from '../../services/customerService';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { ServiceLocationFields } from '../../components/common/ServiceLocationFields';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ROUTES } from '../../app/routes';

export function TechnicianCreateServiceRequest() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const createMutation = useCreateServiceRequest();
  const { data: customers = [] } = useCustomers();

  // Mode: Direct Entry vs Select Existing Customer
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');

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

  const handleSelectCustomer = (customerId: number) => {
    const cust = customers.find((c: CustomerLookupDto) => c.id === customerId);
    if (!cust) return;

    setSelectedCustomerId(customerId);
    setFormData((prev) => ({
      ...prev,
      contactPerson: cust.fullName || `${cust.firstName} ${cust.lastName}`.trim(),
      businessName: cust.companyName || prev.businessName,
      phone: cust.phone || prev.phone,
      whatsAppNumber: cust.phone || prev.whatsAppNumber,
      serviceAddress: cust.serviceAddress || prev.serviceAddress,
      locationArea: cust.locationArea || prev.locationArea,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.problemDescription.trim()) {
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        customerId: selectedCustomerId,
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

  const filteredCustomers = customers.filter((c: CustomerLookupDto) => {
    if (!customerSearchQuery.trim()) return false;
    const q = customerSearchQuery.toLowerCase();
    const name = (c.fullName || `${c.firstName} ${c.lastName}`).toLowerCase();
    const comp = (c.companyName || '').toLowerCase();
    const ph = (c.phone || '').toLowerCase();
    return name.includes(q) || comp.includes(q) || ph.includes(q);
  });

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
        {/* Section 1: Customer & Business Details */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center space-x-2">
              <User className="h-4 w-4 text-brand-orange" />
              <span>Customer & Commercial Entity</span>
            </h2>
            {selectedCustomerId && (
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                className="text-[11px] text-amber-700 hover:text-amber-800 font-semibold underline"
              >
                Clear Selected Customer
              </button>
            )}
          </div>

          {/* Customer Search / Quick Selection */}
          <div className="relative">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Search Registered Client Directory <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Search by company name, contact person or phone number..."
                value={customerSearchQuery}
                onChange={(e) => setCustomerSearchQuery(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>

            {/* Search Dropdown Results */}
            {customerSearchQuery.trim().length > 0 && filteredCustomers.length > 0 && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto divide-y divide-slate-100">
                {filteredCustomers.map((cust: CustomerLookupDto) => (
                  <button
                    key={cust.id}
                    type="button"
                    onClick={() => {
                      handleSelectCustomer(cust.id);
                      setCustomerSearchQuery('');
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-amber-50/50 flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <span className="font-bold text-slate-900 block">{cust.companyName || cust.fullName}</span>
                      <span className="text-slate-500 text-[11px]">{cust.fullName} • {cust.phone}</span>
                    </div>
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      Select
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contact Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company / Business Name
              </label>
              <div className="relative">
                <Building className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="text"
                  placeholder="e.g. Al Safa Commercial Laundry"
                  value={formData.businessName}
                  onChange={(e) => handleFieldChange('businessName', e.target.value)}
                  className="pl-9 h-9 text-xs font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Person Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="text"
                  placeholder="e.g. Mohammed Al Mansoori"
                  value={formData.contactPerson}
                  onChange={(e) => handleFieldChange('contactPerson', e.target.value)}
                  className="pl-9 h-9 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number <span className="text-slate-400 font-normal">(Direct)</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="text"
                  placeholder="+971 50 123 4567"
                  value={formData.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  className="pl-9 h-9 text-xs font-mono"
                />
              </div>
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
    </div>
  );
}
