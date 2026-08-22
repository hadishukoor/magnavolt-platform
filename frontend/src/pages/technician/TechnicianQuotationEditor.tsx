import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useQuotationDetail, useCreateQuotation, useReviseQuotation } from '../../features/quotations/hooks/useQuotations';
import { useServiceRequests, useServiceRequestDetail, useCompleteAndInvoiceServiceRequest } from '../../features/servicerequests/hooks/useServiceRequests';
import { useInvoices } from '../../features/invoices/hooks/useInvoices';
import { useParts } from '../../features/parts/hooks/useParts';
import { quotationService } from '../../services/quotationService';
import { invoiceService } from '../../services/invoiceService';
import { useToastStore } from '../../store/useToastStore';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { CommercialTraceabilityChain } from '../../components/common/CommercialTraceabilityChain';
import { ServiceRequestCompletionResultDto } from '../../types/serviceRequest.types';
import {
  ChevronLeft,
  FileText,
  Plus,
  Trash2,
  Download,
  Package,
  Wrench,
  Edit2,
  X,
  Receipt,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Info,
  CreditCard,
} from 'lucide-react';

interface PartLineItem {
  id: string;
  partId?: number | null;
  itemDescription: string;
  partNumber?: string;
  isCustom?: boolean;
  quantity: number;
  unitPrice: number;
}

interface LaborLineItem {
  id: string;
  itemDescription: string;
  chargeAmount: number;
}

