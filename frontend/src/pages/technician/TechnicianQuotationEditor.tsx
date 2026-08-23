import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useQuotationDetail, useCreateQuotation, useReviseQuotation } from '../../features/quotations/hooks/useQuotations';
import { useServiceRequests, useServiceRequestDetail } from '../../features/servicerequests/hooks/useServiceRequests';
import { useInvoices } from '../../features/invoices/hooks/useInvoices';
import { useParts } from '../../features/parts/hooks/useParts';
import { quotationService } from '../../services/quotationService';
import { useToastStore } from '../../store/useToastStore';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { CommercialTraceabilityChain } from '../../components/common/CommercialTraceabilityChain';
import { CompleteAndInvoiceModal } from '../../components/technician/CompleteAndInvoiceModal';
import { ServiceRequestCompletionResultDto } from '../../types/serviceRequest.types';
import {
  isServiceRequestPendingReview,
  isServiceRequestCancelled,
} from '../../utils/serviceRequestStatusUtils';
import {
  ChevronLeft,
  FileText,
  Plus,
  Trash2,
  Download,
  Package,
  Wrench,
  Edit2,
  Receipt,
  CheckCircle2,
  ExternalLink,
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

  // Cross-Module Final Invoicing State
  const [completeInvoiceOpen, setCompleteInvoiceOpen] = useState(false);
  const [completionResultModal, setCompletionResultModal] = useState<ServiceRequestCompletionResultDto | null>(null);

  // Prefill when creating quote from an existing Service Request URL param
  useEffect(() => {
    if (isNew) {
      const srParam = searchParams.get('serviceRequestId');
      if (srParam && Number(srParam) > 0) {
        setSelectedServiceRequestId(Number(srParam));
      }
    }
  }, [isNew, searchParams]);

  // Load existing quotation data
  useEffect(() => {
    if (!isNew && existingQuotation) {
      setSelectedServiceRequestId(existingQuotation.serviceRequestId);
      setIsVatApplied(existingQuotation.isVatApplied ?? true);
      setDiscountAmount(existingQuotation.discountAmountAed || 0);
      setNotes(existingQuotation.notes || '');

      const parsedParts: PartLineItem[] = [];
      const parsedLabor: LaborLineItem[] = [];

      (existingQuotation.items || []).forEach((item, idx) => {
        const isLabor = item.itemType === 'Labor' || String(item.itemType) === '1';
        if (isLabor) {
          parsedLabor.push({
            id: `labor-${idx}-${Date.now()}`,
            itemDescription: item.itemDescription,
            chargeAmount: item.lineTotalAed || item.unitPriceAed || item.chargeAmountAed || 0,
          });
        } else {
          parsedParts.push({
            id: `part-${idx}-${Date.now()}`,
            partId: item.partId,
            itemDescription: item.itemDescription,
            isCustom: !item.partId,
            quantity: item.quantity ?? 1,
            unitPrice: item.unitPriceAed ?? 0,
          });
        }
      });

      setParts(parsedParts);
      setLaborCharges(parsedLabor);
    }
  }, [isNew, existingQuotation]);

  // Auto-populate required parts & recommended scope from Service Request when selected
  useEffect(() => {
    if (isNew && srDetail && selectedServiceRequestId !== lastPopulatedSrId) {
      setLastPopulatedSrId(selectedServiceRequestId);

      if (srDetail.requiredParts && srDetail.requiredParts.length > 0 && parts.length === 0) {
        const prefilledParts: PartLineItem[] = srDetail.requiredParts.map((rp, idx) => ({
          id: `sr-part-${idx}-${Date.now()}`,
          partId: rp.partId,
          itemDescription: rp.partName,
          partNumber: rp.partNumber,
          isCustom: false,
          quantity: rp.quantity,
          unitPrice: rp.unitPriceAed || 0,
        }));
        setParts(prefilledParts);
      }

      if (srDetail.recommendedScope && laborCharges.length === 0) {
        setLaborCharges([
          {
            id: `sr-labor-${Date.now()}`,
            itemDescription: srDetail.recommendedScope,
            chargeAmount: srDetail.estimatedLaborHours ? srDetail.estimatedLaborHours * 150 : 250,
          },
        ]);
      }
    }
  }, [isNew, srDetail, selectedServiceRequestId, lastPopulatedSrId, parts.length, laborCharges.length]);

  // Financial Calculations
  const partsSubtotal = useMemo(() => {
    return parts.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0);
  }, [parts]);

  const laborSubtotal = useMemo(() => {
    return laborCharges.reduce((sum, item) => sum + (Number(item.chargeAmount) || 0), 0);
  }, [laborCharges]);

  const grossSubtotal = partsSubtotal + laborSubtotal;
  const taxableAmount = Math.max(0, grossSubtotal - Number(discountAmount || 0));
  const vatAmount = isVatApplied ? (taxableAmount * 5) / 100 : 0;
  const grandTotal = taxableAmount + vatAmount;

  // Filter active catalog parts for search
  const filteredCatalogParts = useMemo(() => {
    if (!catalogParts) return [];
    if (!partSearch.trim()) return catalogParts.slice(0, 15);
    const q = partSearch.toLowerCase();
    return catalogParts
      .filter(
        (p) =>
          p.partName.toLowerCase().includes(q) ||
          p.partNumber.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [catalogParts, partSearch]);

  // Linked Invoice for Existing Quotation
  const linkedInvoice = useMemo(() => {
    if (!existingQuotation) return null;
    return allInvoices?.find((inv) => inv.quotationId === existingQuotation.id) || null;
  }, [allInvoices, existingQuotation]);

  const isAlreadyInvoiced = Boolean(
    linkedInvoice ||
    existingQuotation?.status === 'Invoiced' ||
    String(existingQuotation?.status) === '5'
  );

  // Add Part Handlers
  const handleAddCatalogPart = (part: any) => {
    setParts((prev) => [
      ...prev,
      {
        id: `part-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        partId: part.id,
        itemDescription: part.partName,
        partNumber: part.partNumber,
        isCustom: false,
        quantity: 1,
        unitPrice: part.defaultSellingPriceAed || 0,
      },
    ]);
    setPartSearch('');
    setPartDropdownOpen(false);
  };

  const handleAddCustomPart = () => {
    setParts((prev) => [
      ...prev,
      {
        id: `custom-part-${Date.now()}`,
        partId: null,
        itemDescription: '',
        isCustom: true,
        quantity: 1,
        unitPrice: 0,
      },
    ]);
  };

  const handleUpdatePart = (id: string, field: keyof PartLineItem, val: any) => {
    setParts((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: val };
        }
        return item;
      })
    );
  };

  const handleRemovePart = (id: string) => {
    setParts((prev) => prev.filter((p) => p.id !== id));
  };

  // Labor Handlers
  const handleOpenAddLabor = () => {
    setEditingLaborIndex(null);
    setLaborDescriptionInput('');
    setLaborChargeInput('');
    setIsLaborModalOpen(true);
  };

  const handleOpenEditLabor = (index: number) => {
    setEditingLaborIndex(index);
    setLaborDescriptionInput(laborCharges[index].itemDescription);
    setLaborChargeInput(laborCharges[index].chargeAmount.toString());
    setIsLaborModalOpen(true);
  };

  const handleSaveLaborItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!laborDescriptionInput.trim()) return;
    const amount = Number(laborChargeInput) || 0;

    if (editingLaborIndex !== null) {
      setLaborCharges((prev) =>
        prev.map((item, idx) =>
          idx === editingLaborIndex
            ? { ...item, itemDescription: laborDescriptionInput.trim(), chargeAmount: amount }
            : item
        )
      );
    } else {
      setLaborCharges((prev) => [
        ...prev,
        {
          id: `labor-${Date.now()}`,
          itemDescription: laborDescriptionInput.trim(),
          chargeAmount: amount,
        },
      ]);
    }
    setIsLaborModalOpen(false);
  };

  const handleRemoveLabor = (index: number) => {
    setLaborCharges((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Submit Handler for Save / Revise
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedServiceRequestId) {
      addToast({
        type: 'error',
        title: 'Service Request Required',
        description: 'Please link this commercial proposal to an active Service Request.',
      });
      return;
    }

    if (parts.length === 0 && laborCharges.length === 0) {
      addToast({
        type: 'error',
        title: 'Items Required',
        description: 'Add at least one spare part or labor charge to the quotation.',
      });
      return;
    }

    const payloadItems = [
      ...parts.map((p) => ({
        partId: p.partId || undefined,
        itemDescription: p.itemDescription || 'Spare Part Replacement',
        quantity: Number(p.quantity) || 1,
        unitPriceAed: Number(p.unitPrice) || 0,
        itemType: 'Part',
      })),
      ...laborCharges.map((l) => ({
        itemDescription: l.itemDescription,
        quantity: 1,
        unitPriceAed: Number(l.chargeAmount) || 0,
        itemType: 'Labor',
      })),
    ];

    try {
      if (isNew) {
        const newQuote = await createMutation.mutateAsync({
          serviceRequestId: selectedServiceRequestId,
          validityDays: 30,
          isVatApplied,
          vatRate: isVatApplied ? 5.0 : 0.0,
          discountAmountAed: Number(discountAmount) || 0,
          notes: notes.trim(),
          items: payloadItems,
        });

        addToast({
          type: 'success',
          title: 'Quotation Created',
          description: `Proposal #${newQuote.quotationNumber} created successfully.`,
        });

        if (returnTo === 'job') {
          navigate(`/tech/jobs/${selectedServiceRequestId}`);
        } else {
          navigate(`/tech/quotations/${newQuote.id}`);
        }
      } else {
        const revised = await reviseMutation.mutateAsync({
          id: quotationId,
          data: {
            serviceRequestId: selectedServiceRequestId,
            isVatApplied,
            discountAmountAed: Number(discountAmount) || 0,
            notes: notes.trim(),
            items: payloadItems,
          },
        });

        addToast({
          type: 'success',
          title: 'Quotation Revised',
          description: `Proposal #${revised.quotationNumber} updated successfully.`,
        });

        if (returnTo === 'job') {
          navigate(`/tech/jobs/${selectedServiceRequestId}`);
        }
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to save quotation proposal.';
      addToast({
        type: 'error',
        title: 'Save Failed',
        description: msg,
      });
    }
  };

  const handleDownloadPdf = async () => {
    if (!existingQuotation) return;
    try {
      addToast({ type: 'info', title: 'Generating PDF', description: 'Rendering official proposal document...' });
      const blob = await quotationService.downloadPdf(existingQuotation.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Quotation-${existingQuotation.quotationNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      addToast({ type: 'error', title: 'PDF Error', description: 'Failed to download quotation PDF.' });
    }
  };

  const handleWhatsApp = async () => {
    if (!existingQuotation) return;
    try {
      const resp = await quotationService.getWhatsAppUrl(existingQuotation.id);
      if (resp?.whatsAppUrl) {
        window.open(resp.whatsAppUrl, '_blank');
      } else {
        addToast({ type: 'warning', title: 'Phone Missing', description: 'Customer WhatsApp number is not available.' });
      }
    } catch {
      addToast({ type: 'warning', title: 'Phone Missing', description: 'Customer WhatsApp number is not available.' });
    }
  };

  if (!isNew && isLoadingQuotation) {
    return <div className="py-20 text-center text-slate-400 text-xs font-medium">Loading quotation proposal...</div>;
  }

  const backLink = returnTo === 'job' || (isNew && selectedServiceRequestId)
    ? `/tech/jobs/${selectedServiceRequestId || searchParams.get('serviceRequestId')}`
    : '/tech/quotations';

  const hasDiagnosis = Boolean(srDetail?.diagnosticFindings && srDetail.diagnosticFindings.trim().length > 0);
  const hasScope = Boolean(srDetail?.recommendedScope && srDetail.recommendedScope.trim().length > 0);
  const isStarted = Boolean(srDetail && !isServiceRequestPendingReview(srDetail.status) && !isServiceRequestCancelled(srDetail.status));
  const isJobReadyForInvoice = isStarted && hasDiagnosis && hasScope;

  return (
    <div className="space-y-4 sm:space-y-5 max-w-5xl mx-auto font-sans pb-12">
      <Breadcrumbs
        items={[
          { label: 'Field Operations', path: '/tech/jobs' },
          { label: 'Commercial Quotations', path: '/tech/quotations' },
          { label: isNew ? 'New Proposal' : existingQuotation?.quotationNumber || `QT #${quotationId}` },
        ]}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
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
              <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                {isNew ? 'NEW PROPOSAL' : existingQuotation?.quotationNumber}
              </span>
              {!isNew && isAlreadyInvoiced && (
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                  ✓ Invoiced
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
              {isNew ? 'Create Commercial Repair Proposal' : `Proposal Details (${existingQuotation?.status})`}
            </h1>
          </div>
        </div>

        {!isNew && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </button>
          </div>
        )}
      </div>

      {/* Commercial Traceability Chain Bar (Compact) */}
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

      {/* COMPACT CONTEXT & ACTION STRIP (Existing Quotation) */}
      {!isNew && existingQuotation && srDetail && (
        <div className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
          isAlreadyInvoiced
            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
            : 'bg-slate-900 text-white border-slate-800'
        }`}>
          <div className="flex items-center space-x-2.5">
            <div className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold shrink-0 ${
              isAlreadyInvoiced ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-800 text-[#df9f4b]'
            }`}>
              {isAlreadyInvoiced ? <CheckCircle2 className="h-4 w-4" /> : <Wrench className="h-4 w-4" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono font-bold">{srDetail.referenceCode}</span>
                <span className="text-slate-400 font-bold">• {srDetail.companyName || srDetail.customerName}</span>
              </div>
              <p className={`text-[11px] mt-0.5 ${isAlreadyInvoiced ? 'text-emerald-800' : 'text-slate-400'}`}>
                {isAlreadyInvoiced
                  ? `Final Tax Invoice issued #${linkedInvoice?.invoiceNumber || ''}. Work order completed.`
                  : 'Ready to convert this proposal into final commercial invoice.'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 self-start sm:self-auto shrink-0">
            <Link
              to={`/tech/jobs/${srDetail.id}`}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs inline-flex items-center space-x-1 transition-colors ${
                isAlreadyInvoiced
                  ? 'bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                  : 'bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <span>Open Job</span>
              <ExternalLink className="h-3 w-3" />
            </Link>

            {!isAlreadyInvoiced && isJobReadyForInvoice && (
              <button
                type="button"
                onClick={() => setCompleteInvoiceOpen(true)}
                className="px-4 py-1.5 rounded-lg bg-[#00875A] hover:bg-[#007048] text-white font-black text-xs uppercase tracking-wider flex items-center space-x-1.5 shadow-sm active:scale-98 cursor-pointer"
              >
                <Receipt className="h-3.5 w-3.5" />
                <span>CREATE FINAL INVOICE & COMPLETE JOB</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* FORM: LINE ITEMS & COMMERCIAL TERMS */}
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        {/* Service Request Selector (ONLY on New Proposal) */}
        {isNew && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Linked Service Request Ticket *
            </label>
            <select
              required
              value={selectedServiceRequestId}
              onChange={(e) => setSelectedServiceRequestId(Number(e.target.value))}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            >
              <option value="0">-- Select Active Service Ticket --</option>
              {(serviceRequests || []).map((sr) => (
                <option key={sr.id} value={sr.id}>
                  {sr.referenceCode} — {sr.companyName || sr.customerName} ({sr.equipmentType || 'Machinery'} - {sr.problemDescription?.substring(0, 40)}...)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Spare Parts & Consumables Table */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center space-x-2">
              <Package className="h-4 w-4 text-[#df9f4b]" />
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Spare Parts & Consumables
              </h2>
            </div>
            <span className="text-xs font-mono font-bold text-slate-800">
              Parts Subtotal: {partsSubtotal.toFixed(2)} AED
            </span>
          </div>

          {/* Search & Add Parts Toolbar */}
          <div className="flex flex-col sm:flex-row gap-2 relative">
            <div className="relative flex-1">
              <input
                type="text"
                value={partSearch}
                onFocus={() => setPartDropdownOpen(true)}
                onChange={(e) => {
                  setPartSearch(e.target.value);
                  setPartDropdownOpen(true);
                }}
                placeholder="Search catalog by part name or part number..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-slate-900"
              />
              {partDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-20 max-h-48 overflow-y-auto divide-y divide-slate-100 text-xs">
                  {filteredCatalogParts.length === 0 ? (
                    <div className="p-3 text-center text-slate-400">No parts found matching "{partSearch}"</div>
                  ) : (
                    filteredCatalogParts.map((part) => (
                      <button
                        key={part.id}
                        type="button"
                        onClick={() => handleAddCatalogPart(part)}
                        className="w-full p-2.5 text-left hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900">{part.partName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {part.partNumber} • Stock: {part.stockQuantity}
                          </div>
                        </div>
                        <span className="font-mono font-bold text-emerald-700">
                          {(part.defaultSellingPriceAed || 0).toFixed(2)} AED
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddCustomPart}
              className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center space-x-1 border border-slate-200 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Custom Part</span>
            </button>
          </div>

          {/* Parts Line Items */}
          {parts.length === 0 ? (
            <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-lg text-center text-slate-400 text-xs">
              No parts added yet. Search catalog or click Custom Part above.
            </div>
          ) : (
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 overflow-hidden text-xs">
              {parts.map((p) => (
                <div key={p.id} className="p-2.5 sm:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white">
                  <div className="flex-1 min-w-0">
                    {p.isCustom ? (
                      <input
                        type="text"
                        placeholder="Custom Part Description..."
                        value={p.itemDescription}
                        onChange={(e) => handleUpdatePart(p.id, 'itemDescription', e.target.value)}
                        className="w-full px-2.5 py-1 border border-slate-300 rounded font-bold text-xs text-slate-900"
                        required
                      />
                    ) : (
                      <div>
                        <span className="font-bold text-slate-900 block">{p.itemDescription}</span>
                        {p.partNumber && <span className="text-[10px] text-slate-400 font-mono">{p.partNumber}</span>}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <div className="flex items-center space-x-1">
                      <span className="text-[10px] text-slate-400 uppercase">Qty:</span>
                      <input
                        type="number"
                        min="1"
                        value={p.quantity}
                        onChange={(e) => handleUpdatePart(p.id, 'quantity', Math.max(1, Number(e.target.value)))}
                        className="w-14 px-2 py-1 border border-slate-300 rounded text-center font-mono font-bold text-xs"
                      />
                    </div>

                    <div className="flex items-center space-x-1">
                      <span className="text-[10px] text-slate-400 uppercase">Price:</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={p.unitPrice}
                        onChange={(e) => handleUpdatePart(p.id, 'unitPrice', Number(e.target.value))}
                        className="w-20 px-2 py-1 border border-slate-300 rounded font-mono font-bold text-xs text-right"
                      />
                    </div>

                    <div className="font-mono font-bold text-slate-900 w-20 text-right">
                      {((p.quantity || 0) * (p.unitPrice || 0)).toFixed(2)} AED
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemovePart(p.id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Labor & Technical Service Charges */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center space-x-2">
              <Wrench className="h-4 w-4 text-[#df9f4b]" />
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Labor & Technical Service Charges
              </h2>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-xs font-mono font-bold text-slate-800">
                Labor: {laborSubtotal.toFixed(2)} AED
              </span>
              <button
                type="button"
                onClick={handleOpenAddLabor}
                className="px-2.5 py-1 rounded-md bg-slate-900 text-white font-bold text-xs flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>Add Labor</span>
              </button>
            </div>
          </div>

          {laborCharges.length === 0 ? (
            <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-lg text-center text-slate-400 text-xs">
              No technical labor items added. Click Add Labor above.
            </div>
          ) : (
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 overflow-hidden text-xs">
              {laborCharges.map((l, idx) => (
                <div key={l.id} className="p-3 flex items-center justify-between bg-white">
                  <span className="font-bold text-slate-900 flex-1 pr-4">{l.itemDescription}</span>
                  <div className="flex items-center space-x-3 shrink-0">
                    <span className="font-mono font-bold text-slate-900">{l.chargeAmount.toFixed(2)} AED</span>
                    <button
                      type="button"
                      onClick={() => handleOpenEditLabor(idx)}
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveLabor(idx)}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Commercial Terms & Totals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3 text-xs">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Commercial Terms & Notes
            </h3>

            <div>
              <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                Commercial Discount (AED)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(Number(e.target.value))}
                placeholder="0.00"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-xs"
              />
            </div>

            <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <div>
                <span className="font-bold text-slate-900 block text-xs">Apply UAE Standard VAT (5%)</span>
                <span className="text-[10px] text-slate-500">Federal Tax Authority compliance</span>
              </div>
              <input
                type="checkbox"
                checked={isVatApplied}
                onChange={(e) => setIsVatApplied(e.target.checked)}
                className="h-4 w-4 text-[#df9f4b] rounded border-slate-300 focus:ring-[#df9f4b]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                Proposal Notes & Remarks
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Scope conditions, validity notes, lead times..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          {/* Financial Totals Box */}
          <div className="bg-slate-900 text-white rounded-xl p-4 sm:p-5 shadow-md flex flex-col justify-between space-y-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-2">
                Proposal Financial Breakdown
              </span>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-slate-300">
                  <span>Parts Subtotal:</span>
                  <span>{partsSubtotal.toFixed(2)} AED</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Labor Subtotal:</span>
                  <span>{laborSubtotal.toFixed(2)} AED</span>
                </div>
                <div className="flex justify-between text-slate-300 pt-1 border-t border-slate-800">
                  <span>Gross Subtotal:</span>
                  <span className="font-bold">{grossSubtotal.toFixed(2)} AED</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-rose-400">
                    <span>Discount:</span>
                    <span>-{Number(discountAmount).toFixed(2)} AED</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-400">
                  <span>Taxable:</span>
                  <span>{taxableAmount.toFixed(2)} AED</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>UAE VAT (5%):</span>
                  <span>+{vatAmount.toFixed(2)} AED</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-300">
                PROPOSAL TOTAL
              </span>
              <span className="text-xl font-black text-[#df9f4b] font-mono">
                {grandTotal.toFixed(2)} AED
              </span>
            </div>
          </div>
        </div>

        {/* Execution Actions */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <button
            type="submit"
            disabled={createMutation.isPending || reviseMutation.isPending}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            <span>{isNew ? 'Create Quotation Proposal' : 'Save Quotation Changes / Revision'}</span>
          </button>
        </div>
      </form>

      {/* LABOR MODAL */}
      {isLaborModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-black text-slate-900">
                {editingLaborIndex !== null ? 'Edit Labor Charge' : 'Add Labor Charge'}
              </h3>
              <button
                type="button"
                onClick={() => setIsLaborModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveLaborItem} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                  Labor Scope / Service Description *
                </label>
                <input
                  type="text"
                  required
                  value={laborDescriptionInput}
                  onChange={(e) => setLaborDescriptionInput(e.target.value)}
                  placeholder="e.g. Inverter calibration, compressor overhaul..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                  Service Charge (AED) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="any"
                  value={laborChargeInput}
                  onChange={(e) => setLaborChargeInput(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-xs"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLaborModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-xs shadow-xs"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CROSS-MODULE PROGRESSIVE COMPLETE AND INVOICE MODAL */}
      {srDetail && (
        <CompleteAndInvoiceModal
          isOpen={completeInvoiceOpen}
          onClose={() => setCompleteInvoiceOpen(false)}
          serviceRequest={srDetail}
          initialQuotation={existingQuotation}
          onSuccess={(res) => setCompletionResultModal(res)}
        />
      )}

      {/* SUCCESS POPUP (Quick Fix Style) */}
      {completionResultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs font-sans animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-center text-slate-900">
            <div className="h-14 w-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <div>
              <h3 className="text-base font-black text-slate-900">
                Service Job Completed Successfully
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Final tax invoice created and work order archived.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-left space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans text-[11px]">Service Ticket:</span>
                <span className="font-bold text-slate-900">{completionResultModal.serviceRequest.referenceCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans text-[11px]">Final Invoice:</span>
                <span className="font-bold text-emerald-700">{completionResultModal.invoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans text-[11px]">Total:</span>
                <span className="font-black text-slate-900">{completionResultModal.invoice.totalAmountAed?.toFixed(2)} AED</span>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <Link
                to={`/tech/invoices/${completionResultModal.invoice.id}`}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors cursor-pointer"
              >
                <Receipt className="h-4 w-4" />
                <span>Open Tax Invoice Workspace</span>
              </Link>

              <button
                type="button"
                onClick={() => setCompletionResultModal(null)}
                className="w-full py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
