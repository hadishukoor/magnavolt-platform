import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Receipt,
  Package,
  Wrench,
  CreditCard,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Loader2,
  X,
  FileText,
  AlertCircle,
} from 'lucide-react';
import {
  ServiceRequestDto,
  ServiceRequestCompletionResultDto,
  CompleteAndInvoiceServiceRequestDto,
} from '../../types/serviceRequest.types';
import { QuotationDto } from '../../types/quotation.types';
import { useCompleteAndInvoiceServiceRequest } from '../../features/servicerequests/hooks/useServiceRequests';
import { useToastStore } from '../../store/useToastStore';
import {
  isQuotationInvoicable,
} from '../../utils/quotationStatusUtils';

export interface CompleteAndInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceRequest: ServiceRequestDto;
  initialQuotation?: QuotationDto | null;
  linkedQuotations?: QuotationDto[];
  onSuccess: (result: ServiceRequestCompletionResultDto) => void;
}

export function CompleteAndInvoiceModal({
  isOpen,
  onClose,
  serviceRequest,
  initialQuotation = null,
  linkedQuotations = [],
  onSuccess,
}: CompleteAndInvoiceModalProps) {
  const { addToast } = useToastStore();
  const completeMutation = useCompleteAndInvoiceServiceRequest();
  const prevIsOpenRef = useRef(false);

  // Helper to reliably classify labor and service items
  const isLaborItem = (i: any) => {
    const type = (i.itemType || '').toLowerCase();
    if (type === 'labor' || type === 'service' || String(i.itemType) === '1') return true;
    if (i.partId !== null && i.partId !== undefined && i.partId > 0) return false;
    const unit = (i.unit || '').toUpperCase();
    if (unit === 'SRV' || unit === 'SVC' || unit === 'LABOR') return true;
    const name = (i.itemName || '').toLowerCase();
    if (name.includes('labor') || name.includes('service')) return true;
    const desc = (i.itemDescription || '').toLowerCase();
    return (
      desc.includes('labor') ||
      desc.includes('service') ||
      desc.includes('repair') ||
      desc.includes('overhaul') ||
      desc.includes('diagnostic') ||
      desc.includes('calibration') ||
      desc.includes('inspection') ||
      desc.includes('replacement &') ||
      desc.includes('installation') ||
      desc.includes('assistant') ||
      desc.includes('scope') ||
      desc.includes('work')
    );
  };

  // Commercial States
  const [selectedQuotationId, setSelectedQuotationId] = useState<number | null>(
    initialQuotation?.id ?? null
  );
  const [laborCharge, setLaborCharge] = useState<number>(150);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [isVatApplied, setIsVatApplied] = useState<boolean>(false);
  const [vatRate, setVatRate] = useState<number>(5.0);
  const [paymentTerms, setPaymentTerms] = useState<string>('');

  // Progressive Payment States
  const [collectPaymentNow, setCollectPaymentNow] = useState<boolean>(true);
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [paymentReference, setPaymentReference] = useState<string>('');

  // Work & Warranty States
  const [completionNotes, setCompletionNotes] = useState<string>('');
  const [provideWarranty, setProvideWarranty] = useState<boolean>(false);
  const [warrantyDuration, setWarrantyDuration] = useState<number>(0);
  const [warrantyUnit, setWarrantyUnit] = useState<string>('Days');
  const [warrantyDescription, setWarrantyDescription] = useState<string>('');

  // Progressive UI Expanders
  const [showPartsDetails, setShowPartsDetails] = useState<boolean>(false);

  // Filter out superseded and rejected revisions (only active invoicable quotations)
  const validQuotations = useMemo(() => {
    return (linkedQuotations || []).filter((q) => isQuotationInvoicable(q.status));
  }, [linkedQuotations]);

  // Selected Quotation Entity
  const activeQuotation = useMemo(() => {
    if (initialQuotation && selectedQuotationId === initialQuotation.id) {
      return initialQuotation;
    }
    if (!selectedQuotationId) return null;
    return validQuotations.find((q) => q.id === selectedQuotationId) || null;
  }, [selectedQuotationId, initialQuotation, validQuotations]);

  // Financial Subtotals - Sum ALL parts and ALL labor items
  const partsSubtotal = useMemo(() => {
    if (activeQuotation && activeQuotation.items) {
      return activeQuotation.items
        .filter((i) => !isLaborItem(i))
        .reduce((sum, item) => sum + (item.lineTotalAed ?? (item.quantity ?? 1) * (item.unitPriceAed ?? 0)), 0);
    }
    return (serviceRequest.requiredParts || []).reduce(
      (acc, p) => acc + (p.totalPriceAed ?? p.quantity * p.unitPriceAed),
      0
    );
  }, [activeQuotation, serviceRequest.requiredParts]);

  const effectiveLabor = useMemo(() => {
    if (activeQuotation && activeQuotation.items) {
      const laborItems = activeQuotation.items.filter(isLaborItem);
      if (laborItems.length > 0) {
        return laborItems.reduce(
          (sum, item) => sum + (item.lineTotalAed ?? item.chargeAmountAed ?? (item.quantity ?? 1) * (item.unitPriceAed ?? 0)),
          0
        );
      }
      return laborCharge;
    }
    return laborCharge;
  }, [activeQuotation, laborCharge]);

  const grossSubtotal = partsSubtotal + effectiveLabor;
  const taxableAmount = Math.max(0, grossSubtotal - discountAmount);
  const calculatedVat = isVatApplied ? (taxableAmount * vatRate) / 100 : 0;
  const grandTotal = taxableAmount + calculatedVat;

  // Initialize ONCE when modal transitions from closed to open
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      const targetQuotation = initialQuotation || (validQuotations.length > 0 ? validQuotations[0] : null);
      if (targetQuotation) {
        setSelectedQuotationId(targetQuotation.id);
        const laborItems = (targetQuotation.items || []).filter(isLaborItem);
        const totalLabor = laborItems.length > 0
          ? laborItems.reduce((sum, item) => sum + (item.lineTotalAed ?? item.chargeAmountAed ?? (item.quantity ?? 1) * (item.unitPriceAed ?? 0)), 0)
          : 150;
        setLaborCharge(totalLabor);
        setDiscountAmount(targetQuotation.discountAmountAed || 0);
        
        const isVat = targetQuotation.isVatApplied ?? false;
        setIsVatApplied(isVat);
        const rate = targetQuotation.vatRate && targetQuotation.vatRate > 0 ? targetQuotation.vatRate : 5.0;
        setVatRate(rate);

        // Pre-compute grand total from target quotation
        const pSub = (targetQuotation.items || [])
          .filter((i) => !isLaborItem(i))
          .reduce((sum, item) => sum + (item.lineTotalAed ?? (item.quantity ?? 1) * (item.unitPriceAed ?? 0)), 0);
        const gSub = pSub + totalLabor;
        const disc = targetQuotation.discountAmountAed || 0;
        const taxSub = Math.max(0, gSub - disc);
        const vAmt = isVat ? (taxSub * rate) / 100 : 0;
        const gTot = taxSub + vAmt;
        setPaymentAmount(gTot.toFixed(2));
      } else {
        setSelectedQuotationId(null);
        setLaborCharge(150);
        setDiscountAmount(0);
        setIsVatApplied(false);
        setVatRate(5.0);

        const pSub = (serviceRequest.requiredParts || []).reduce(
          (acc, p) => acc + (p.totalPriceAed ?? p.quantity * p.unitPriceAed),
          0
        );
        const gSub = pSub + 150;
        const taxSub = Math.max(0, gSub);
        const gTot = taxSub;
        setPaymentAmount(gTot.toFixed(2));
      }

      setCompletionNotes(
        serviceRequest.recommendedScope ||
          serviceRequest.diagnosticFindings ||
          'Completed standard technical overhaul and system calibration.'
      );
      setCollectPaymentNow(true);
      setPaymentMethod('Cash');
      setPaymentReference('');
      setPaymentTerms('');
      setProvideWarranty(false);
      setWarrantyDuration(0);
      setWarrantyUnit('Days');
      setWarrantyDescription('');
      prevIsOpenRef.current = true;
    } else if (!isOpen) {
      prevIsOpenRef.current = false;
    }
  }, [isOpen, initialQuotation, serviceRequest, validQuotations]);

  // Amount Paid & Real-Time Validation Calculations
  const parsedPaymentAmount = parseFloat(paymentAmount);
  const isPaymentEntered = paymentAmount.trim() !== '';
  const isPaymentNaN = isPaymentEntered && isNaN(parsedPaymentAmount);
  const isPaymentNegative = !isPaymentNaN && isPaymentEntered && parsedPaymentAmount < 0;
  const isPaymentZero = !isPaymentNaN && isPaymentEntered && parsedPaymentAmount === 0;
  const isPaymentOverpaid = !isPaymentNaN && isPaymentEntered && parsedPaymentAmount > grandTotal + 0.001;
  const isPaymentMissing = collectPaymentNow && !isPaymentEntered;

  // Real-time invalid flag (only active when collectPaymentNow is true)
  const isPaymentInvalid = collectPaymentNow && (isPaymentMissing || isPaymentNaN || isPaymentNegative || isPaymentZero || isPaymentOverpaid);

  // Honest numeric payment amount (never silently clamped to grandTotal)
  const numericPaymentAmount = useMemo(() => {
    if (!collectPaymentNow || isPaymentInvalid || isPaymentNaN || parsedPaymentAmount < 0) return 0;
    return parsedPaymentAmount;
  }, [collectPaymentNow, isPaymentInvalid, isPaymentNaN, parsedPaymentAmount]);

  // Balance due calculation (cannot be negative)
  const remainingBalance = useMemo(() => {
    if (!collectPaymentNow) return grandTotal;
    if (isPaymentOverpaid) return 0;
    return Math.max(0, grandTotal - numericPaymentAmount);
  }, [collectPaymentNow, isPaymentOverpaid, grandTotal, numericPaymentAmount]);

  const settlementBadge = useMemo(() => {
    if (!collectPaymentNow) {
      return { label: 'UNPAID / TERMS', class: 'bg-slate-100 text-slate-700 border-slate-300' };
    }
    if (isPaymentOverpaid) {
      return { label: 'INVALID OVERPAYMENT', class: 'bg-rose-100 text-rose-800 border-rose-300 font-bold' };
    }
    if (numericPaymentAmount === 0) {
      return { label: 'UNPAID', class: 'bg-rose-50 text-rose-700 border-rose-200' };
    }
    if (remainingBalance === 0) {
      return { label: 'FULL SETTLEMENT', class: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    }
    return { label: 'PARTIAL PAYMENT', class: 'bg-amber-50 text-amber-800 border-amber-200' };
  }, [collectPaymentNow, isPaymentOverpaid, numericPaymentAmount, remainingBalance]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (collectPaymentNow) {
      if (paymentAmount === '' || isNaN(parsedPaymentAmount) || parsedPaymentAmount <= 0) {
        addToast({
          type: 'error',
          title: 'Invalid Payment Amount',
          description: 'Please enter a valid payment amount greater than 0, or select "Invoice on Terms (Unpaid)".',
        });
        return;
      }
      if (parsedPaymentAmount > grandTotal + 0.001) {
        addToast({
          type: 'error',
          title: 'Payment Exceeds Total',
          description: `Payment amount (${parsedPaymentAmount.toFixed(2)} AED) cannot exceed the invoice grand total (${grandTotal.toFixed(2)} AED).`,
        });
        return;
      }
    }

    try {
      const payload: CompleteAndInvoiceServiceRequestDto = {
        quotationId: selectedQuotationId || undefined,
        laborCharge: effectiveLabor,
        discountAmount: discountAmount || 0,
        isVatApplied,
        vatRate: isVatApplied ? vatRate : 0,
        paymentTerms: !collectPaymentNow && paymentTerms.trim()
          ? paymentTerms.trim()
          : (collectPaymentNow ? 'Immediate Settlement' : 'Net 30 Days'),
        completionNotes: completionNotes.trim() || 'Work completed in accordance with service specification.',
      };

      if (provideWarranty && warrantyDuration > 0) {
        payload.warrantyDuration = warrantyDuration;
        payload.warrantyUnit = warrantyUnit || 'Days';
        payload.warrantyDescription = warrantyDescription.trim();
      }

      if (collectPaymentNow && numericPaymentAmount > 0) {
        payload.immediatePayment = {
          amount: Number(numericPaymentAmount.toFixed(2)),
          paymentMethod: paymentMethod || 'Cash',
          paymentReference: paymentReference.trim() || undefined,
          notes: `Collected field settlement via ${paymentMethod || 'Cash'}.`,
        };
      }

      const result = await completeMutation.mutateAsync({
        id: serviceRequest.id,
        data: payload,
      });

      addToast({
        type: 'success',
        title: 'Job Finalized & Invoiced',
        description: `Invoice #${result.invoice.invoiceNumber} created and work order closed.`,
      });

      onClose();
      onSuccess(result);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to complete job and issue invoice.';
      addToast({
        type: 'error',
        title: 'Completion Failed',
        description: msg,
      });
    }
  };

  return (
    <>
      {/* Desktop Backdrop Only */}
      <div
        className="hidden md:block fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Full-Screen Mobile Takeover / Centered Desktop Modal with Strict Flexbox & Scrolling */}
      <div className="fixed inset-0 z-50 w-full h-full bg-white flex flex-col md:fixed md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[800px] md:h-[88vh] md:max-h-[90vh] md:rounded-xl md:border md:border-slate-200 md:shadow-2xl overflow-hidden font-sans">
        
        {/* 2. LIGHTENED HEADER (Clean Light Theme) */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-white text-slate-900 flex items-center justify-between shrink-0 border-b border-slate-200">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg sm:rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200/80 font-bold">
              <Receipt className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="font-mono font-bold text-[11px] sm:text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                  {serviceRequest.referenceCode}
                </span>
                {activeQuotation && (
                  <span className="font-mono text-[10px] sm:text-[11px] text-[#E09C47] font-bold truncate">
                    via {activeQuotation.quotationNumber}
                  </span>
                )}
              </div>
              <h2 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 mt-0.5 truncate">
                Generate Final Invoice & Complete Job
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 sm:p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0 ml-2"
            title="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 4. DE-BOXED FORM BODY (Scrollable flex body with min-h-0) */}
        <form
          id="complete-invoice-form"
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 sm:space-y-8 space-y-6 text-xs"
        >
          
          {/* SECTION 1: COMMERCIAL REVIEW */}
          <div className="space-y-3.5 pb-6 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-xs flex items-center space-x-1.5">
                <FileText className="h-3.5 w-3.5 text-slate-500" />
                <span>1. Commercial Review</span>
              </span>
              <span className="text-[11px] font-bold text-slate-500 font-mono truncate max-w-[200px] sm:max-w-none text-right">
                {serviceRequest.companyName || serviceRequest.customerName}
              </span>
            </div>

            {/* Quotation Selector (if multiple available) */}
            {validQuotations.length > 1 && !initialQuotation && (
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Source Proposal (Pre-Bill)
                </label>
                <select
                  value={selectedQuotationId || ''}
                  onChange={(e) => setSelectedQuotationId(e.target.value ? Number(e.target.value) : null)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                >
                  <option value="">Direct Service Completion (No Pre-Bill)</option>
                  {validQuotations.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.quotationNumber} — AED {q.totalAmountAed?.toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Parts & Labor Summary Cards */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3 text-xs">
              <div className="bg-slate-50/90 p-3 rounded-lg border border-slate-200/80">
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span className="flex items-center space-x-1">
                    <Package className="h-3 w-3 text-slate-400" />
                    <span>Parts:</span>
                  </span>
                  {(serviceRequest.requiredParts?.length || 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowPartsDetails(!showPartsDetails)}
                      className="text-[10px] text-blue-600 hover:underline flex items-center space-x-0.5 cursor-pointer font-medium"
                    >
                      <span>{serviceRequest.requiredParts?.length} items</span>
                      {showPartsDetails ? <ChevronUp className="h-2.5 w-2.5" /> : <ChevronDown className="h-2.5 w-2.5" />}
                    </button>
                  )}
                </div>
                <div className="font-mono font-bold text-slate-900 mt-1 text-sm sm:text-base">
                  {partsSubtotal.toFixed(2)} <span className="text-[10px] font-normal text-slate-500">AED</span>
                </div>
              </div>

              <div className="bg-slate-50/90 p-3 rounded-lg border border-slate-200/80">
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span className="flex items-center space-x-1">
                    <Wrench className="h-3 w-3 text-slate-400" />
                    <span>Labor Scope:</span>
                  </span>
                </div>
                <div className="font-mono font-bold text-slate-900 mt-1 text-sm sm:text-base">
                  {effectiveLabor.toFixed(2)} <span className="text-[10px] font-normal text-slate-500">AED</span>
                </div>
              </div>
            </div>

            {/* Collapsible Parts List if requested */}
            {showPartsDetails && serviceRequest.requiredParts && serviceRequest.requiredParts.length > 0 && (
              <div className="border border-slate-200 rounded-lg p-2.5 bg-white divide-y divide-slate-100 max-h-36 overflow-y-auto">
                {serviceRequest.requiredParts.map((p) => (
                  <div key={p.id} className="py-1.5 flex items-center justify-between text-[11px]">
                    <span className="text-slate-800 font-medium truncate pr-2">{p.partName} (x{p.quantity})</span>
                    <span className="font-mono font-bold text-slate-900 shrink-0">
                      {(p.totalPriceAed ?? p.quantity * p.unitPriceAed).toFixed(2)} AED
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Direct Labor Adjustment if No Quote Attached */}
            {!activeQuotation && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Labor Charge (AED)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={laborCharge}
                    onChange={(e) => setLaborCharge(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 text-xs focus:ring-2 focus:ring-slate-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Discount (AED)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 text-xs focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>
            )}

            {/* Financial Summary Strip */}
            <div className="flex items-center justify-between bg-slate-50/80 p-3 sm:p-3.5 rounded-lg border border-slate-200/80 font-mono text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Gross Subtotal</span>
                <span className="text-slate-700 font-semibold">{grossSubtotal.toFixed(2)} AED</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">VAT (5%)</span>
                <span className="text-slate-700 font-semibold">+{calculatedVat.toFixed(2)} AED</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-emerald-700 block">Grand Total</span>
                <span className="text-sm sm:text-base font-black text-slate-900">{grandTotal.toFixed(2)} AED</span>
              </div>
            </div>
          </div>

          {/* SECTION 2: PAYMENT & SETTLEMENT */}
          <div className="space-y-3.5 pb-6 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-xs flex items-center space-x-1.5">
                <CreditCard className="h-3.5 w-3.5 text-slate-500" />
                <span>2. Payment & Settlement</span>
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${settlementBadge.class}`}>
                {settlementBadge.label}
              </span>
            </div>

            {/* Settlement Toggle Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  setCollectPaymentNow(true);
                  if (paymentAmount === '' || parseFloat(paymentAmount) <= 0) {
                    setPaymentAmount(grandTotal.toFixed(2));
                  }
                }}
                className={`p-3 rounded-lg border flex items-center space-x-2.5 cursor-pointer text-left transition-all ${
                  collectPaymentNow
                    ? 'bg-emerald-50/50 border-emerald-500 ring-1 ring-emerald-500 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="settlement_mode"
                  checked={collectPaymentNow}
                  onChange={() => {}}
                  className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 pointer-events-none"
                />
                <div>
                  <span className="font-bold text-xs block text-slate-900">Collect Payment Now</span>
                  <span className="text-[10px] text-slate-500 block">Immediate field settlement upon completion</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setCollectPaymentNow(false)}
                className={`p-3 rounded-lg border flex items-center space-x-2.5 cursor-pointer text-left transition-all ${
                  !collectPaymentNow
                    ? 'bg-slate-100 border-slate-700 ring-1 ring-slate-700 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="settlement_mode"
                  checked={!collectPaymentNow}
                  onChange={() => {}}
                  className="h-4 w-4 text-slate-700 focus:ring-slate-700 pointer-events-none"
                />
                <div>
                  <span className="font-bold text-xs block text-slate-900">Invoice on Terms (Unpaid)</span>
                  <span className="text-[10px] text-slate-500 block">Bill on commercial credit terms (pay later)</span>
                </div>
              </button>
            </div>

            {/* If Collect Payment Now */}
            {collectPaymentNow && (
              <div className="space-y-3.5 pt-1 animate-in fade-in duration-150">
                {/* Payment Method Pills */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {['Cash', 'Card', 'Bank Transfer', 'Cheque'].map((m) => {
                      const isSelected = paymentMethod === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setPaymentMethod(m)}
                          className={`py-2 px-2 rounded-lg text-center font-bold text-xs transition-all border cursor-pointer ${
                            isSelected
                              ? 'bg-slate-900 text-white border-slate-900 shadow-xs ring-2 ring-slate-900/10'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                          }`}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Amount Received & Reference Input */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-bold text-slate-600 uppercase">
                        Amount Received (AED) *
                      </label>
                      <button
                        type="button"
                        onClick={() => setPaymentAmount(grandTotal.toFixed(2))}
                        className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
                      >
                        Pay Full ({grandTotal.toFixed(2)})
                      </button>
                    </div>
                    <input
                      id="payment-amount-input"
                      type="number"
                      step="0.01"
                      min="0.01"
                      max={grandTotal}
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      placeholder={grandTotal.toFixed(2)}
                      className={`w-full px-3 py-2 bg-white border rounded-lg font-mono font-bold text-sm focus:ring-2 ${
                        isPaymentInvalid
                          ? 'border-rose-500 text-rose-900 bg-rose-50/30 focus:border-rose-600 focus:ring-rose-500/20'
                          : 'border-slate-300 text-slate-900 focus:ring-emerald-600 focus:border-emerald-600'
                      }`}
                      required={collectPaymentNow}
                    />
                    {isPaymentOverpaid && (
                      <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center space-x-1">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>Amount received cannot exceed the grand total of {grandTotal.toFixed(2)} AED.</span>
                      </p>
                    )}
                    {isPaymentNegative && (
                      <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center space-x-1">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>Payment amount cannot be negative.</span>
                      </p>
                    )}
                    {collectPaymentNow && isPaymentEntered && !isPaymentNaN && !isPaymentNegative && parsedPaymentAmount === 0 && (
                      <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center space-x-1">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>Payment amount must be greater than zero, or select "Invoice on Terms (Unpaid)".</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Receipt / Transaction Ref # (Optional)
                    </label>
                    <input
                      type="text"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder="e.g. POS-9841 / CASH-REC"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-mono focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>

                {/* Live Settlement 3-Box Metrics */}
                <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-center">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Total Due</span>
                    <span className="font-bold text-slate-900 text-xs sm:text-sm">{grandTotal.toFixed(2)} AED</span>
                  </div>
                  <div className={`p-2.5 rounded-lg border ${
                    isPaymentOverpaid
                      ? 'bg-rose-50 border-rose-200'
                      : 'bg-emerald-50/70 border-emerald-200/80'
                  }`}>
                    <span className={`text-[9px] uppercase font-bold block ${
                      isPaymentOverpaid ? 'text-rose-700' : 'text-emerald-700'
                    }`}>Collected</span>
                    <span className={`font-bold text-xs sm:text-sm ${
                      isPaymentOverpaid ? 'text-rose-800' : 'text-emerald-800'
                    }`}>
                      {isPaymentOverpaid ? `${parsedPaymentAmount.toFixed(2)} AED (INVALID)` : `${numericPaymentAmount.toFixed(2)} AED`}
                    </span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Balance Due</span>
                    <span className={`font-bold text-xs sm:text-sm ${
                      isPaymentOverpaid ? 'text-rose-600' : remainingBalance > 0 ? 'text-rose-600' : 'text-slate-700'
                    }`}>
                      {isPaymentOverpaid ? '0.00 AED' : `${remainingBalance.toFixed(2)} AED`}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* If Invoice on Terms (Unpaid) */}
            {!collectPaymentNow && (
              <div className="space-y-3 pt-1 animate-in fade-in duration-150">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">
                      Payment Terms / Credit Schedule (Optional)
                    </label>
                    {paymentTerms && (
                      <button
                        type="button"
                        onClick={() => setPaymentTerms('')}
                        className="text-[10px] text-slate-400 hover:text-slate-600 underline cursor-pointer"
                      >
                        Clear terms
                      </button>
                    )}
                  </div>
                  
                  {/* Preset Click Helpers (Only if user selects) */}
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {['Net 15 Days', 'Net 30 Days', 'Net 60 Days', 'Due upon receipt'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setPaymentTerms(paymentTerms === preset ? '' : preset)}
                        className={`text-[11px] px-2.5 py-1 rounded-md border font-medium cursor-pointer transition-colors ${
                          paymentTerms === preset
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    placeholder="e.g. Net 30 Days / Custom terms (starts blank)"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-mono focus:ring-2 focus:ring-slate-900"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 italic">
                    Starts blank. No payment terms are recorded or printed unless explicitly selected or entered above.
                  </p>
                </div>

                {/* Terms Summary Metrics */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 font-mono text-center flex items-center justify-between">
                  <div className="text-left">
                    <span className="text-[9px] uppercase font-bold text-slate-500 block">Settlement Status</span>
                    <span className="font-bold text-slate-800 text-xs">UNPAID / TERMS (Balance: {grandTotal.toFixed(2)} AED)</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] uppercase font-bold text-slate-500 block">Selected Terms</span>
                    <span className="font-bold text-slate-700 text-xs">{paymentTerms || 'None (Standard)'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 3: WORK SUMMARY & WARRANTY */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-xs flex items-center space-x-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-slate-500" />
                <span>3. Work Summary & Warranty</span>
              </span>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                Work Summary / Technical Remarks *
              </label>
              <textarea
                required
                rows={2}
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                placeholder="Describe work completed, parts replaced, and operating cycle verified..."
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:ring-2 focus:ring-slate-900"
              />
            </div>

            {/* Optional Warranty Toggle */}
            <div className="pt-1">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={provideWarranty}
                  onChange={(e) => setProvideWarranty(e.target.checked)}
                  className="h-4 w-4 text-[#E09C47] rounded border-slate-300 focus:ring-[#E09C47]"
                />
                <span className="font-bold text-xs text-slate-800 flex items-center space-x-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#E09C47]" />
                  <span>Provide Official Commercial Warranty</span>
                </span>
              </label>

              {provideWarranty && (
                <div className="mt-2.5 p-3 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in duration-150">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Duration</label>
                    <div className="flex space-x-2">
                      <input
                        type="number"
                        min="1"
                        value={warrantyDuration}
                        onChange={(e) => setWarrantyDuration(Number(e.target.value))}
                        className="w-20 px-2 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-xs"
                      />
                      <select
                        value={warrantyUnit}
                        onChange={(e) => setWarrantyUnit(e.target.value)}
                        className="flex-1 px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      >
                        <option value="Days">Days</option>
                        <option value="Months">Months</option>
                        <option value="Years">Years</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Coverage Scope</label>
                    <input
                      type="text"
                      value={warrantyDescription}
                      onChange={(e) => setWarrantyDescription(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </form>

        {/* 3. LIGHTENED FOOTER (Responsive Stack on mobile, horizontal on desktop) */}
        <div className="p-4 sm:px-6 bg-white text-slate-900 shrink-0 border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
          
          {/* Totals Summary */}
          <div className="flex items-center justify-between md:justify-start md:space-x-6 text-xs font-mono">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-bold">Invoice Total</span>
              <span className="text-sm sm:text-base font-black text-slate-900">{grandTotal.toFixed(2)} AED</span>
            </div>
            <div className="border-l border-slate-200 pl-4 sm:pl-6 text-right md:text-left">
              <span className="text-[10px] text-slate-400 block uppercase font-bold">Collected Now</span>
              <span className={`text-sm sm:text-base font-black ${isPaymentOverpaid ? 'text-rose-600' : 'text-emerald-600'}`}>
                {isPaymentOverpaid ? `${parsedPaymentAmount.toFixed(2)} AED (EXCEEDS TOTAL)` : `${numericPaymentAmount.toFixed(2)} AED`}
              </span>
            </div>
          </div>

          {/* Action Buttons (Stacked on Mobile, Horizontal on Desktop) */}
          <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={completeMutation.isPending}
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer order-2 sm:order-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="complete-invoice-form"
              disabled={completeMutation.isPending || isPaymentInvalid}
              className="w-full sm:w-auto px-6 py-2.5 rounded-md bg-brand-orange hover:opacity-90 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-opacity border-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs active:scale-98 order-1 sm:order-2"
            >
              {completeMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>ISSUING INVOICE...</span>
                </>
              ) : (
                <>
                  <Receipt className="h-4 w-4 text-white" />
                  <span>GENERATE FINAL INVOICE & COMPLETE JOB</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </>
  );
}