export function TechnicianQuotationEditor() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const isNew = !id || id === 'new';
  const quotationId = Number(id);

  const { data: existingQuotation, isLoading: isLoadingQuotation } = useQuotationDetail(
    isNew ? 0 : quotationId
  );
  const { data: serviceRequests } = useServiceRequests();
  const { data: allInvoices } = useInvoices();
  const { data: catalogParts } = useParts();
  const createMutation = useCreateQuotation();
  const reviseMutation = useReviseQuotation();
  const completeAndInvoiceMutation = useCompleteAndInvoiceServiceRequest();

  // Form State
  const [selectedServiceRequestId, setSelectedServiceRequestId] = useState<number>(0);
  const { data: srDetail } = useServiceRequestDetail(selectedServiceRequestId || 0);
  const [lastPopulatedSrId, setLastPopulatedSrId] = useState<number | null>(null);

  const [isVatApplied, setIsVatApplied] = useState<boolean>(true);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');

  // Structured Line items: Separate Spare Parts and Labor Charges
  const [parts, setParts] = useState<PartLineItem[]>([]);
  const [laborCharges, setLaborCharges] = useState<LaborLineItem[]>([]);

  // Parts dropdown quick search state
  const [partSearch, setPartSearch] = useState('');
  const [partDropdownOpen, setPartDropdownOpen] = useState(false);

  // Labor Modal State
  const [isLaborModalOpen, setIsLaborModalOpen] = useState(false);
  const [editingLaborIndex, setEditingLaborIndex] = useState<number | null>(null);
  const [laborDescriptionInput, setLaborDescriptionInput] = useState('');
  const [laborChargeInput, setLaborChargeInput] = useState<string>('');

  // --------------------------------------------------------------------------------
  // CROSS-MODULE FINAL INVOICING MODAL STATE
  // --------------------------------------------------------------------------------
  const [completeInvoiceOpen, setCompleteInvoiceOpen] = useState(false);
  const [completionResultModal, setCompletionResultModal] = useState<ServiceRequestCompletionResultDto | null>(null);

  const [invoiceLaborCharge, setInvoiceLaborCharge] = useState<number>(0);
  const [invoiceDiscount, setInvoiceDiscount] = useState<number>(0);
  const [invoiceVatApplied, setInvoiceVatApplied] = useState<boolean>(true);
  const [invoicePaymentTerms, setInvoicePaymentTerms] = useState<string>('Immediate Cash');
  const [isPaidImmediate, setIsPaidImmediate] = useState<boolean>(true);
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
  const [paymentAmount, setPaymentAmount] = useState<number | string>('');
  const [paymentReference, setPaymentReference] = useState<string>('');
  const [completionNotes, setCompletionNotes] = useState<string>('');
  const [warrantyDuration, setWarrantyDuration] = useState<number>(90);
  const [warrantyUnit, setWarrantyUnit] = useState<string>('Days');
  const [warrantyScope, setWarrantyScope] = useState<string>('Commercial warranty on OEM spare parts & workmanship');

  // Find linked invoice if already finalized
  const linkedInvoice = useMemo(() => {
    if (!existingQuotation || !allInvoices) return null;
    return allInvoices.find(
      (inv) =>
        inv.quotationId === existingQuotation.id ||
        (existingQuotation.serviceRequestId && inv.serviceRequestId === existingQuotation.serviceRequestId)
    );
  }, [existingQuotation, allInvoices]);

  const isAlreadyInvoiced =
    existingQuotation?.status === 6 ||
    String(existingQuotation?.status).toLowerCase() === 'invoiced' ||
    Boolean(linkedInvoice);

  // Initialize service request from URL if new
  useEffect(() => {
    const prefillSr = searchParams.get('serviceRequestId');
    if (prefillSr && isNew) {
      setSelectedServiceRequestId(Number(prefillSr));
    }
  }, [searchParams, isNew]);

  // Pre-populate spare parts automatically from SR when creating a new quotation
  useEffect(() => {
    if (isNew && srDetail && srDetail.id === selectedServiceRequestId && lastPopulatedSrId !== selectedServiceRequestId) {
      setLastPopulatedSrId(selectedServiceRequestId);

      const newParts: PartLineItem[] = [];

      if (srDetail.requiredParts && srDetail.requiredParts.length > 0) {
        srDetail.requiredParts.forEach((p, idx) => {
          newParts.push({
            id: `sr-part-${p.id || idx}`,
            partId: p.partId || null,
            partNumber: p.partNumber || (p.isExternalPart ? 'CUSTOM' : undefined),
            itemDescription: p.partNumber && p.partNumber !== 'CUSTOM' ? `${p.partName} (${p.partNumber})` : p.partName,
            isCustom: p.isExternalPart || !p.partId,
            quantity: p.quantity,
            unitPrice: Number(p.unitPriceAed ?? (p as any).unitPrice ?? (p as any).defaultSellingPriceAed ?? 0),
          });
        });
      }

      setParts(newParts);
    }
  }, [isNew, srDetail, selectedServiceRequestId, lastPopulatedSrId]);

  // Load existing quotation data
  useEffect(() => {
    if (existingQuotation && !isNew) {
      setSelectedServiceRequestId(existingQuotation.serviceRequestId);
      setIsVatApplied(existingQuotation.isVatApplied ?? true);
      setDiscountAmount(existingQuotation.discountAmountAed || 0);
      setNotes(existingQuotation.notes || '');

      const loadedParts: PartLineItem[] = [];
      const loadedLabor: LaborLineItem[] = [];

      existingQuotation.items?.forEach((it, idx) => {
        const isLabor = it.itemType === 'Labor' || (!it.partId && it.quantity === null) || (!it.partId && (
          it.itemDescription.toLowerCase().includes('labor') ||
          it.itemDescription.toLowerCase().includes('service') ||
          it.itemDescription.toLowerCase().includes('overhaul') ||
          it.itemDescription.toLowerCase().includes('diagnostic') ||
          it.itemDescription.toLowerCase().includes('calibration') ||
          it.itemDescription.toLowerCase().includes('repair') ||
          it.itemDescription.toLowerCase().includes('inspection')
        ));

        if (isLabor) {
          loadedLabor.push({
            id: `labor-${it.id || idx}`,
            itemDescription: it.itemDescription,
            chargeAmount: Number(it.chargeAmountAed ?? it.lineTotalAed ?? it.unitPriceAed ?? 0),
          });
        } else {
          loadedParts.push({
            id: `part-${it.id || idx}`,
            partId: it.partId || null,
            itemDescription: it.itemDescription,
            quantity: it.quantity ?? 1,
            unitPrice: it.unitPriceAed ?? it.lineTotalAed ?? 0,
            isCustom: !it.partId,
          });
        }
      });

      setParts(loadedParts);
      setLaborCharges(loadedLabor);
    }
  }, [existingQuotation, isNew]);

  // Financial Calculations for Quotation
  const sparePartsSubtotal = useMemo(() => {
    return parts.reduce((sum, item) => sum + (item.quantity || 0) * (item.unitPrice || 0), 0);
  }, [parts]);

  const laborChargesSubtotal = useMemo(() => {
    return laborCharges.reduce((sum, item) => sum + (item.chargeAmount || 0), 0);
  }, [laborCharges]);

  const grossSubtotal = sparePartsSubtotal + laborChargesSubtotal;
  const taxableSubtotal = Math.max(0, grossSubtotal - (discountAmount || 0));
  const vatAmount = isVatApplied ? Math.round(taxableSubtotal * 0.05 * 100) / 100 : 0;
  const grandTotal = taxableSubtotal + vatAmount;

  // Filter Catalog Parts for quick addition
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

  const handleAddCatalogPart = (part: any) => {
    setParts([
      ...parts,
      {
        id: `part-${Date.now()}`,
        partId: part.id,
        partNumber: part.partNumber,
        itemDescription: `${part.partName} (${part.partNumber})`,
        quantity: 1,
        unitPrice: part.defaultSellingPriceAed || 0,
        isCustom: false,
      },
    ]);
    setPartSearch('');
    setPartDropdownOpen(false);
  };

  const handleAddCustomPart = () => {
    setParts([
      ...parts,
      {
        id: `custom-${Date.now()}`,
        itemDescription: '',
        quantity: 1,
        unitPrice: 0,
        isCustom: true,
      },
    ]);
  };

  const handlePartChange = (index: number, field: keyof PartLineItem, value: any) => {
    const updated = [...parts];
    updated[index] = { ...updated[index], [field]: value };
    setParts(updated);
  };

  const handleRemovePart = (index: number) => {
    setParts(parts.filter((_, idx) => idx !== index));
  };

  // Labor Handlers
  const handleOpenAddLaborModal = () => {
    setEditingLaborIndex(null);
    setLaborDescriptionInput('');
    setLaborChargeInput('');
    setIsLaborModalOpen(true);
  };

  const handleOpenEditLaborModal = (index: number) => {
    setEditingLaborIndex(index);
    setLaborDescriptionInput(laborCharges[index].itemDescription);
    setLaborChargeInput(String(laborCharges[index].chargeAmount));
    setIsLaborModalOpen(true);
  };

  const handleSaveLaborCharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!laborDescriptionInput.trim()) {
      addToast({ type: 'error', title: 'Missing Description', description: 'Please enter a description for the labor / service charge.' });
      return;
    }

    const charge = parseFloat(laborChargeInput) || 0;
    if (charge < 0) {
      addToast({ type: 'error', title: 'Invalid Charge', description: 'Labor charge cannot be negative.' });
      return;
    }

    if (editingLaborIndex !== null) {
      setLaborCharges(
        laborCharges.map((l, idx) =>
          idx === editingLaborIndex
            ? { ...l, itemDescription: laborDescriptionInput.trim(), chargeAmount: charge }
            : l
        )
      );
      addToast({ type: 'success', title: 'Labor Charge Updated', description: 'Service charge entry modified.' });
    } else {
      setLaborCharges([
        ...laborCharges,
        {
          id: `labor-${Date.now()}`,
          itemDescription: laborDescriptionInput.trim(),
          chargeAmount: charge,
        },
      ]);
      addToast({ type: 'success', title: 'Labor Charge Added', description: 'Service charge entry added.' });
    }

    setIsLaborModalOpen(false);
  };

  const handleRemoveLabor = (index: number) => {
    setLaborCharges(laborCharges.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedServiceRequestId) {
      addToast({ type: 'error', title: 'Missing Service Request', description: 'Please select a linked service request ticket.' });
      return;
    }

    if (parts.length === 0 && laborCharges.length === 0) {
      addToast({ type: 'error', title: 'Missing Items', description: 'Please add at least one spare part or labor service charge to this proposal.' });
      return;
    }

    try {
      const validUntil = new Date();
      validUntil.setDate(validUntil.getDate() + 30);

      const itemsPayload = [
        ...parts.map((p) => ({
          partId: p.partId ? Number(p.partId) : undefined,
          itemDescription: p.itemDescription,
          quantity: Number(p.quantity),
          unitPriceAed: Number(p.unitPrice),
          itemType: 'Part',
        })),
        ...laborCharges.map((l) => ({
          itemDescription: l.itemDescription,
          chargeAmountAed: Number(l.chargeAmount),
          itemType: 'Labor',
        })),
      ];

      const payload = {
        serviceRequestId: selectedServiceRequestId,
        validUntil: validUntil.toISOString(),
        isVatApplied,
        vatRate: 5.0,
        discountAmountAed: Number(discountAmount || 0),
        notes,
        items: itemsPayload,
      };

      if (isNew) {
        const created = await createMutation.mutateAsync(payload);
        navigate(`/tech/quotations/${created.id}?serviceRequestId=${selectedServiceRequestId}&returnTo=${returnTo || 'job'}`);
      } else {
        const revised = await reviseMutation.mutateAsync({
          id: quotationId,
          data: payload,
        });
        navigate(`/tech/quotations/${revised.id}?serviceRequestId=${selectedServiceRequestId}&returnTo=${returnTo || 'job'}`);
      }
    } catch {
      // Toast handled by mutation
    }
  };

  const handleDownloadPdf = async () => {
    try {
      const blob = await quotationService.downloadPdf(quotationId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Quotation-${existingQuotation?.quotationNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      addToast({ type: 'error', title: 'Download Failed', description: 'Could not generate PDF' });
    }
  };

  const handleWhatsApp = async () => {
    if (!existingQuotation) return;
    const phone = (existingQuotation as any).customerPhone || (existingQuotation as any).phoneSnapshot || srDetail?.customerPhone || srDetail?.whatsAppNumber;
    if (phone !== undefined && (!phone || phone.replace(/[^0-9]/g, '').length < 7)) {
      addToast({ type: 'warning', title: 'Customer Phone Unavailable', description: 'Customer WhatsApp number is not available.' });
      return;
    }
    try {
      const res = await quotationService.getWhatsAppUrl(existingQuotation.id);
      if (res?.whatsAppUrl) {
        window.open(res.whatsAppUrl, '_blank');
      } else {
        addToast({ type: 'warning', title: 'Customer Phone Unavailable', description: 'Customer WhatsApp number is not available.' });
      }
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || err?.message || '';
      if (errMsg.toLowerCase().includes('phone')) {
        addToast({ type: 'warning', title: 'Customer Phone Unavailable', description: 'Customer WhatsApp number is not available.' });
      } else {
        addToast({ type: 'error', title: 'WhatsApp Sharing Failed', description: 'Could not generate WhatsApp link.' });
      }
    }
  };

  // --------------------------------------------------------------------------------
  // CROSS-MODULE FINAL INVOICING EXECUTION
  // --------------------------------------------------------------------------------
  const handleOpenFinalInvoiceModal = () => {
    if (!existingQuotation || !srDetail) return;

    setInvoiceLaborCharge(laborChargesSubtotal);
    setInvoiceDiscount(discountAmount);
    setInvoiceVatApplied(isVatApplied);
    setInvoicePaymentTerms(existingQuotation.paymentTerms || 'Immediate Cash');
    setIsPaidImmediate(true);
    setPaymentMethod('Cash');
    setPaymentAmount('');
    setPaymentReference('');
    setCompletionNotes(
      srDetail.recommendedScope
        ? `Completed service: ${srDetail.recommendedScope}`
        : `Commercial service completed as per quotation ${existingQuotation.quotationNumber}.`
    );
    setWarrantyDuration(existingQuotation.warrantyDuration || 90);
    setWarrantyUnit(existingQuotation.warrantyUnit || 'Days');
    setWarrantyScope(existingQuotation.warrantyDescription || 'Commercial warranty on OEM spare parts & workmanship');

    setCompleteInvoiceOpen(true);
  };

  // Invoice Modal Live Calculations
  const modalGrossSubtotal = grossSubtotal;
  const modalTaxable = Math.max(0, modalGrossSubtotal - (invoiceDiscount || 0));
  const modalVat = invoiceVatApplied ? Math.round(modalTaxable * 0.05 * 100) / 100 : 0;
  const modalGrandTotal = modalTaxable + modalVat;

  const actualAmountReceived = useMemo(() => {
    if (!isPaidImmediate) return 0;
    if (paymentAmount === '' || paymentAmount === undefined) return modalGrandTotal;
    const val = Number(paymentAmount);
    return isNaN(val) ? 0 : Math.min(modalGrandTotal, Math.max(0, val));
  }, [isPaidImmediate, paymentAmount, modalGrandTotal]);

  const modalRemainingBalance = Math.max(0, modalGrandTotal - actualAmountReceived);

  const modalSettlementStatus = useMemo(() => {
    if (!isPaidImmediate || actualAmountReceived === 0) return 'UNPAID';
    if (actualAmountReceived >= modalGrandTotal) return 'PAID';
    return 'PARTIALLY PAID';
  }, [isPaidImmediate, actualAmountReceived, modalGrandTotal]);

  const handleCompleteAndInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!srDetail || !existingQuotation) return;

    if (!completionNotes.trim()) {
      addToast({
        type: 'error',
        title: 'Missing Completion Summary',
        description: 'Please summarize the work performed before closing this service job.',
      });
      return;
    }

    try {
      const payload = {
        quotationId: existingQuotation.id,
        laborCharge: invoiceLaborCharge,
        discountAmount: invoiceDiscount,
        isVatApplied: invoiceVatApplied,
        vatRate: 5.0,
        paymentTerms: invoicePaymentTerms,
        completionNotes: completionNotes.trim(),
        warrantyDuration,
        warrantyUnit,
        warrantyDescription: warrantyScope,
        immediatePayment: isPaidImmediate && actualAmountReceived > 0
          ? {
              amount: actualAmountReceived,
              paymentMethod,
              paymentReference: paymentReference.trim() || undefined,
              notes: `Field collection via ${paymentMethod} during final invoicing from quotation ${existingQuotation.quotationNumber}.`,
            }
          : undefined,
      };

      const result = await completeAndInvoiceMutation.mutateAsync({
        id: srDetail.id,
        data: payload,
      });

      setCompleteInvoiceOpen(false);
      setCompletionResultModal(result);
    } catch {
      // Error handled by mutation toast
    }
  };

  const handleDownloadInvoicePdf = async (invoiceId: number, invoiceNum: string) => {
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
        description: 'Could not generate official invoice PDF document.',
      });
    }
  };

  const handleWhatsAppInvoice = (res: ServiceRequestCompletionResultDto) => {
    const phone = res.serviceRequest.customerPhone || srDetail?.customerPhone;
    if (!phone) return;
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello ${res.serviceRequest.contactPerson || res.serviceRequest.customerName},\n\n` +
      `Your service request ${res.serviceRequest.referenceCode} has been successfully completed by MAGNAVOLT Technical Services.\n\n` +
      `Official Tax Invoice: ${res.invoice.invoiceNumber}\n` +
      `Source Proposal: ${existingQuotation?.quotationNumber}\n` +
      `Total Amount: AED ${res.invoice.totalAmountAed?.toFixed(2)}\n` +
      `Status: ${res.invoice.balanceDueAed === 0 ? 'PAID' : (res.invoice.amountPaidAed || 0) > 0 ? 'PARTIALLY PAID' : 'ISSUED / UNPAID'}\n` +
      `Amount Paid: AED ${(res.invoice.amountPaidAed || 0).toFixed(2)}\n` +
      `Balance Due: AED ${(res.invoice.balanceDueAed || 0).toFixed(2)}\n\n` +
      `Thank you for choosing MAGNAVOLT Commercial Laundry & Kitchen Machinery Technical Services LLC-SPC.`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  if (!isNew && isLoadingQuotation) {
    return <div className="py-20 text-center text-slate-400 text-xs font-medium">Loading quotation proposal...</div>;
  }

  const backLink = returnTo === 'job' || (isNew && selectedServiceRequestId)
    ? `/tech/jobs/${selectedServiceRequestId || searchParams.get('serviceRequestId')}`
    : '/tech/quotations';

  // Completion Prerequisites Validation Check
  const hasDiagnosis = Boolean(srDetail?.diagnosticFindings);
  const hasScope = Boolean(srDetail?.recommendedScope);
  const isStarted = Boolean(srDetail && srDetail.status !== 'Pending' && srDetail.status !== 'PendingReview' && srDetail.status !== 0 && srDetail.status !== 1);
  const isJobReadyForInvoice = isStarted && hasDiagnosis && hasScope;

  return (
    <div className="space-y-6 max-w-5xl mx-auto font-sans pb-12">
      <Breadcrumbs
        items={[
          { label: 'Field Operations', path: '/tech/jobs' },
          { label: 'Commercial Quotations', path: '/tech/quotations' },
          { label: isNew ? 'New Proposal' : existingQuotation?.quotationNumber || `QT #${quotationId}` },
        ]}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <Link
            to={backLink}
            className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors"
            title="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
                {isNew ? 'NEW QUOTATION PROPOSAL' : existingQuotation?.quotationNumber}
              </span>
              {!isNew && isAlreadyInvoiced && (
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                  ✓ Invoiced
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              {isNew ? 'Create Commercial Repair Proposal' : `Proposal Details (${existingQuotation?.status})`}
            </h1>
          </div>
        </div>

        {!isNew && (
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center space-x-1.5 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-xs"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Share via WhatsApp</span>
            </button>
          </div>
        )}
      </div>

      {/* Commercial Traceability Chain Bar (when viewing existing quote) */}
      {!isNew && existingQuotation && (
        <CommercialTraceabilityChain
          serviceRequestId={existingQuotation.serviceRequestId}
          serviceRequestReference={existingQuotation.serviceRequestReference || srDetail?.referenceCode}
          serviceRequestStatus={srDetail?.status}
          customerName={existingQuotation.customerName || srDetail?.customerName}
          companyName={existingQuotation.companyName || srDetail?.companyName}
          quotationId={existingQuotation.id}
          quotationNumber={existingQuotation.quotationNumber}
          quotationStatus={existingQuotation.status}
          quotationTotalAed={existingQuotation.totalAmountAed}
          invoiceId={linkedInvoice?.id}
          invoiceNumber={linkedInvoice?.invoiceNumber}
          invoiceStatus={linkedInvoice?.status}
          invoiceTotalAed={linkedInvoice?.totalAmountAed}
          amountPaidAed={linkedInvoice?.amountPaidAed}
          balanceDueAed={linkedInvoice?.balanceDueAed}
          rolePrefix="tech"
        />
      )}

      {/* LINKED SERVICE JOB & CROSS-MODULE COMPLETION ACTION CARD */}
      {!isNew && existingQuotation && srDetail && (
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-5 text-white shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/80 pb-3">
            <div className="flex items-center space-x-2.5">
              <div className="h-8 w-8 rounded-lg bg-[#df9f4b]/20 text-[#df9f4b] flex items-center justify-center font-bold">
                <Wrench className="h-4 w-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider font-black text-slate-400 block">
                  Originating Work Order
                </span>
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-black text-sm text-white">{srDetail.referenceCode}</span>
                  <span className="text-xs text-slate-300 font-bold">• {srDetail.companyName || srDetail.customerName}</span>
                </div>
              </div>
            </div>

            <Link
              to={`/tech/jobs/${srDetail.id}`}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-600 transition-colors self-start sm:self-auto"
            >
              <span>Open Job Card</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Active Job State vs Already Invoiced State */}
          {isAlreadyInvoiced ? (
            <div className="bg-emerald-950/60 border border-emerald-500/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                      Final Tax Invoice Issued
                    </span>
                    {linkedInvoice && (
                      <span className="font-mono font-bold text-xs bg-emerald-900/80 text-emerald-200 px-2 py-0.5 rounded border border-emerald-600/40">
                        {linkedInvoice.invoiceNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    This commercial proposal was finalized into authoritative tax invoice. Service ticket is closed.
                  </p>
                </div>
              </div>

              {linkedInvoice && (
                <Link
                  to={`/tech/invoices/${linkedInvoice.id}`}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-md shrink-0"
                >
                  <Receipt className="h-4 w-4" />
                  <span>View Tax Invoice</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center space-x-2">
                    <Receipt className="h-4 w-4 text-[#df9f4b]" />
                    <span>Complete Job & Generate Final Tax Invoice</span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Convert this quotation into the authoritative commercial tax invoice and complete ticket <strong className="text-white">{srDetail.referenceCode}</strong> atomically.
                  </p>
                </div>

                {isJobReadyForInvoice ? (
                  <button
                    type="button"
                    onClick={handleOpenFinalInvoiceModal}
                    className="px-5 py-2.5 rounded-xl bg-[#00875A] hover:bg-[#007048] text-white font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-lg hover:shadow-emerald-900/30 active:scale-98 cursor-pointer shrink-0"
                  >
                    <Receipt className="h-4 w-4" />
                    <span>CREATE FINAL INVOICE & COMPLETE JOB</span>
                  </button>
                ) : (
                  <Link
                    to={`/tech/jobs/${srDetail.id}`}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-md shrink-0"
                  >
                    <AlertCircle className="h-4 w-4" />
                    <span>Satisfy Job Prerequisites</span>
                  </Link>
                )}
              </div>

              {/* Prerequisite status notice if not ready */}
              {!isJobReadyForInvoice && (
                <div className="p-2.5 bg-amber-950/40 border border-amber-500/30 rounded-lg text-xs text-amber-200/90 flex items-start space-x-2">
                  <Info className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span>Prerequisites before finalizing invoice: </span>
                    <strong className="text-amber-300">
                      {!isStarted ? 'Work Order must be Started' : !hasDiagnosis ? 'Log On-Site Diagnosis' : 'Record Recommended Scope'}
                    </strong>
                    . Click <strong>Satisfy Job Prerequisites</strong> to record findings on the job card.
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* EDIT / REVISE QUOTATION FORM */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Linked Service Request Ticket */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-2.5">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Linked Service Request Ticket *
          </label>
          <select
            required
            disabled={!isNew}
            value={selectedServiceRequestId}
            onChange={(e) => setSelectedServiceRequestId(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 shadow-xs transition-colors font-medium disabled:bg-slate-100 disabled:text-slate-500"
          >
            <option value={0}>Select an assigned service ticket...</option>
            {serviceRequests?.map((sr) => (
              <option key={sr.id} value={sr.id}>
                {sr.referenceCode} — {sr.companyName || sr.customerName} ({sr.equipmentSummary || 'Machinery'})
              </option>
            ))}
          </select>

          {srDetail && (
            <div className="pt-2 text-xs text-slate-500 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <div>
                <span className="font-bold text-slate-700">Customer / Facility:</span> {srDetail.companyName || srDetail.customerName}
              </div>
              <div>
                <span className="font-bold text-slate-700">Contact / Phone:</span> {srDetail.contactPerson || srDetail.customerName} ({srDetail.customerPhone || 'N/A'})
              </div>
              <div className="sm:col-span-2">
                <span className="font-bold text-slate-700">Equipment / Issue:</span> {srDetail.equipmentSummary || 'Machinery'} — {srDetail.problemDescription}
              </div>
            </div>
          )}
        </div>

        {/* SECTION 1: SPARE PARTS */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Package className="h-4 w-4 text-[#E09C47]" />
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Spare Parts & Consumables
              </h2>
            </div>
            <span className="text-xs font-bold text-slate-500 font-mono">
              Parts Subtotal: <strong className="text-slate-900">{sparePartsSubtotal.toFixed(2)} AED</strong>
            </span>
          </div>

          {/* Parts Quick Picker Search */}
          <div className="relative">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={partSearch}
                  onFocus={() => setPartDropdownOpen(true)}
                  onChange={(e) => {
                    setPartSearch(e.target.value);
                    setPartDropdownOpen(true);
                  }}
                  placeholder="Search catalog by part name or SKU..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium"
                />
                {partSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setPartSearch('');
                      setPartDropdownOpen(false);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleAddCustomPart}
                className="px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center space-x-1 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Custom Part</span>
              </button>
            </div>

            {/* Catalog Dropdown Results */}
            {partDropdownOpen && (
              <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-56 overflow-y-auto divide-y divide-slate-100">
                {filteredCatalog.length === 0 ? (
                  <div className="p-3 text-xs text-slate-400 text-center">
                    No catalog parts match "{partSearch}"
                  </div>
                ) : (
                  filteredCatalog.map((part) => (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => handleAddCatalogPart(part)}
                      className="w-full text-left p-2.5 hover:bg-slate-50 flex items-center justify-between transition-colors text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{part.partName}</div>
                        <div className="text-[10px] font-mono text-slate-500">
                          {part.partNumber} • Stock: {part.stockQuantity}
                        </div>
                      </div>
                      <div className="font-mono font-bold text-slate-900">
                        {(part.defaultSellingPriceAed || 0).toFixed(2)} AED
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Parts Table */}
          {parts.length === 0 ? (
            <div className="p-4 text-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-400">
              No spare parts attached. Search the catalog above to add replacement components.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Part Description / Name</th>
                    <th className="py-2.5 px-3 text-center w-20">Qty</th>
                    <th className="py-2.5 px-3 text-right w-28">Unit Price (AED)</th>
                    <th className="py-2.5 px-3 text-right w-28">Total (AED)</th>
                    <th className="py-2.5 px-2 text-center w-12">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {parts.map((item, idx) => (
                    <tr key={item.id || idx} className={idx % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'}>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          required
                          value={item.itemDescription}
                          onChange={(e) => handlePartChange(idx, 'itemDescription', e.target.value)}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                        />
                        {item.isCustom && (
                          <span className="inline-block mt-0.5 text-[9px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 px-1 rounded">
                            CUSTOM / EXTERNAL
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="number"
                          min="1"
                          required
                          value={item.quantity}
                          onChange={(e) => handlePartChange(idx, 'quantity', Number(e.target.value))}
                          className="w-16 px-2 py-1 bg-white border border-slate-200 rounded text-xs text-center font-mono focus:outline-none focus:ring-1 focus:ring-slate-900"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          value={item.unitPrice}
                          onChange={(e) => handlePartChange(idx, 'unitPrice', Number(e.target.value))}
                          className="w-24 px-2 py-1 bg-white border border-slate-200 rounded text-xs text-right font-mono focus:outline-none focus:ring-1 focus:ring-slate-900"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                        {((item.quantity || 0) * (item.unitPrice || 0)).toFixed(2)} AED
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemovePart(idx)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Remove part"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* SECTION 2: LABOR & SERVICE CHARGES */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Wrench className="h-4 w-4 text-[#E09C47]" />
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Labor & Technical Service Charges
              </h2>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-xs font-bold text-slate-500 font-mono hidden sm:inline">
                Labor Subtotal: <strong className="text-slate-900">{laborChargesSubtotal.toFixed(2)} AED</strong>
              </span>
              <button
                type="button"
                onClick={handleOpenAddLaborModal}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Labor Charge</span>
              </button>
            </div>
          </div>

          {laborCharges.length === 0 ? (
            <div className="p-4 text-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-400">
              No technical service or labor charges specified. Click <strong>Add Labor Charge</strong> to add scope line items.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
              {laborCharges.map((item, idx) => (
                <div key={item.id || idx} className="p-3 bg-white hover:bg-slate-50/80 flex items-center justify-between text-xs transition-colors">
                  <div className="space-y-0.5 min-w-0 pr-4">
                    <div className="font-bold text-slate-900">{item.itemDescription}</div>
                    <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                      Technical Scope & Calibration
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 shrink-0">
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {item.chargeAmount.toFixed(2)} AED
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenEditLaborModal(idx)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 transition-colors"
                      title="Edit labor charge"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveLabor(idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Remove labor charge"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 3: COMMERCIAL TERMS & SUMMARY */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Notes & Terms */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
            <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
              Commercial Terms & Notes
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Commercial Discount (AED)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(Number(e.target.value))}
                placeholder="0.00"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div>
                <span className="font-bold text-slate-900 block text-xs">Apply UAE Standard VAT (5%)</span>
                <span className="text-[10px] text-slate-500">Calculate 5% Federal Tax Authority VAT</span>
              </div>
              <input
                type="checkbox"
                checked={isVatApplied}
                onChange={(e) => setIsVatApplied(e.target.checked)}
                className="h-4 w-4 text-[#E09C47] rounded border-slate-300 focus:ring-[#E09C47]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Proposal Notes & Remarks
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Scope conditions, validity notes, lead times..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium"
              />
            </div>
          </div>

          {/* Financial Calculation Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 shadow-md text-white flex flex-col justify-between space-y-4">
            <div className="space-y-2 text-xs">
              <div className="text-slate-400 font-black uppercase tracking-wider text-[10px]">
                Proposal Financial Totals (AED)
              </div>

              <div className="flex justify-between text-slate-300">
                <span>Spare Parts Subtotal:</span>
                <span className="font-mono font-bold">{sparePartsSubtotal.toFixed(2)} AED</span>
              </div>

              <div className="flex justify-between text-slate-300">
                <span>Labor / Service Charges:</span>
                <span className="font-mono font-bold">{laborChargesSubtotal.toFixed(2)} AED</span>
              </div>

              <div className="flex justify-between text-slate-300 pt-1.5 border-t border-slate-800">
                <span>Gross Subtotal:</span>
                <span className="font-mono font-bold">{grossSubtotal.toFixed(2)} AED</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-rose-400 font-semibold">
                  <span>Commercial Discount:</span>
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
              <div className="bg-slate-950/80 p-3.5 rounded-lg flex items-center justify-between border border-slate-800">
                <span className="text-xs font-black text-white uppercase tracking-wider">Proposal Total</span>
                <span className="text-xl font-black text-[#E09C47] font-mono">
                  {grandTotal.toFixed(2)} AED
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button for New Quotation */}
        {isNew ? (
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full py-4 rounded-xl bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold text-sm uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-md active:scale-98 cursor-pointer"
          >
            <FileText className="h-4 w-4 fill-current text-white" />
            <span>{createMutation.isPending ? 'Submitting Quotation...' : 'Issue Commercial Quotation'}</span>
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={reviseMutation.isPending || isAlreadyInvoiced}
              className="flex-1 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
              <span>{reviseMutation.isPending ? 'Saving Revision...' : 'Save Quotation Changes / Revision'}</span>
            </button>

            {!isAlreadyInvoiced && isJobReadyForInvoice && (
              <button
                type="button"
                onClick={handleOpenFinalInvoiceModal}
                className="flex-1 py-3.5 rounded-xl bg-[#00875A] hover:bg-[#007048] text-white font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-md active:scale-98 cursor-pointer"
              >
                <Receipt className="h-4 w-4" />
                <span>CREATE FINAL INVOICE & COMPLETE JOB</span>
              </button>
            )}
          </div>
        )}
      </form>

      {/* Modal: Add / Edit Labor Charge */}
      {isLaborModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                <Wrench className="h-4 w-4 text-[#E09C47]" />
                <span>{editingLaborIndex !== null ? 'Edit Labor Charge' : 'Add Labor / Service Charge'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsLaborModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLaborCharge} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description / Scope of Work *
                </label>
                <textarea
                  rows={3}
                  required
                  value={laborDescriptionInput}
                  onChange={(e) => setLaborDescriptionInput(e.target.value)}
                  placeholder="e.g. Compressor replacement and complete system calibration"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Labor / Service Charge (AED) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={laborChargeInput}
                  onChange={(e) => setLaborChargeInput(e.target.value)}
                  placeholder="e.g. 750.00"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLaborModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                >
                  {editingLaborIndex !== null ? 'Update Labor Charge' : 'Add Labor Charge'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE FINAL INVOICE & COMPLETE JOB MODAL (Cross-Module Invoicing) */}
      {completeInvoiceOpen && srDetail && existingQuotation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs overflow-y-auto font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-5 sm:p-7 space-y-6 shadow-2xl text-slate-900 my-auto max-h-[92vh] overflow-y-auto">
            
            {/* Top Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="flex items-center space-x-3">
                <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <Receipt className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Final Tax Invoice & Service Completion
                  </h3>
                  <p className="text-xs text-slate-500">
                    Converting quotation {existingQuotation.quotationNumber} into authoritative commercial tax invoice.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCompleteInvoiceOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1 rounded-md cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* SECTION 1: JOB & INVOICE CONTEXT */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 text-xs">
                    {srDetail.referenceCode}
                  </span>
                  <span className="font-bold text-slate-900">
                    {srDetail.companyName || srDetail.customerName}
                  </span>
                </div>
                <span className="text-[11px] text-amber-900 font-mono bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-bold">
                  Source: {existingQuotation.quotationNumber}
                </span>
              </div>
              <div className="flex items-start space-x-1.5 text-[11px] text-emerald-800 bg-emerald-50/80 border border-emerald-200/60 p-2 rounded-lg font-medium">
                <Info className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Issuing this final invoice will officially mark service ticket <strong>{srDetail.referenceCode}</strong> as <strong>Completed</strong> and mark quotation <strong>{existingQuotation.quotationNumber}</strong> as <strong>Invoiced</strong>.
                </span>
              </div>
            </div>

            <form onSubmit={handleCompleteAndInvoice} className="space-y-6 text-xs">
              
              {/* SECTION 2: PROPOSAL LINE ITEMS */}
              <div className="space-y-2 border-b border-slate-100 pb-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                    <Package className="h-4 w-4 text-[#E09C47]" />
                    <span>1. Commercial Line Items (from Proposal)</span>
                  </h4>
                  <span className="text-xs font-bold font-mono text-slate-800">
                    Gross Subtotal: {modalGrossSubtotal.toFixed(2)} AED
                  </span>
                </div>

                <div className="bg-emerald-50/60 border border-emerald-200/70 p-2 rounded-lg text-[11px] text-emerald-900 flex items-center justify-between">
                  <span className="font-medium">
                    ✓ Parts were deducted from stock upon ticket allocation.
                  </span>
                  <span className="font-bold text-emerald-800 uppercase tracking-wider text-[10px]">
                    No Duplicate Stock Deduction
                  </span>
                </div>

                {existingQuotation.items && existingQuotation.items.length > 0 ? (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-40 overflow-y-auto bg-slate-50/40">
                    {existingQuotation.items.map((it) => (
                      <div key={it.id} className="p-3 flex items-center justify-between text-xs">
                        <div className="min-w-0 pr-3">
                          <div className="font-bold text-slate-900">{it.itemDescription}</div>
                          <div className="text-[10px] font-mono text-slate-500">
                            {it.itemType === 'Labor' ? 'Labor Scope Charge' : `Qty: ${it.quantity || 1} @ ${(it.unitPriceAed || 0).toFixed(2)} AED`}
                          </div>
                        </div>
                        <div className="text-right shrink-0 font-mono font-bold text-slate-900">
                          {(it.lineTotalAed ?? ((it.quantity || 1) * (it.unitPriceAed || 0))).toFixed(2)} AED
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 text-[11px] text-center">
                    No items found on quotation.
                  </div>
                )}
              </div>

              {/* SECTION 3: COMMERCIAL TERMS & ADJUSTMENTS */}
              <div className="space-y-4 border-b border-slate-100 pb-5">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                  <Wrench className="h-4 w-4 text-[#E09C47]" />
                  <span>2. Commercial Terms & Adjustments</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                      Payment Terms
                    </label>
                    <select
                      value={invoicePaymentTerms}
                      onChange={(e) => {
                        setInvoicePaymentTerms(e.target.value);
                        if (e.target.value === 'Credit Sale') {
                          setIsPaidImmediate(false);
                        }
                      }}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-medium focus:ring-2 focus:ring-slate-900 shadow-2xs cursor-pointer"
                    >
                      <option value="Immediate Cash">Immediate Cash</option>
                      <option value="Card Payment">Card Payment</option>
                      <option value="Bank Transfer">Bank Transfer (CBD/FAB)</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Credit Sale">Credit Sale (Deferred Accounts Receivable)</option>
                      <option value="Net 30 Days">Net 30 Days</option>
                      <option value="Net 15 Days">Net 15 Days</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg mt-auto">
                    <div>
                      <span className="font-bold text-slate-900 block text-xs">Apply UAE Standard VAT (5%)</span>
                      <span className="text-[10px] text-slate-500">Federal Tax Authority compliance</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={invoiceVatApplied}
                      onChange={(e) => setInvoiceVatApplied(e.target.checked)}
                      className="h-4 w-4 text-[#E09C47] rounded border-slate-300 focus:ring-[#E09C47] cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 4: PAYMENT & SETTLEMENT */}
              <div className="space-y-4 border-b border-slate-100 pb-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                    <CreditCard className="h-4 w-4 text-[#E09C47]" />
                    <span>3. Payment & Settlement</span>
                  </h4>
                  <span className={`px-2 py-0.5 rounded font-black text-[10px] uppercase tracking-wider ${
                    modalSettlementStatus === 'PAID'
                      ? 'bg-emerald-100 text-emerald-800'
                      : modalSettlementStatus === 'PARTIALLY PAID'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}>
                    {modalSettlementStatus}
                  </span>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/90 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 block text-xs">Record Immediate Settlement</span>
                      <span className="text-[10px] text-slate-500">
                        Collect full or partial payment on-site with an official receipt snapshot
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={isPaidImmediate}
                      onChange={(e) => {
                        setIsPaidImmediate(e.target.checked);
                        if (e.target.checked && (paymentAmount === '' || paymentAmount === undefined)) {
                          setPaymentAmount('');
                        }
                      }}
                      className="h-4 w-4 text-[#E09C47] rounded border-slate-300 focus:ring-[#E09C47] cursor-pointer"
                    />
                  </div>

                  {isPaidImmediate && (
                    <div className="space-y-3 pt-3 border-t border-slate-200">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* Payment Method */}
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                            Payment Method
                          </label>
                          <select
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 font-medium shadow-2xs cursor-pointer"
                          >
                            <option value="Cash">Cash</option>
                            <option value="Card">Card / POS Terminal</option>
                            <option value="Bank Transfer">Bank Transfer (CBD/FAB)</option>
                            <option value="Cheque">Cheque</option>
                          </select>
                        </div>

                        {/* Amount Received */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[10px] font-bold text-slate-600 uppercase">
                              Amount Received (AED)
                            </label>
                            <button
                              type="button"
                              onClick={() => setPaymentAmount(modalGrandTotal)}
                              className="text-[10px] text-emerald-700 font-bold hover:underline"
                            >
                              Pay Full
                            </button>
                          </div>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max={modalGrandTotal}
                            value={paymentAmount}
                            onChange={(e) => setPaymentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                            placeholder={modalGrandTotal.toFixed(2)}
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold text-slate-900 shadow-2xs focus:ring-2 focus:ring-slate-900"
                          />
                        </div>

                        {/* Transaction Reference */}
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                            Transaction / Ref #
                          </label>
                          <input
                            type="text"
                            value={paymentReference}
                            onChange={(e) => setPaymentReference(e.target.value)}
                            placeholder="e.g. POS-9841 / CASH-01"
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-900 shadow-2xs"
                          />
                        </div>
                      </div>

                      {/* Live Settlement Breakdown Row */}
                      <div className="grid grid-cols-3 gap-2 bg-white p-3 rounded-lg border border-slate-200 text-center font-mono">
                        <div>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Due</span>
                          <span className="text-xs font-black text-slate-900">{modalGrandTotal.toFixed(2)} AED</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">Received</span>
                          <span className="text-xs font-black text-emerald-700">{actualAmountReceived.toFixed(2)} AED</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">Remaining</span>
                          <span className={`text-xs font-black ${modalRemainingBalance > 0 ? 'text-rose-600' : 'text-slate-600'}`}>
                            {modalRemainingBalance.toFixed(2)} AED
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 5: WORK COMPLETION SUMMARY & WARRANTY */}
              <div className="space-y-4 border-b border-slate-100 pb-5">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-[#E09C47]" />
                  <span>4. Work Completion Summary & Warranty</span>
                </h4>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                    Work Performed / Technical Summary *
                  </label>
                  <textarea
                    rows={3}
                    value={completionNotes}
                    onChange={(e) => setCompletionNotes(e.target.value)}
                    placeholder="Describe specific repair operations performed, testing conducted, calibration readings, and operating status..."
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 text-xs focus:ring-2 focus:ring-slate-900 shadow-2xs"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                      Warranty Duration
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={warrantyDuration}
                      onChange={(e) => setWarrantyDuration(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono font-bold text-slate-900 shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                      Unit
                    </label>
                    <select
                      value={warrantyUnit}
                      onChange={(e) => setWarrantyUnit(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 shadow-2xs cursor-pointer"
                    >
                      <option value="Days">Days</option>
                      <option value="Months">Months</option>
                      <option value="Years">Years</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                      Warranty Scope
                    </label>
                    <input
                      type="text"
                      value={warrantyScope}
                      onChange={(e) => setWarrantyScope(e.target.value)}
                      placeholder="e.g. Commercial warranty on OEM spare parts"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* COMMERCIAL CALCULATION ENGINE BOX (Quick Fix Enterprise Dark Theme) */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg text-white space-y-3 font-sans">
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Commercial Calculation Engine
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Gross Subtotal (from Proposal):</span>
                    <span className="font-mono font-bold">{modalGrossSubtotal.toFixed(2)} AED</span>
                  </div>

                  {invoiceDiscount > 0 && (
                    <div className="flex justify-between text-rose-400 font-semibold">
                      <span>Commercial Discount:</span>
                      <span className="font-mono">-{invoiceDiscount.toFixed(2)} AED</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-300">
                    <span>Taxable Subtotal:</span>
                    <span className="font-mono font-bold">{modalTaxable.toFixed(2)} AED</span>
                  </div>

                  <div className="flex justify-between text-slate-400">
                    <span>UAE VAT (5%):</span>
                    <span className="font-mono">+{modalVat.toFixed(2)} AED</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800">
                  <div className="bg-slate-950/90 p-3.5 rounded-lg flex items-center justify-between border border-slate-800">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Grand Total Due</span>
                      <span className="text-[10px] font-bold text-slate-400">Status: <strong className="text-white">{modalSettlementStatus}</strong></span>
                    </div>
                    <span className="text-xl font-black text-[#E09C47] font-mono">
                      {modalGrandTotal.toFixed(2)} AED
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCompleteInvoiceOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={completeAndInvoiceMutation.isPending}
                  className="px-6 py-2.5 rounded-xl bg-[#00875A] hover:bg-[#007048] text-white font-black text-xs uppercase tracking-wider flex items-center space-x-2 transition-all shadow-md active:scale-98 disabled:opacity-50 cursor-pointer"
                >
                  <Receipt className="h-4 w-4" />
                  <span>
                    {completeAndInvoiceMutation.isPending
                      ? 'Generating Final Invoice...'
                      : `GENERATE FINAL INVOICE & COMPLETE JOB (${modalGrandTotal.toFixed(2)} AED)`}
                  </span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* SUCCESS COMPLETION POPUP MODAL (Quick Fix Style) */}
      {completionResultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl text-center text-slate-900 animate-in zoom-in-95 duration-150">
            
            <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto ring-8 ring-emerald-50">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-black text-slate-900">
                Service Job Completed Successfully
              </h3>
              <p className="text-xs text-slate-500">
                Final tax invoice created and service ticket archived to equipment history.
              </p>
            </div>

            {/* Commercial Details Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs space-y-2.5 text-left font-mono">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-sans text-[11px] font-bold">Service Ticket:</span>
                <span className="font-bold text-slate-900">{completionResultModal.serviceRequest.referenceCode}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-sans text-[11px] font-bold">Source Proposal:</span>
                <span className="font-bold text-amber-800">{existingQuotation?.quotationNumber}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-sans text-[11px] font-bold">Final Invoice Number:</span>
                <span className="font-bold text-emerald-800">{completionResultModal.invoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-slate-200">
                <span className="text-slate-500 font-sans text-[11px] font-bold">Grand Total:</span>
                <span className="font-black text-slate-900 text-sm">{completionResultModal.invoice.totalAmountAed?.toFixed(2)} AED</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-sans text-[11px] font-bold">Settlement Status:</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                  completionResultModal.invoice.balanceDueAed === 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : (completionResultModal.invoice.amountPaidAed || 0) > 0
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-200 text-slate-700'
                }`}>
                  {completionResultModal.invoice.balanceDueAed === 0
                    ? 'PAID'
                    : (completionResultModal.invoice.amountPaidAed || 0) > 0
                    ? 'PARTIALLY PAID'
                    : 'ISSUED / UNPAID'}
                </span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-500 font-sans">Amount Paid: <strong className="text-slate-800 font-mono">{(completionResultModal.invoice.amountPaidAed || 0).toFixed(2)} AED</strong></span>
                <span className="text-slate-500 font-sans">Balance Due: <strong className="text-slate-800 font-mono">{(completionResultModal.invoice.balanceDueAed || 0).toFixed(2)} AED</strong></span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => handleDownloadInvoicePdf(completionResultModal.invoice.id, completionResultModal.invoice.invoiceNumber)}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-sm cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download Official Invoice PDF</span>
              </button>

              <button
                type="button"
                onClick={() => handleWhatsAppInvoice(completionResultModal)}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-sm cursor-pointer"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp Customer</span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to={`/tech/invoices/${completionResultModal.invoice.id}`}
                  className="py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center transition-colors"
                >
                  View Invoice
                </Link>
                <Link
                  to="/tech/jobs"
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs flex items-center justify-center transition-colors"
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
