import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useQuotationDetail, useCreateQuotation, useReviseQuotation } from '../../features/quotations/hooks/useQuotations';
import { useServiceRequests, useServiceRequestDetail } from '../../features/servicerequests/hooks/useServiceRequests';
import { useParts } from '../../features/parts/hooks/useParts';
import { quotationService } from '../../services/quotationService';
import { useToastStore } from '../../store/useToastStore';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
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

  // Financial calculations
  const sparePartsSubtotal = useMemo(() => {
    return parts.reduce((sum, p) => sum + (Number(p.quantity) || 0) * (Number(p.unitPrice) || 0), 0);
  }, [parts]);

  const laborChargesSubtotal = useMemo(() => {
    return laborCharges.reduce((sum, l) => sum + (Number(l.chargeAmount) || 0), 0);
  }, [laborCharges]);

  const grossSubtotal = useMemo(() => {
    return sparePartsSubtotal + laborChargesSubtotal;
  }, [sparePartsSubtotal, laborChargesSubtotal]);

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

  const handleAddCatalogPart = (part: any) => {
    setParts([
      ...parts,
      {
        id: `cat-${part.id}-${Date.now()}`,
        partId: part.id,
        partNumber: part.partNumber,
        itemDescription: `${part.partName} (${part.partNumber})`,
        quantity: 1,
        unitPrice: Number(part.defaultSellingPriceAed || 0),
        isCustom: false,
      },
    ]);
    setPartSearch('');
    setPartDropdownOpen(false);
  };

  const handleRemovePart = (index: number) => {
    setParts(parts.filter((_, idx) => idx !== index));
  };

  const handlePartChange = (index: number, field: keyof PartLineItem, value: any) => {
    setParts(parts.map((p, idx) => (idx === index ? { ...p, [field]: value } : p)));
  };

  // Open Labor Modal
  const handleOpenAddLaborModal = () => {
    setEditingLaborIndex(null);
    setLaborDescriptionInput('');
    setLaborChargeInput('');
    setIsLaborModalOpen(true);
  };

  const handleOpenEditLaborModal = (index: number) => {
    setEditingLaborIndex(index);
    setLaborDescriptionInput(laborCharges[index].itemDescription);
    setLaborChargeInput(laborCharges[index].chargeAmount.toString());
    setIsLaborModalOpen(true);
  };

  const handleSaveLaborCharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!laborDescriptionInput.trim()) {
      addToast({ type: 'error', title: 'Missing Description', description: 'Please enter a description for the labor/service charge.' });
      return;
    }
    const charge = Number(laborChargeInput);
    if (isNaN(charge) || charge < 0) {
      addToast({ type: 'error', title: 'Invalid Amount', description: 'Please enter a valid labor/service charge amount.' });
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

  if (!isNew && isLoadingQuotation) {
    return <div className="py-20 text-center text-slate-400 text-xs font-medium">Loading quotation proposal...</div>;
  }

  const backLink = returnTo === 'job' || (isNew && selectedServiceRequestId)
    ? `/tech/jobs/${selectedServiceRequestId || searchParams.get('serviceRequestId')}`
    : '/tech/quotations';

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
            <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
              {isNew ? 'NEW QUOTATION PROPOSAL' : existingQuotation?.quotationNumber}
            </span>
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
        </div>

        {/* SECTION 1: SPARE PARTS (CATALOG & CUSTOM / EXTERNAL) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Package className="h-4 w-4 text-[#E09C47]" />
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Replacement Spare Parts (Catalog & Custom)
              </h2>
            </div>
            <span className="text-xs font-bold text-slate-500 font-mono">
              Parts Subtotal: <strong className="text-slate-900">{sparePartsSubtotal.toFixed(2)} AED</strong>
            </span>
          </div>

          {/* Catalog Spare Parts Search / Quick Picker */}
          <div className="relative">
            <input
              type="text"
              value={partSearch}
              onFocus={() => setPartDropdownOpen(true)}
              onChange={(e) => {
                setPartSearch(e.target.value);
                setPartDropdownOpen(true);
              }}
              placeholder="Search master catalog to add replacement spare parts..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
            />

            {partDropdownOpen && (
              <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl z-30 max-h-52 overflow-y-auto divide-y divide-slate-100">
                {filteredCatalog.length === 0 ? (
                  <div className="p-3 text-center text-xs text-slate-400">No matching parts in catalog.</div>
                ) : (
                  filteredCatalog.map((part) => (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => handleAddCatalogPart(part)}
                      className="w-full p-2.5 text-left hover:bg-slate-50 flex items-center justify-between transition-colors text-xs"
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
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-xs"
              >
                <Plus className="h-3.5 w-3.5 text-[#E09C47]" />
                <span>Add Labor</span>
              </button>
            </div>
          </div>

          {/* Labor Charges Table */}
          {laborCharges.length === 0 ? (
            <div className="p-4 text-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-400">
              No labor or service charges added yet. Click <strong className="text-slate-700">+ Add Labor</strong> to enter a service charge.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Service / Labor Description</th>
                    <th className="py-2.5 px-3 text-right w-36">Labor / Service Charge (AED)</th>
                    <th className="py-2.5 px-2 text-center w-20">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white font-medium">
                  {laborCharges.map((item, idx) => (
                    <tr key={item.id || idx} className={idx % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'}>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {item.itemDescription}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                        {item.chargeAmount.toFixed(2)} AED
                      </td>
                      <td className="py-2.5 px-2 text-center space-x-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEditLaborModal(idx)}
                          className="p-1 text-slate-500 hover:text-slate-900 transition-colors"
                          title="Edit labor charge"
                        >
                          <Edit2 className="h-3.5 w-3.5 inline" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveLabor(idx)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Remove labor charge"
                        >
                          <Trash2 className="h-3.5 w-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* SECTION 3: COMMERCIAL TERMS & FINANCIAL TOTALS BREAKDOWN */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Commercial Discount (AED)
              </label>
              <input
                type="number"
                min="0"
                max={grossSubtotal}
                value={discountAmount}
                onChange={(e) => setDiscountAmount(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-rose-600 font-mono focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <span className="text-xs font-bold text-slate-700">Apply UAE VAT (5.00%)</span>
              <input
                type="checkbox"
                checked={isVatApplied}
                onChange={(e) => setIsVatApplied(e.target.checked)}
                className="h-4 w-4 rounded bg-white border-slate-300 text-[#E09C47] focus:ring-[#E09C47]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Technical Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. 90-day OEM commercial parts warranty included"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>

          {/* Structured Financial Breakdown Card */}
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 text-white flex flex-col justify-between space-y-4 shadow-xs">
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

        {/* Submit Button */}
        {isNew && (
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full py-4 rounded-xl bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold text-sm uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-md active:scale-98"
          >
            <FileText className="h-4 w-4 fill-current text-white" />
            <span>{createMutation.isPending ? 'Submitting Quotation...' : 'Issue Commercial Quotation'}</span>
          </button>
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
    </div>
  );
}
