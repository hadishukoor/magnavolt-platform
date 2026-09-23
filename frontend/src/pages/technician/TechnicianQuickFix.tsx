import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useParts } from '../../features/parts/hooks/useParts';
import { quickFixService } from '../../services/quickFixService';
import { serviceRequestService } from '../../services/serviceRequestService';
import { invoiceService } from '../../services/invoiceService';
import { useToastStore } from '../../store/useToastStore';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { QuickFixRequestDto, QuickFixResultDto } from '../../types/quickfix.types';
import { ServiceRequestDto, CompleteAsQuickFixDto } from '../../types/serviceRequest.types';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import { isQuickFixJob } from '../../utils/quickFixUtils';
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
  CreditCard,
  AlertCircle,
  Cpu,
  Plus,
} from 'lucide-react';

const SCOPE_PRESETS = [
  'Emergency Pump Calibration & Seal Replacement',
  'Rapid Motor Bearing & Thermostat Swap',
  'Emergency High-Pressure Hose & Valve Refurbishment',
  'Commercial Diagnostic & Electrical Sensor Replacement',
];

export function TechnicianQuickFix() {
  const [searchParams] = useSearchParams();
  const sourceServiceRequestIdParam = searchParams.get('sourceServiceRequestId');
  const sourceServiceRequestId = sourceServiceRequestIdParam ? Number(sourceServiceRequestIdParam) : null;

  const { data: catalogParts } = useParts();
  const { addToast } = useToastStore();
  const queryClient = useQueryClient();

  // Source Job Conversion State
  const [sourceJob, setSourceJob] = useState<ServiceRequestDto | null>(null);
  const [isLoadingSourceJob, setIsLoadingSourceJob] = useState<boolean>(false);
  const isSourceJobQuickFix = Boolean(sourceJob && isQuickFixJob(sourceJob));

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
  const [equipmentSummary, setEquipmentSummary] = useState('');
  const [scopeOfWork, setScopeOfWork] = useState('');
  const [laborCharge, setLaborCharge] = useState<number>(250);
  const [selectedParts, setSelectedParts] = useState<
    Array<{ partId?: number; itemDescription: string; quantity: number; unitPrice: number }>
  >([]);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [isVatApplied, setIsVatApplied] = useState<boolean>(false);

  // Progressive Payment States (matching Normal Job Completion Modal)
  const [collectPaymentNow, setCollectPaymentNow] = useState<boolean>(true);
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
  const [paymentAmount, setPaymentAmount] = useState<string>('250.00');
  const [paymentReference, setPaymentReference] = useState<string>('');

  // UI state
  const [partSearch, setPartSearch] = useState('');
  const [partDropdownOpen, setPartDropdownOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultData, setResultData] = useState<QuickFixResultDto | null>(null);

  // Load Source Job when converting an existing Service Request
  useEffect(() => {
    if (sourceServiceRequestId && !isNaN(sourceServiceRequestId) && sourceServiceRequestId > 0) {
      setIsLoadingSourceJob(true);
      serviceRequestService
        .getById(sourceServiceRequestId)
        .then((job) => {
          setSourceJob(job);

          // Populate Customer
          if (job.customerId) {
            setSelectedCustomer({
              id: job.customerId,
              firstName: job.contactPerson?.split(' ')[0] || '',
              lastName: job.contactPerson?.split(' ').slice(1).join(' ') || '',
              fullName: job.contactPerson || '',
              companyName: job.businessName || '',
              phone: job.customerPhone || '',
              email: job.customerEmail || '',
              primaryAddress: job.serviceAddress,
              primaryArea: job.locationArea,
            } as any);
          }

          setCompanyName(job.businessName || '');
          setCustomerName(job.contactPerson || '');
          setCustomerPhone(job.customerPhone || '+971 ');
          setCustomerEmail(job.customerEmail || '');
          setServiceAddress(job.serviceAddress || '');
          setLocationArea(job.locationArea || 'Dubai');
          setLocationName(job.locationName || '');
          setMapUrl(job.mapUrl || '');

          if (job.equipmentSummary) {
            setEquipmentSummary(job.equipmentSummary);
          } else if (job.equipmentType || job.equipmentModel) {
            setEquipmentSummary(`${job.equipmentType || ''} ${job.equipmentModel || ''}`.trim());
          }

          const initialScope =
            job.recommendedScope || job.diagnosticFindings || job.problemDescription || '';
          setScopeOfWork(initialScope);

          if (job.estimatedLaborHours && Number(job.estimatedLaborHours) > 0) {
            setLaborCharge(Number(job.estimatedLaborHours) * 150);
          }

          // Pre-populate any existing required parts
          if (job.requiredParts && job.requiredParts.length > 0) {
            setSelectedParts(
              job.requiredParts.map((p) => ({
                partId: p.partId ?? undefined,
                itemDescription: p.partName
                  ? `${p.partName} (${p.partNumber || ''})`.trim()
                  : p.description || 'Spare Part',
                quantity: p.quantity,
                unitPrice: p.unitPriceAed || 0,
              }))
            );
          }
        })
        .catch((err) => {
          const msg =
            err.response?.data?.message || err.response?.data?.error || 'Could not load original service request.';
          addToast({
            type: 'error',
            title: 'Failed to Load Source Job',
            description: msg,
          });
        })
        .finally(() => {
          setIsLoadingSourceJob(false);
        });
    }
  }, [sourceServiceRequestId, addToast]);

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

  // Update default payment amount whenever grand total changes and user has not typed a custom partial amount
  useEffect(() => {
    if (collectPaymentNow) {
      setPaymentAmount((prev) => {
        const num = parseFloat(prev);
        if (isNaN(num) || num <= 0 || prev === '250.00' || prev === '250') {
          return grandTotal.toFixed(2);
        }
        return prev;
      });
    }
  }, [grandTotal, collectPaymentNow]);

  // Payment Validation & Live Metrics
  const parsedPaymentAmount = parseFloat(paymentAmount);
  const isPaymentEntered = paymentAmount.trim() !== '';
  const isPaymentNaN = isPaymentEntered && isNaN(parsedPaymentAmount);
  const isPaymentNegative = !isPaymentNaN && isPaymentEntered && parsedPaymentAmount < 0;
  const isPaymentZero = !isPaymentNaN && isPaymentEntered && parsedPaymentAmount === 0;
  const isPaymentOverpaid = !isPaymentNaN && isPaymentEntered && parsedPaymentAmount > grandTotal + 0.001;
  const isPaymentMissing = collectPaymentNow && !isPaymentEntered;

  // Real-time invalid flag (only active when collectPaymentNow is true)
  const isPaymentInvalid =
    collectPaymentNow &&
    (isPaymentMissing || isPaymentNaN || isPaymentNegative || isPaymentZero || isPaymentOverpaid);

  // Honest numeric payment amount (never silently clamped to grandTotal)
  const numericPaymentAmount = useMemo(() => {
    if (!collectPaymentNow || isPaymentInvalid || isPaymentNaN || parsedPaymentAmount < 0) return 0;
    return parsedPaymentAmount;
  }, [collectPaymentNow, isPaymentInvalid, isPaymentNaN, parsedPaymentAmount]);

  // Balance due calculation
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

  const handleAddCustomPart = () => {
    setSelectedParts([
      ...selectedParts,
      {
        partId: undefined,
        itemDescription: 'Custom Spare Part / Hardware',
        quantity: 1,
        unitPrice: 0,
      },
    ]);
  };

  const handleUnitPriceChange = (index: number, price: number) => {
    const safePrice = Math.max(0, isNaN(price) ? 0 : price);
    setSelectedParts(
      selectedParts.map((p, idx) => (idx === index ? { ...p, unitPrice: safePrice } : p))
    );
  };

  const handleDescriptionChange = (index: number, description: string) => {
    setSelectedParts(
      selectedParts.map((p, idx) => (idx === index ? { ...p, itemDescription: description } : p))
    );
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
      addToast({
        type: 'error',
        title: 'Missing Customer Name',
        description: 'Please enter customer / contact person name.',
      });
      return;
    }
    if (!scopeOfWork.trim()) {
      addToast({
        type: 'error',
        title: 'Missing Scope',
        description: 'Please specify the scope of work.',
      });
      return;
    }

    if (isPaymentInvalid) {
      if (isPaymentOverpaid) {
        addToast({
          type: 'error',
          title: 'Payment Exceeds Total',
          description: `Amount received cannot exceed the grand total of ${grandTotal.toFixed(2)} AED.`,
        });
      } else if (isPaymentNegative) {
        addToast({
          type: 'error',
          title: 'Invalid Payment',
          description: 'Payment amount cannot be negative.',
        });
      } else if (isPaymentZero) {
        addToast({
          type: 'error',
          title: 'Invalid Payment',
          description: 'Payment amount must be greater than zero, or select "Invoice on Terms (Unpaid)".',
        });
      } else {
        addToast({
          type: 'error',
          title: 'Invalid Payment',
          description: 'Please enter a valid payment amount.',
        });
      }
      return;
    }

    const immediatePaymentPayload =
      collectPaymentNow && numericPaymentAmount > 0
        ? {
            amount: numericPaymentAmount,
            paymentMethod,
            paymentReference: paymentReference.trim() || undefined,
            notes: sourceJob
              ? `Quick Fix conversion payment on ${sourceJob.referenceCode}.`
              : 'Quick Fix field payment collection.',
          }
        : undefined;

    const paymentTermsString = collectPaymentNow
      ? remainingBalance === 0
        ? `Immediate ${paymentMethod}`
        : `Partial ${paymentMethod} / 30 Days Net`
      : '30 Days Net';

    try {
      setIsSubmitting(true);

      if (sourceJob) {
        // IN-PLACE CONVERSION OF EXISTING SERVICE REQUEST
        const payload: CompleteAsQuickFixDto = {
          scopeOfWork,
          laborCharge: Number(laborCharge || 0),
          parts:
            selectedParts.length > 0
              ? selectedParts.map((p) => ({
                  partId: p.partId,
                  itemDescription: p.itemDescription,
                  quantity: p.quantity,
                  unitPrice: p.unitPrice,
                }))
              : undefined,
          discountAmount: Number(discountAmount || 0),
          isVatApplied,
          vatRate: isVatApplied ? 5.0 : undefined,
          paymentTerms: paymentTermsString,
          immediatePayment: immediatePaymentPayload,
          notes: 'Converted to Quick Fix on-site execution.',
        };

        const result = await serviceRequestService.completeAsQuickFix(sourceJob.id, payload);
        queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
        queryClient.invalidateQueries({ queryKey: ['serviceRequests', result.serviceRequest.id] });
        queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', result.serviceRequest.id] });
        queryClient.invalidateQueries({ queryKey: ['invoices'] });
        queryClient.invalidateQueries({ queryKey: ['quotations'] });
        queryClient.invalidateQueries({ queryKey: ['parts'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        setResultData(result);
        addToast({
          type: 'success',
          title: isSourceJobQuickFix ? 'Quick Fix Completed & Invoiced!' : 'Job Converted & Invoiced as Quick Fix!',
          description: `Service Ticket ${result.serviceRequest.referenceCode} and Invoice ${result.invoice.invoiceNumber} completed in-place.`,
        });
      } else {
        // STANDALONE QUICK FIX CREATION
        const payload: QuickFixRequestDto = {
          scopeOfWork,
          customerId: selectedCustomer?.id,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim() || undefined,
          companyName: companyName.trim() || undefined,
          serviceAddress: serviceAddress.trim() || undefined,
          locationArea: locationArea.trim() || undefined,
          locationName: locationName.trim() || undefined,
          mapUrl: mapUrl.trim() || undefined,
          laborCharge: Number(laborCharge || 0),
          parts:
            selectedParts.length > 0
              ? selectedParts.map((p) => ({
                  partId: p.partId,
                  itemDescription: p.itemDescription,
                  quantity: p.quantity,
                  unitPrice: p.unitPrice,
                }))
              : undefined,
          discountAmount: Number(discountAmount || 0),
          isVatApplied,
          vatRate: isVatApplied ? 5.0 : undefined,
          paymentTerms: paymentTermsString,
          immediatePayment: immediatePaymentPayload,
          notes: 'Quick Fix on-site execution.',
        };

        const result = await quickFixService.create(payload);
        queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
        queryClient.invalidateQueries({ queryKey: ['serviceRequests', result.serviceRequest.id] });
        queryClient.invalidateQueries({ queryKey: ['serviceRequestActivities', result.serviceRequest.id] });
        queryClient.invalidateQueries({ queryKey: ['invoices'] });
        queryClient.invalidateQueries({ queryKey: ['quotations'] });
        queryClient.invalidateQueries({ queryKey: ['parts'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        setResultData(result);
        addToast({
          type: 'success',
          title: 'Quick Fix Completed & Invoiced!',
          description: `Service Ticket ${result.serviceRequest.referenceCode} and Invoice ${result.invoice.invoiceNumber} created.`,
        });
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message || err.response?.data?.error || 'Failed to complete Quick Fix.';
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
      addToast({
        type: 'error',
        title: 'PDF Download Failed',
        description: 'Could not generate invoice PDF.',
      });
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
    const clientName =
      customerName.trim() || data.serviceRequest?.customerName || 'Valued Customer';
    const amount = (data.invoice.totalAmountAed || 0).toFixed(2);
    const msg = `Hello ${clientName},\n\nYour MAGNAVOLT Quick Fix service invoice ${data.invoice.invoiceNumber} has been generated for AED ${amount}.\n\nPlease find the invoice PDF attached.\n\nThank you,\nMAGNAVOLT Technical Services L.L.C - S.P.C`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans pb-12">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs
        items={
          sourceJob
            ? [
                { label: 'Technician Workspace', path: '/tech/jobs' },
                { label: sourceJob.referenceCode, path: `/tech/jobs/${sourceJob.id}` },
                { label: isSourceJobQuickFix ? 'Quick Fix Settlement' : 'Quick Fix Conversion', icon: Zap },
              ]
            : [
                { label: 'Technician Workspace', path: '/tech/jobs' },
                { label: 'Assigned Jobs Feed', path: '/tech/jobs' },
                { label: 'Quick Fix Emergency Work', icon: Zap },
              ]
        }
      />

      {/* Conversion / Settlement Banner (when source job is present) */}
      {sourceJob && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs animate-in fade-in duration-150">
          <div className="flex items-start sm:items-center space-x-3">
            <div className="p-2 bg-brand-orange text-white rounded-lg font-bold text-xs shrink-0 flex items-center space-x-1.5 shadow-xs">
              <Zap className="h-4 w-4 fill-current" />
              <span>{isSourceJobQuickFix ? 'QUICK FIX SETTLEMENT' : 'QUICK FIX CONVERSION'}</span>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <span>{isSourceJobQuickFix ? 'Settling Service Ticket:' : 'Converting Service Ticket:'}</span>
                <span className="font-mono text-brand-orange underline font-black">{sourceJob.referenceCode}</span>
              </div>
              <div className="text-[11px] text-slate-600">
                {isSourceJobQuickFix
                  ? `Customer and equipment details pre-filled from ${sourceJob.referenceCode}. Submitting will finalize spare parts, collect payment, and generate the final tax invoice.`
                  : `Customer and machinery details pre-filled from ${sourceJob.referenceCode}. Submitting will complete and invoice this exact ticket in-place.`}
              </div>
            </div>
          </div>
          <Link
            to={`/tech/jobs/${sourceJob.id}`}
            className="text-xs font-bold text-amber-800 hover:text-amber-950 hover:underline shrink-0 self-end sm:self-center"
          >
            Cancel & Return to Job
          </Link>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-3.5">
          <Link
            to={sourceJob ? `/tech/jobs/${sourceJob.id}` : '/tech/jobs'}
            className="h-10 w-10 rounded-xl bg-slate-100/90 hover:bg-slate-200/80 border border-slate-200/80 text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center flex-shrink-0 group shadow-2xs"
            title={sourceJob ? 'Back to Source Job' : 'Back to Assigned Jobs'}
          >
            <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-0.5 text-slate-700" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {isSourceJobQuickFix
                  ? 'Execute Quick Fix Settlement'
                  : sourceJob
                  ? 'Convert Job to Quick Fix'
                  : 'Quick Fix Rapid Invoicing'}
              </h1>
              <QuickFixBadge size="md" />
            </div>
            <p className="text-xs text-slate-500">
              {isSourceJobQuickFix
                ? `Finalize on-site settlement, spare parts, and tax invoice for ${sourceJob?.referenceCode || 'ticket'}.`
                : sourceJob
                ? `Rapidly convert ${sourceJob.referenceCode} to a finalized on-site Quick Fix service record and tax invoice.`
                : 'Instantaneous on-site service record generation, diagnostic ticketing, and finalized commercial tax invoice settlement.'}
            </p>
          </div>
        </div>
      </div>

      {isLoadingSourceJob && (
        <div className="p-8 text-center bg-white rounded-xl border border-slate-200 shadow-xs flex items-center justify-center space-x-2 text-slate-500 text-xs font-medium">
          <Loader2 className="h-4 w-4 animate-spin text-brand-orange" />
          <span>Loading source job details...</span>
        </div>
      )}

      {/* Main Execution Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Customer & Corporate Account Details */}
        <div className="bg-white sm:border sm:border-slate-200/80 sm:rounded-xl sm:shadow-xs p-4 sm:p-6 rounded-none border-x-0 border-t-0 border-b border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <User className="h-4 w-4 text-[#E09C47]" />
              <span>1. Customer & Account Details</span>
            </h2>
            {selectedCustomer && !sourceJob && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCustomer(null);
                  setServiceAddress('');
                  setLocationArea('Dubai');
                  setLocationName('');
                  setMapUrl('');
                }}
                className="text-[11px] text-amber-700 hover:text-amber-800 font-semibold underline cursor-pointer"
              >
                Clear Client
              </button>
            )}
          </div>

          {/* Unified Client Selection (only in standalone mode or summary in conversion mode) */}
          {selectedCustomer ? (
            <ClientSummaryCard
              customer={selectedCustomer}
              onChangeClient={() => {
                if (sourceJob) return;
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
                Search Central Client Directory{' '}
                <span className="text-slate-400 font-normal">(Company, Contact, Phone, TRN)</span>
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
                  placeholder="e.g. Tariq Al-Mansoor"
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
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+971 50 123 4567"
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-md text-sm text-slate-900 font-mono placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors shadow-2xs"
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

          {/* Machinery Snapshot if Available */}
          {equipmentSummary && (
            <div className="pt-2 border-t border-slate-100 flex items-center space-x-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
              <Cpu className="h-4 w-4 text-brand-orange shrink-0" />
              <span>
                <strong>Equipment / Machine:</strong> {equipmentSummary}
              </span>
            </div>
          )}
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

        {/* Section 3: Spare Parts & Replacement Hardware */}
        <div className="bg-white sm:border sm:border-slate-200/80 sm:rounded-xl sm:shadow-xs p-4 sm:p-6 rounded-none border-x-0 border-t-0 border-b border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-4">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <Package className="h-4 w-4 text-[#E09C47]" />
              <span>3. Spare Parts & Replacement Hardware</span>
            </h2>
            <span className="text-xs text-slate-700 font-bold font-mono">
              Parts Total: {partsSubtotal.toFixed(2)} AED
            </span>
          </div>

          {/* Parts Search & Live Picker Dropdown + Add Custom Part */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1">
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

              {partDropdownOpen && (
                <div className="absolute z-20 top-full mt-1.5 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto divide-y divide-slate-100">
                  {filteredCatalog.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400 font-medium">
                      No matching spare parts found in warehouse inventory.
                    </div>
                  ) : (
                    filteredCatalog.map((part) => (
                      <div
                        key={part.id}
                        onClick={() => handleAddPart(part)}
                        className="p-3 hover:bg-amber-50/60 cursor-pointer flex items-center justify-between text-xs transition-colors"
                      >
                        <div>
                          <span className="font-bold text-slate-900 block">{part.partName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {part.partNumber} • Stock: {part.stockQuantity}
                          </span>
                        </div>
                        <span className="font-bold text-slate-900 font-mono">
                          {(part.defaultSellingPriceAed || 0).toFixed(2)} AED
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddCustomPart}
              className="px-3.5 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer shrink-0 shadow-2xs"
            >
              <Plus className="h-4 w-4 text-amber-600" />
              <span>Add Custom Part</span>
            </button>
          </div>

          {/* Selected Parts List */}
          {selectedParts.length > 0 && (
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
              {selectedParts.map((item, idx) => {
                const isCustom = !item.partId;
                return (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      {isCustom ? (
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-[10px] font-black uppercase tracking-wider bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded border border-purple-200 font-mono">
                              Custom Part
                            </span>
                            <span className="text-[10px] text-slate-400">Non-catalog item</span>
                          </div>
                          <input
                            type="text"
                            value={item.itemDescription}
                            onChange={(e) => handleDescriptionChange(idx, e.target.value)}
                            placeholder="Enter custom part description or item name..."
                            className="w-full px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-slate-900 focus:outline-none"
                          />
                        </div>
                      ) : (
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-[10px] font-black uppercase tracking-wider bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded font-mono">
                              Catalog
                            </span>
                            <span className="font-bold text-slate-900 block truncate">
                              {item.itemDescription}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 self-end sm:self-center">
                      {/* Editable Unit Price */}
                      <div className="flex items-center space-x-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                          Price:
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.unitPrice}
                            onChange={(e) => handleUnitPriceChange(idx, parseFloat(e.target.value))}
                            className="w-20 pl-2 pr-1 py-1 text-xs font-mono font-bold text-slate-900 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-slate-900 focus:outline-none text-right"
                          />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 font-mono">AED</span>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(idx, item.quantity - 1)}
                          className="h-7 w-7 rounded-md bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs shadow-2xs cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-7 text-center font-mono font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(idx, item.quantity + 1)}
                          className="h-7 w-7 rounded-md bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs shadow-2xs cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      {/* Line Total */}
                      <div className="w-20 text-right font-black text-slate-900 font-mono">
                        {(item.quantity * item.unitPrice).toFixed(2)} AED
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemovePart(idx)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Remove part line"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Section 4: Commercial Breakdown & Payment Terms */}
        <div className="bg-white sm:border sm:border-slate-200/80 sm:rounded-xl sm:shadow-xs p-4 sm:p-6 rounded-none border-x-0 border-t-0 border-b border-slate-200/80 space-y-6">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2.5 flex items-center space-x-2">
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
                <div className="bg-slate-950/90 p-3.5 rounded-lg flex items-center justify-between border border-slate-800 shadow-inner">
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

          {/* REDESIGNED PAYMENT & SETTLEMENT SECTION (Matching Normal Job Completion Modal) */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-xs flex items-center space-x-1.5">
                <CreditCard className="h-3.5 w-3.5 text-slate-500" />
                <span>Payment & Settlement</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${settlementBadge.class}`}
              >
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
                    {collectPaymentNow &&
                      isPaymentEntered &&
                      !isPaymentNaN &&
                      !isPaymentNegative &&
                      parsedPaymentAmount === 0 && (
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
                  <div
                    className={`p-2.5 rounded-lg border ${
                      isPaymentOverpaid ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50/70 border-emerald-200/80'
                    }`}
                  >
                    <span
                      className={`text-[9px] uppercase font-bold block ${
                        isPaymentOverpaid ? 'text-rose-700' : 'text-emerald-700'
                      }`}
                    >
                      Collected
                    </span>
                    <span
                      className={`font-bold text-xs sm:text-sm ${
                        isPaymentOverpaid ? 'text-rose-800' : 'text-emerald-800'
                      }`}
                    >
                      {numericPaymentAmount.toFixed(2)} AED
                    </span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Balance Due</span>
                    <span className="font-bold text-slate-900 text-xs sm:text-sm">{remainingBalance.toFixed(2)} AED</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Primary Action Button (Modern Enterprise Style) */}
        <div className="pt-2 pb-6">
          <button
            type="submit"
            disabled={isSubmitting || (collectPaymentNow && isPaymentInvalid)}
            className="w-full flex items-center justify-start text-left px-6 py-4 rounded-xl bg-[#E09C47] hover:bg-[#CD832A] text-white shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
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
                {isSourceJobQuickFix
                  ? 'Quick Fix Completed & Invoiced Successfully'
                  : sourceJob
                  ? 'Job Converted & Invoiced Successfully'
                  : 'Quick Fix Completed Successfully'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {sourceJob
                  ? isSourceJobQuickFix
                    ? `Service Request ${resultData.serviceRequest.referenceCode} has been finalized and tax invoice generated.`
                    : `Service Request ${resultData.serviceRequest.referenceCode} has been converted to Quick Fix and finalized.`
                  : 'Direct service ticket and commercial tax invoice generated with zero delay.'}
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
                <span
                  className={`px-2 py-0.5 rounded font-black text-[10px] uppercase tracking-wider ${
                    resultData.invoice.status === 3 ||
                    String(resultData.invoice.status).toLowerCase() === 'paid'
                      ? 'bg-emerald-100 text-emerald-800'
                      : resultData.invoice.status === 2 ||
                        String(resultData.invoice.status).toLowerCase() === 'partiallypaid'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {resultData.invoice.status === 3 ||
                  String(resultData.invoice.status).toLowerCase() === 'paid'
                    ? 'PAID'
                    : resultData.invoice.status === 2 ||
                      String(resultData.invoice.status).toLowerCase() === 'partiallypaid'
                    ? 'PARTIALLY PAID'
                    : 'UNPAID'}
                </span>
              </div>
              <div className="flex justify-between items-center text-[11px] text-slate-500">
                <span>
                  Amount Paid:{' '}
                  <strong className="text-slate-800 font-mono">
                    {(resultData.invoice.amountPaidAed || 0).toFixed(2)} AED
                  </strong>
                </span>
                <span>
                  Balance Due:{' '}
                  <strong className="text-slate-800 font-mono">
                    {(resultData.invoice.balanceDueAed || 0).toFixed(2)} AED
                  </strong>
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  handleDownloadPdf(resultData.invoice.id, resultData.invoice.invoiceNumber)
                }
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors cursor-pointer shadow-xs"
              >
                <Download className="h-4 w-4" />
                <span>Download Official Invoice PDF</span>
              </button>

              <button
                type="button"
                onClick={() => handleWhatsAppCustomer(resultData)}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors cursor-pointer shadow-xs"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp Customer</span>
              </button>

              <Link
                to={`/tech/jobs/${resultData.serviceRequest.id || sourceJob?.id}`}
                className="w-full py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center"
              >
                Close & View Job
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
