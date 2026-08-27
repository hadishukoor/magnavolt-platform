import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useParts } from '../../features/parts/hooks/useParts';
import { quickFixService } from '../../services/quickFixService';
import { invoiceService } from '../../services/invoiceService';
import { useToastStore } from '../../store/useToastStore';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { QuickFixRequestDto, QuickFixResultDto } from '../../types/quickfix.types';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import { ClientSelector } from '../../components/common/ClientSelector';
import { ClientSummaryCard } from '../../components/common/ClientSummaryCard';
import { CustomerSearchDto, CustomerDetailDto } from '../../services/customerService';
import {
  Zap,
  User,
  Building,
  Phone,
  Mail,
  Wrench,
  Package,
  Trash2,
  Receipt,
  Download,
  CheckCircle2,
  ChevronLeft,
  Loader2,
  Search,
} from 'lucide-react';

const SCOPE_PRESETS = [
  'Emergency Pump Calibration & Seal Replacement',
  'Rapid Motor Bearing & Thermostat Swap',
  'Emergency High-Pressure Hose & Valve Refurbishment',
  'Commercial Diagnostic & Electrical Sensor Replacement',
];

export function TechnicianQuickFix() {
  const { data: catalogParts } = useParts();
  const { addToast } = useToastStore();

  // Central Customer State
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerSearchDto | CustomerDetailDto | null>(null);

  // Form State
  const [companyName, setCompanyName] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+971 ');
  const [customerEmail, setCustomerEmail] = useState('');
  const [serviceAddress, setServiceAddress] = useState('');
  const [locationArea, setLocationArea] = useState('Dubai');
  const [locationName, setLocationName] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [scopeOfWork, setScopeOfWork] = useState('');
  const [laborCharge, setLaborCharge] = useState<number>(250);
  const [selectedParts, setSelectedParts] = useState<
    Array<{ partId: number; itemDescription: string; quantity: number; unitPrice: number }>
  >([]);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [isVatApplied, setIsVatApplied] = useState<boolean>(true);
  const [paymentTerms, setPaymentTerms] = useState<string>('Immediate Cash');
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
  const [paymentReference, setPaymentReference] = useState<string>('');
  const [isPaidImmediate, setIsPaidImmediate] = useState<boolean>(true);

  // UI state
  const [partSearch, setPartSearch] = useState('');
  const [partDropdownOpen, setPartDropdownOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultData, setResultData] = useState<QuickFixResultDto | null>(null);

  // Financial Calculations
  const partsSubtotal = useMemo(() => {
    return selectedParts.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  }, [selectedParts]);

  const grossSubtotal = useMemo(() => {
    return Number(laborCharge || 0) + partsSubtotal;
  }, [laborCharge, partsSubtotal]);

  const taxableSubtotal = useMemo(() => {
    return Math.max(0, grossSubtotal - Number(discountAmount || 0));
  }, [grossSubtotal, discountAmount]);

  const vatAmount = useMemo(() => {
    return isVatApplied ? Math.round(taxableSubtotal * 0.05 * 100) / 100 : 0;
  }, [taxableSubtotal, isVatApplied]);

  const grandTotal = useMemo(() => {
    return Math.round((taxableSubtotal + vatAmount) * 100) / 100;
  }, [taxableSubtotal, vatAmount]);

  // Filter Catalog
  const filteredCatalog = useMemo(() => {
    if (!catalogParts) return [];
    if (!partSearch.trim()) return catalogParts.slice(0, 8);
    const term = partSearch.toLowerCase();
    return catalogParts.filter(
      (p) =>
        p.partName.toLowerCase().includes(term) ||
        p.partNumber.toLowerCase().includes(term)
    );
  }, [catalogParts, partSearch]);

  const handleAddPart = (part: any) => {
    const existing = selectedParts.find((p) => p.partId === part.id);
    if (existing) {
      setSelectedParts(
        selectedParts.map((p) =>
          p.partId === part.id ? { ...p, quantity: p.quantity + 1 } : p
        )
      );
    } else {
      setSelectedParts([
        ...selectedParts,
        {
          partId: part.id,
          itemDescription: `${part.partName} (${part.partNumber})`,
          quantity: 1,
          unitPrice: part.defaultSellingPriceAed || 0,
        },
      ]);
    }
    setPartSearch('');
    setPartDropdownOpen(false);
  };

  const handleRemovePart = (index: number) => {
    setSelectedParts(selectedParts.filter((_, idx) => idx !== index));
  };

  const handleQuantityChange = (index: number, qty: number) => {
    if (qty <= 0) {
      handleRemovePart(index);
      return;
    }
    setSelectedParts(
      selectedParts.map((p, idx) => (idx === index ? { ...p, quantity: qty } : p))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim()) {
      addToast({ type: 'error', title: 'Missing Customer Name', description: 'Please enter customer / contact person name.' });
      return;
    }
    if (!scopeOfWork.trim()) {
      addToast({ type: 'error', title: 'Missing Scope', description: 'Please specify the scope of work.' });
      return;
    }

    const trimmedName = customerName.trim();
    const nameParts = trimmedName.split(' ');
    const firstName = nameParts[0] || 'QuickFix';
    const lastName = nameParts.slice(1).join(' ') || 'Customer';

    const payload: QuickFixRequestDto = {
      scopeOfWork,
      customerName: trimmedName,
      customerFirstName: firstName,
      customerLastName: lastName,
      customerPhone,
      customerEmail: customerEmail.trim() || undefined,
      companyName: companyName.trim() || trimmedName,
      serviceAddress: serviceAddress.trim() || undefined,
      locationArea: locationArea.trim() || undefined,
      locationName: locationName.trim() || undefined,
      mapUrl: mapUrl.trim() || undefined,
      laborCharge: Number(laborCharge || 0),
      parts: selectedParts,
      discountAmount: Number(discountAmount || 0),
      isVatApplied,
      vatRate: 5.0,
      paymentTerms,
      immediatePayment:
        isPaidImmediate && paymentTerms !== 'Credit Sale'
          ? {
              amount: grandTotal,
              paymentMethod,
              paymentReference: paymentReference.trim() || undefined,
              notes: 'Quick Fix field payment collection.',
            }
          : undefined,
      notes: 'Quick Fix on-site execution.',
    };

    try {
      setIsSubmitting(true);
      const result = await quickFixService.create(payload);
      setResultData(result);
      addToast({
        type: 'success',
        title: 'Quick Fix Completed & Invoiced!',
        description: `Service Ticket ${result.serviceRequest.referenceCode} and Invoice ${result.invoice.invoiceNumber} created.`,
      });
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to create Quick Fix.';
      addToast({ type: 'error', title: 'Quick Fix Failed', description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPdf = async (invoiceId: number, invoiceNum: string) => {
    try {
      const blob = await invoiceService.downloadPdf(invoiceId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice-${invoiceNum}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      addToast({ type: 'error', title: 'PDF Download Failed', description: 'Could not generate invoice PDF.' });
    }
  };

  const handleWhatsAppCustomer = async (data: QuickFixResultDto) => {
    const rawPhone = customerPhone || data.serviceRequest?.customerPhone;
    if (!rawPhone || !rawPhone.trim() || rawPhone.replace(/[^0-9]/g, '').length < 7) {
      addToast({
        type: 'warning',
        title: 'Customer Phone Unavailable',
        description: 'Customer WhatsApp number is not available.',
      });
      return;
    }
    try {
      const res = await invoiceService.getWhatsAppUrl(data.invoice.id);
      if (res?.whatsAppUrl) {
        window.open(res.whatsAppUrl, '_blank');
        return;
      }
    } catch {
      // Fallback wa.me direct link
    }
    const cleanPhone = (rawPhone || '').replace(/[^0-9]/g, '');
    const clientName = customerName.trim() || data.serviceRequest?.customerName || 'Valued Customer';
    const amount = (data.invoice.totalAmountAed || 0).toFixed(2);
    const msg = `Hello ${clientName},\n\nYour MAGNAVOLT Quick Fix service invoice ${data.invoice.invoiceNumber} has been generated for AED ${amount}.\n\nPlease find the invoice PDF attached.\n\nThank you,\nMAGNAVOLT Technical Services L.L.C - S.P.C`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs
        items={[
          { label: 'Technician Workspace', path: '/tech/jobs' },
          { label: 'Assigned Jobs Feed', path: '/tech/jobs' },
          { label: 'Quick Fix Emergency Work', icon: Zap },
        ]}
      />

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-3.5">
          <Link
            to="/tech/jobs"
            className="h-10 w-10 rounded-xl bg-slate-100/90 hover:bg-slate-200/80 border border-slate-200/80 text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center flex-shrink-0 group shadow-2xs"
            title="Back to Assigned Jobs"
          >
            <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-0.5 text-slate-700" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Quick Fix Rapid Invoicing
              </h1>
              <QuickFixBadge size="md" />
            </div>
            <p className="text-xs text-slate-500">
              Instantaneous on-site service record generation, diagnostic ticketing, and finalized commercial tax invoice settlement.
            </p>
          </div>
        </div>
      </div>

      {/* Main Execution Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Customer & Corporate Account Details */}
        <div className="bg-white sm:border sm:border-slate-200/80 sm:rounded-xl sm:shadow-xs p-4 sm:p-6 rounded-none border-x-0 border-t-0 border-b border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <User className="h-4 w-4 text-[#E09C47]" />
              <span>1. Customer & Account Details</span>
            </h2>
            {selectedCustomer && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCustomer(null);
                  setServiceAddress('');
                  setLocationArea('Dubai');
                  setLocationName('');
                  setMapUrl('');
                }}
                className="text-[11px] text-amber-700 hover:text-amber-800 font-semibold underline"
              >
                Clear Client
              </button>
            )}
          </div>

          {/* Unified Client Selection */}
          {selectedCustomer ? (
            <ClientSummaryCard
              customer={selectedCustomer}
              onChangeClient={() => {
                setSelectedCustomer(null);
                setServiceAddress('');
                setLocationArea('Dubai');
                setLocationName('');
                setMapUrl('');
              }}
            />
          ) : (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Search Central Client Directory <span className="text-slate-400 font-normal">(Company, Contact, Phone, TRN)</span>
              </label>
              <ClientSelector
                selectedCustomer={selectedCustomer}
                onSelectClient={(cust) => {
                  setSelectedCustomer(cust);
                  if (cust) {
                    setCompanyName(cust.companyName || '');
                    setCustomerName(cust.fullName || `${cust.firstName} ${cust.lastName}`.trim());
                    setCustomerPhone(cust.phone || '+971 ');
                    setCustomerEmail(cust.email || '');
                    setServiceAddress(cust.primaryAddress || '');
                    setLocationArea(cust.primaryArea || 'Dubai');
                    setLocationName(cust.companyName || '');
                  }
                }}
                placeholder="Search registered company name, owner, or +971 phone..."
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client / Company Name
              </label>
              <div className="relative">
                <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Al Falasi Commercial Laundry"
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors shadow-2xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Customer / Contact Name *
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Rashid Al-Nuaimi"
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors shadow-2xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number (WhatsApp Ready)
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+971 50 123 4567"
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors font-mono shadow-2xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Customer Email Address (Optional)
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="client@company.ae (optional)"
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors shadow-2xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Site / Street Address (Optional)
              </label>
              <input
                type="text"
                value={serviceAddress}
                onChange={(e) => setServiceAddress(e.target.value)}
                placeholder="e.g. Al Quoz 3, Warehouse 12"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors shadow-2xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Google Maps Link / URL (Optional)
              </label>
              <input
                type="url"
                value={mapUrl}
                onChange={(e) => setMapUrl(e.target.value)}
                placeholder="e.g. https://maps.app.goo.gl/..."
                className="w-full px-3.5 py-2 border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors shadow-2xs"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Scope of Work & Labor Charge */}
        <div className="bg-white sm:border sm:border-slate-200/80 sm:rounded-xl sm:shadow-xs p-4 sm:p-6 rounded-none border-x-0 border-t-0 border-b border-slate-200/80 space-y-4">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2.5 flex items-center space-x-2">
            <Wrench className="h-4 w-4 text-[#E09C47]" />
            <span>2. Scope of Work & Labor Charge</span>
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Field Work Performed *
            </label>
            <textarea
              rows={2}
              required
              value={scopeOfWork}
              onChange={(e) => setScopeOfWork(e.target.value)}
              placeholder="Describe emergency troubleshooting, parts replacement, or calibration performed..."
              className="w-full border border-slate-300 rounded-md px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors shadow-2xs"
            />

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {SCOPE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setScopeOfWork(preset)}
                  className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 hover:bg-amber-50 hover:text-amber-900 hover:border-amber-300 text-slate-700 transition-colors border border-slate-200 shadow-2xs cursor-pointer"
                >
                  + {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Technician Labor Charge (AED)
            </label>
            <div className="relative max-w-xs">
              <input
                type="number"
                min="0"
                step="0.01"
                value={laborCharge}
                onChange={(e) => setLaborCharge(Number(e.target.value))}
                className="w-full pl-3.5 pr-12 py-2 border border-slate-300 rounded-md text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 font-mono shadow-2xs"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                AED
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Catalog Spare Parts */}
        <div className="bg-white sm:border sm:border-slate-200/80 sm:rounded-xl sm:shadow-xs p-4 sm:p-6 rounded-none border-x-0 border-t-0 border-b border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-4">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <Package className="h-4 w-4 text-[#E09C47]" />
              <span>3. Replacement Parts from Catalog</span>
            </h2>
            <span className="text-xs text-slate-700 font-bold font-mono">
              Parts Total: {partsSubtotal.toFixed(2)} AED
            </span>
          </div>

          {/* Parts Search & Live Picker Dropdown */}
          <div className="relative">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={partSearch}
                onFocus={() => setPartDropdownOpen(true)}
                onChange={(e) => {
                  setPartSearch(e.target.value);
                  setPartDropdownOpen(true);
                }}
                placeholder="Search spare parts by name or part # (e.g. Valve, Belt, PRT-ELX)..."
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors shadow-2xs"
              />
            </div>

            {partDropdownOpen && (
              <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl z-30 max-h-56 overflow-y-auto divide-y divide-slate-100">
                {filteredCatalog.length === 0 ? (
                  <div className="p-3 text-center text-xs text-slate-400">
                    No matching catalog parts found.
                  </div>
                ) : (
                  filteredCatalog.map((part) => (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => handleAddPart(part)}
                      className="w-full p-3 text-left hover:bg-slate-50 flex items-center justify-between transition-colors text-xs cursor-pointer"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{part.partName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {part.partNumber} • Stock: {part.stockQuantity}
                        </div>
                      </div>
                      <div className="font-bold text-slate-900 font-mono">
                        {(part.defaultSellingPriceAed || 0).toFixed(2)} AED
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Selected Parts List Table */}
          {selectedParts.length > 0 && (
            <div className="space-y-2 pt-2">
              {selectedParts.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-slate-50 border border-slate-200/80 rounded-lg p-3 text-xs"
                >
                  <div className="flex-1 pr-3">
                    <div className="font-bold text-slate-900">{item.itemDescription}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {item.unitPrice.toFixed(2)} AED each
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(idx, item.quantity - 1)}
                      className="h-7 w-7 rounded-md bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs shadow-2xs cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-bold text-slate-900 font-mono">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(idx, item.quantity + 1)}
                      className="h-7 w-7 rounded-md bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs shadow-2xs cursor-pointer"
                    >
                      +
                    </button>

                    <div className="w-20 text-right font-black text-slate-900 font-mono">
                      {(item.quantity * item.unitPrice).toFixed(2)} AED
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemovePart(idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 4: Commercial Breakdown & Payment Terms */}
        <div className="bg-white sm:border sm:border-slate-200/80 sm:rounded-xl sm:shadow-xs p-4 sm:p-6 rounded-none border-x-0 border-t-0 border-b border-slate-200/80 space-y-4">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2.5 flex items-center space-x-2">
            <Receipt className="h-4 w-4 text-[#E09C47]" />
            <span>4. Commercial Terms & Settlement</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Commercial Adjustments */}
            <div className="space-y-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Commercial Discount (AED)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 font-mono shadow-2xs"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <span className="text-xs font-semibold text-slate-700">
                  Apply UAE VAT (5.00%)
                </span>
                <input
                  type="checkbox"
                  checked={isVatApplied}
                  onChange={(e) => setIsVatApplied(e.target.checked)}
                  className="h-4 w-4 rounded bg-white border-slate-300 text-[#E09C47] focus:ring-[#E09C47] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Terms
                </label>
                <select
                  value={paymentTerms}
                  onChange={(e) => {
                    setPaymentTerms(e.target.value);
                    if (e.target.value === 'Credit Sale') {
                      setIsPaidImmediate(false);
                    } else {
                      setIsPaidImmediate(true);
                    }
                  }}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium shadow-2xs cursor-pointer"
                >
                  <option value="Immediate Cash">Immediate Cash</option>
                  <option value="Card Payment">Card Payment</option>
                  <option value="Bank Transfer">Bank Transfer (CBD/FAB)</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Credit Sale">Credit Sale (Deferred Accounts Receivable)</option>
                </select>
              </div>

              {/* Immediate Payment Details if not Credit Sale */}
              {paymentTerms !== 'Credit Sale' && (
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">Record Immediate Settlement</span>
                    <input
                      type="checkbox"
                      checked={isPaidImmediate}
                      onChange={(e) => setIsPaidImmediate(e.target.checked)}
                      className="h-4 w-4 rounded bg-white border-slate-300 text-[#E09C47] focus:ring-[#E09C47] cursor-pointer"
                    />
                  </div>

                  {isPaidImmediate && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="block text-[10px] text-slate-500 font-bold mb-0.5">Method</label>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 font-medium shadow-2xs cursor-pointer"
                        >
                          <option value="Cash">Cash</option>
                          <option value="Card">Card</option>
                          <option value="Bank Transfer">Bank Transfer</option>
                          <option value="Cheque">Cheque</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 font-bold mb-0.5">Reference #</label>
                        <input
                          type="text"
                          value={paymentReference}
                          onChange={(e) => setPaymentReference(e.target.value)}
                          placeholder="e.g. CASH-101"
                          className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 shadow-2xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Authoritative Live Financial Preview Box (Navy Enterprise Style) */}
            <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 text-white flex flex-col justify-between space-y-4 shadow-sm">
              <div className="space-y-2 text-xs">
                <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  Commercial Calculation Engine
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Gross Subtotal:</span>
                  <span className="font-mono font-bold">{grossSubtotal.toFixed(2)} AED</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-rose-400 font-semibold">
                    <span>Discount:</span>
                    <span className="font-mono">-{discountAmount.toFixed(2)} AED</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-300">
                  <span>Taxable Subtotal:</span>
                  <span className="font-mono font-bold">{taxableSubtotal.toFixed(2)} AED</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>UAE VAT (5%):</span>
                  <span className="font-mono">+{vatAmount.toFixed(2)} AED</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800">
                <div className="bg-slate-950/90 p-4 rounded-lg flex items-center justify-between border border-slate-800 shadow-inner">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Grand Total Due
                  </span>
                  <span className="text-xl font-black text-[#E09C47] font-mono">
                    {grandTotal.toFixed(2)} AED
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Primary Action Button (Modern Enterprise Style) */}
        <div className="pt-2 pb-6">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-start text-left px-6 py-4 rounded-xl bg-[#df9f4b] hover:bg-[#c98b3c] text-white shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="h-6 w-6 animate-spin text-white flex-shrink-0 mr-4" />
            ) : (
              <Zap className="h-6 w-6 fill-current text-white flex-shrink-0 mr-4" />
            )}
            <div className="flex-1 min-w-0">
              <div className="text-white font-bold tracking-wide text-sm sm:text-base uppercase">
                {isSubmitting
                  ? 'Generating Quick Fix Invoice...'
                  : 'GENERATE QUICK FIX INVOICE & COMPLETE SERVICE'}
              </div>
              <div className="text-white/90 text-xs sm:text-sm font-medium mt-0.5">
                Instant Field Ticket & Tax Invoice Settlement
              </div>
            </div>
            <div className="hidden sm:flex items-center text-right flex-shrink-0 pl-4 font-mono font-bold text-white text-sm">
              {grandTotal.toFixed(2)} AED
            </div>
          </button>
        </div>
      </form>

      {/* Success Modal with PDF Download & WhatsApp Trigger */}
      {resultData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl text-center">
            <div className="h-16 w-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900">
                Quick Fix Completed Successfully
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Direct service ticket and commercial tax invoice generated with zero delay.
              </p>
            </div>

            {/* Details Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-left space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Service Ticket:</span>
                <span className="font-mono font-bold text-slate-900 flex items-center gap-1.5">
                  <QuickFixBadge size="xs" />
                  {resultData.serviceRequest.referenceCode}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Invoice Number:</span>
                <span className="font-mono font-bold text-emerald-700">
                  {resultData.invoice.invoiceNumber}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Grand Total:</span>
                <span className="font-mono font-black text-slate-900 text-sm">
                  {resultData.invoice.totalAmountAed?.toFixed(2)} AED
                </span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-slate-200/60">
                <span className="text-slate-500 font-medium">Settlement Status:</span>
                <span className={`px-2 py-0.5 rounded font-black text-[10px] uppercase tracking-wider ${
                  resultData.invoice.status === 3 || String(resultData.invoice.status).toLowerCase() === 'paid'
                    ? 'bg-emerald-100 text-emerald-800'
                    : resultData.invoice.status === 2 || String(resultData.invoice.status).toLowerCase() === 'partiallypaid'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {resultData.invoice.status === 3 || String(resultData.invoice.status).toLowerCase() === 'paid'
                    ? 'PAID'
                    : resultData.invoice.status === 2 || String(resultData.invoice.status).toLowerCase() === 'partiallypaid'
                    ? 'PARTIALLY PAID'
                    : 'UNPAID'}
                </span>
              </div>
              <div className="flex justify-between items-center text-[11px] text-slate-500">
                <span>Amount Paid: <strong className="text-slate-800 font-mono">{(resultData.invoice.amountPaidAed || 0).toFixed(2)} AED</strong></span>
                <span>Balance Due: <strong className="text-slate-800 font-mono">{(resultData.invoice.balanceDueAed || 0).toFixed(2)} AED</strong></span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  handleDownloadPdf(resultData.invoice.id, resultData.invoice.invoiceNumber)
                }
                className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors shadow-xs"
              >
                <Download className="h-4 w-4" />
                <span>Download Official Invoice PDF</span>
              </button>

              <button
                type="button"
                onClick={() => handleWhatsAppCustomer(resultData)}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors shadow-xs"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp Customer</span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setResultData(null);
                    setCustomerName('');
                    setCompanyName('');
                    setScopeOfWork('');
                    setSelectedParts([]);
                  }}
                  className="py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors"
                >
                  Create Another
                </button>
                <Link
                  to="/tech/jobs"
                  className="py-2.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold text-xs flex items-center justify-center transition-colors"
                >
                  View All Jobs
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

