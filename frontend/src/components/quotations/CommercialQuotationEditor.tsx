import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useCreateQuotation, useUpdateQuotation } from '../../features/quotations/hooks/useQuotations';
import { useServiceRequests, useServiceRequestDetail } from '../../features/servicerequests/hooks/useServiceRequests';
import { useParts } from '../../features/parts/hooks/useParts';
import { staffService } from '../../services/staffService';
import { useToastStore } from '../../store/useToastStore';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Plus, Trash2, Package, Wrench, Search } from 'lucide-react';
import { QuotationDto, CreateQuotationItemDto } from '../../types/quotation.types';

export interface PartLineItem {
  id: string;
  partId?: number | null;
  itemDescription: string;
  partNumber?: string;
  isCustom?: boolean;
  quantity: number;
  unitPrice: number;
}

export interface LaborLineItem {
  id: string;
  itemDescription: string;
  chargeAmount: number;
}

export interface CommercialQuotationEditorProps {
  quotation?: QuotationDto | null;
  isNew?: boolean;
  initialServiceRequestId?: number;
  rolePrefix?: 'admin' | 'tech';
  returnTo?: string | null;
  onSuccess?: (savedQuotation: QuotationDto) => void;
  onCancel?: () => void;
}

export const CommercialQuotationEditor: React.FC<CommercialQuotationEditorProps> = ({
  quotation,
  isNew = false,
  initialServiceRequestId = 0,
  rolePrefix = 'admin',
  returnTo,
  onSuccess,
  onCancel,
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  const { data: serviceRequests } = useServiceRequests();
  const { data: catalogParts } = useParts();
  const createMutation = useCreateQuotation();
  const updateMutation = useUpdateQuotation();

  // Guard ref for robust quotation state initialization (prevents background refetch overwrites)
  const loadedQuotationIdRef = useRef<number | null>(null);

  // Form State
  const [selectedServiceRequestId, setSelectedServiceRequestId] = useState<number>(
    initialServiceRequestId || quotation?.serviceRequestId || 0
  );
  const { data: srDetail } = useServiceRequestDetail(selectedServiceRequestId || 0);
  const [lastPopulatedSrId, setLastPopulatedSrId] = useState<number | null>(null);

  const [isVatApplied, setIsVatApplied] = useState<boolean>(false);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [scopeSummary, setScopeSummary] = useState<string>('');
  const [paymentTerms, setPaymentTerms] = useState<string>('');
  const [warrantyDuration, setWarrantyDuration] = useState<number>(0);
  const [warrantyUnit, setWarrantyUnit] = useState<string>('');
  const [warrantyDescription, setWarrantyDescription] = useState<string>('');

  // Signatories (Admin role)
  const [preparedByStaffId, setPreparedByStaffId] = useState<number | undefined>();
  const [reviewedByStaffId, setReviewedByStaffId] = useState<number | undefined>();
  const [approvedByStaffId, setApprovedByStaffId] = useState<number | undefined>();
  const [staffList, setStaffList] = useState<any[]>([]);

  // Structured Line items: Separate Spare Parts and Labor Charges
  const [parts, setParts] = useState<PartLineItem[]>([]);
  const [laborCharges, setLaborCharges] = useState<LaborLineItem[]>([]);

  // Parts dropdown quick search state
  const [partSearch, setPartSearch] = useState('');
  const [partDropdownOpen, setPartDropdownOpen] = useState(false);

  // Load Staff for Admin Signatories
  useEffect(() => {
    if (rolePrefix === 'admin') {
      staffService.getAll().then((list) => setStaffList(list || [])).catch(() => {});
    }
  }, [rolePrefix]);

  // Load existing quotation data safely without clobbering in-progress edits
  useEffect(() => {
    if (!isNew && quotation && loadedQuotationIdRef.current !== quotation.id) {
      loadedQuotationIdRef.current = quotation.id;
      setSelectedServiceRequestId(quotation.serviceRequestId ?? 0);
      setIsVatApplied(quotation.isVatApplied ?? false);
      setDiscountAmount(quotation.discountAmountAed || 0);
      setNotes(quotation.notes || '');
      setScopeSummary(quotation.scopeSummary || '');
      setPaymentTerms(quotation.paymentTerms || '');
      setWarrantyDuration(quotation.warrantyDuration || 0);
      setWarrantyUnit(quotation.warrantyUnit || '');
      setWarrantyDescription(quotation.warrantyDescription || '');
      setPreparedByStaffId(quotation.preparedByStaffId);
      setReviewedByStaffId(quotation.reviewedByStaffId);
      setApprovedByStaffId(quotation.approvedByStaffId);

      const parsedParts: PartLineItem[] = [];
      const parsedLabor: LaborLineItem[] = [];

      (quotation.items || []).forEach((item, idx) => {
        const isLabor =
          item.itemType?.toLowerCase() === 'labor' ||
          item.itemType?.toLowerCase() === 'service' ||
          String(item.itemType) === '1' ||
          (item.chargeAmountAed !== null &&
            item.chargeAmountAed !== undefined &&
            (!item.partId || item.partId === 0));

        if (isLabor) {
          parsedLabor.push({
            id: `labor-${item.id || idx}-${Date.now()}`,
            itemDescription: item.itemDescription || '',
            chargeAmount: Number(item.chargeAmountAed ?? item.unitPriceAed ?? item.lineTotalAed ?? 0),
          });
        } else {
          parsedParts.push({
            id: `part-${item.id || idx}-${Date.now()}`,
            partId: item.partId && item.partId > 0 ? item.partId : null,
            itemDescription: item.itemDescription || '',
            partNumber: (item as any).partNumber,
            isCustom: !item.partId || item.partId <= 0,
            quantity: Number(item.quantity) > 0 ? Number(item.quantity) : 1,
            unitPrice: Number(
              item.unitPriceAed ??
                (item.lineTotalAed && item.quantity ? item.lineTotalAed / item.quantity : 0)
            ),
          });
        }
      });

      setParts(parsedParts);
      setLaborCharges(parsedLabor);
    }
  }, [isNew, quotation]);

  // Auto-populate required parts from Service Request when creating new quote if explicitly present
  useEffect(() => {
    if (isNew && srDetail && selectedServiceRequestId !== lastPopulatedSrId) {
      setLastPopulatedSrId(selectedServiceRequestId);

      if (srDetail.requiredParts && srDetail.requiredParts.length > 0 && parts.length === 0) {
        const prefilledParts: PartLineItem[] = srDetail.requiredParts.map((rp, idx) => ({
          id: `sr-part-${idx}-${Date.now()}`,
          partId: rp.partId,
          itemDescription: rp.partName,
          partNumber: rp.partNumber,
          isCustom: !rp.partId || rp.partId <= 0,
          quantity: rp.quantity,
          unitPrice: rp.unitPriceAed || 0,
        }));
        setParts(prefilledParts);
      }
    }
  }, [isNew, srDetail, selectedServiceRequestId, lastPopulatedSrId, parts.length]);

  // Financial Calculations (Authoritative UI Preview)
  const partsSubtotal = useMemo(() => {
    return parts.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
      0
    );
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

  // Handlers for Parts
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

  // Handlers for Labor Charges
  const handleAddLaborRow = () => {
    setLaborCharges((prev) => [
      ...prev,
      {
        id: `labor-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        itemDescription: '',
        chargeAmount: 250,
      },
    ]);
  };

  const handleUpdateLabor = (id: string, field: keyof LaborLineItem, val: any) => {
    setLaborCharges((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: val };
        }
        return item;
      })
    );
  };

  const handleRemoveLabor = (id: string) => {
    setLaborCharges((prev) => prev.filter((item) => item.id !== id));
  };

  // Submit Handler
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

    // Ensure no empty descriptions
    const hasEmptyPart = parts.some((p) => !p.itemDescription.trim());
    if (hasEmptyPart) {
      addToast({
        type: 'error',
        title: 'Part Description Required',
        description: 'Please enter a valid description for all spare parts.',
      });
      return;
    }

    const hasEmptyLabor = laborCharges.some((l) => !l.itemDescription.trim());
    if (hasEmptyLabor) {
      addToast({
        type: 'error',
        title: 'Labor Description Required',
        description: 'Please enter a valid description for all labor line items.',
      });
      return;
    }

    const payloadItems: CreateQuotationItemDto[] = [
      ...parts.map((p) => ({
        partId: p.partId && p.partId > 0 ? p.partId : undefined,
        itemDescription: p.itemDescription.trim(),
        quantity: Math.max(1, Number(p.quantity) || 1),
        unitPriceAed: Math.max(0, Number(p.unitPrice) || 0),
        itemType: 'Part',
      })),
      ...laborCharges.map((l) => ({
        partId: undefined,
        itemDescription: l.itemDescription.trim(),
        quantity: 1,
        unitPriceAed: Math.max(0, Number(l.chargeAmount) || 0),
        chargeAmountAed: Math.max(0, Number(l.chargeAmount) || 0),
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
          discountAmountAed: Math.max(0, Number(discountAmount) || 0),
          notes: notes.trim(),
          paymentTerms: paymentTerms.trim(),
          warrantyDuration: Number(warrantyDuration) > 0 ? Number(warrantyDuration) : 0,
          warrantyUnit: Number(warrantyDuration) > 0 ? (warrantyUnit.trim() || 'Days') : '',
          warrantyDescription: warrantyDescription.trim(),
          scopeSummary: scopeSummary.trim(),
          preparedByStaffId,
          reviewedByStaffId,
          approvedByStaffId,
          items: payloadItems,
        });

        queryClient.invalidateQueries({ queryKey: ['serviceRequest', selectedServiceRequestId] });
        queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
        queryClient.invalidateQueries({ queryKey: ['quotations'] });
        queryClient.invalidateQueries({ queryKey: ['parts'] });

        addToast({
          type: 'success',
          title: 'Quotation Created',
          description: `Proposal #${newQuote.quotationNumber} created successfully.`,
        });

        if (onSuccess) {
          onSuccess(newQuote);
        } else if (returnTo === 'job') {
          navigate(`/${rolePrefix}/jobs/${selectedServiceRequestId}`);
        } else {
          navigate(`/${rolePrefix}/quotations/${newQuote.id}`);
        }
      } else if (quotation) {
        const updated = await updateMutation.mutateAsync({
          id: quotation.id,
          data: {
            serviceRequestId: selectedServiceRequestId,
            isVatApplied,
            vatRate: isVatApplied ? 5.0 : 0.0,
            discountAmountAed: Math.max(0, Number(discountAmount) || 0),
            notes: notes.trim(),
            paymentTerms: paymentTerms.trim(),
            warrantyDuration: Number(warrantyDuration) > 0 ? Number(warrantyDuration) : 0,
            warrantyUnit: Number(warrantyDuration) > 0 ? (warrantyUnit.trim() || 'Days') : '',
            warrantyDescription: warrantyDescription.trim(),
            scopeSummary: scopeSummary.trim(),
            preparedByStaffId,
            reviewedByStaffId,
            approvedByStaffId,
            items: payloadItems,
          },
        });

        queryClient.invalidateQueries({ queryKey: ['serviceRequest', selectedServiceRequestId] });
        queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
        queryClient.invalidateQueries({ queryKey: ['quotations'] });
        queryClient.invalidateQueries({ queryKey: ['quotations', quotation.id] });
        queryClient.invalidateQueries({ queryKey: ['parts'] });

        loadedQuotationIdRef.current = updated.id;

        if (onSuccess) {
          onSuccess(updated);
        } else if (returnTo === 'job') {
          navigate(`/${rolePrefix}/jobs/${selectedServiceRequestId}`);
        } else {
          navigate(`/${rolePrefix}/quotations/${updated.id}`);
        }
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to save commercial proposal.';
      addToast({
        type: 'error',
        title: 'Save Failed',
        description: msg,
      });
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Service Request Selector (ONLY on New Proposal) */}
      {isNew && (
        <Card className="border-slate-200 shadow-xs bg-white">
          <CardHeader className="pb-3">
            <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Linked Service Request Ticket *
            </CardTitle>
          </CardHeader>
          <CardContent>
            <select
              required
              value={selectedServiceRequestId}
              onChange={(e) => setSelectedServiceRequestId(Number(e.target.value))}
              className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            >
              <option value="0">-- Select Active Service Ticket --</option>
              {(serviceRequests || []).map((sr) => (
                <option key={sr.id} value={sr.id}>
                  {sr.referenceCode} — {sr.companyName || sr.customerName} ({sr.equipmentType || 'Machinery'} - {sr.problemDescription?.substring(0, 40)}...)
                </option>
              ))}
            </select>
          </CardContent>
        </Card>
      )}

      {/* SECTION 1: SPARE PARTS & HARDWARE ALLOCATION */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3">
          <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
            <Package className="h-4 w-4 text-amber-500 shrink-0" />
            <span>Spare Parts & Hardware Items ({parts.length})</span>
          </CardTitle>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => setPartDropdownOpen(!partDropdownOpen)}
                className="w-full sm:w-auto justify-center text-xs font-semibold text-slate-700 border-slate-300 py-2 sm:py-1 px-3 whitespace-nowrap shadow-2xs"
              >
                <Plus className="h-3.5 w-3.5 mr-1 text-amber-600 shrink-0" /> Add Catalog Part
              </Button>

              {/* Quick Search Popover Dropdown */}
              {partDropdownOpen && (
                <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-[calc(100vw-2.5rem)] max-w-sm sm:w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-2.5 space-y-2">
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      autoFocus
                      placeholder="Search parts catalog by name / SKU..."
                      value={partSearch}
                      onChange={(e) => setPartSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  <div className="max-h-48 overflow-y-auto space-y-1 divide-y divide-slate-100">
                    {filteredCatalogParts.length > 0 ? (
                      filteredCatalogParts.map((part) => (
                        <button
                          key={part.id}
                          type="button"
                          onClick={() => handleAddCatalogPart(part)}
                          className="w-full text-left p-2 hover:bg-amber-50/60 rounded-lg transition-colors flex justify-between items-center group cursor-pointer"
                        >
                          <div className="min-w-0 pr-2">
                            <p className="text-xs font-bold text-slate-900 truncate group-hover:text-amber-900">
                              {part.partName}
                            </p>
                            <p className="text-[10px] text-slate-500 font-mono">
                              SKU: {part.partNumber} • Stock: {part.stockQuantity}
                            </p>
                          </div>
                          <span className="text-xs font-bold text-slate-900 font-mono shrink-0">
                            {part.defaultSellingPriceAed?.toFixed(2) || '0.00'} AED
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 p-2 text-center">No matching catalog parts found.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={handleAddCustomPart}
              className="flex-1 sm:flex-none justify-center text-xs font-semibold text-slate-700 border-slate-300 py-2 sm:py-1 px-3 whitespace-nowrap shadow-2xs"
            >
              <Plus className="h-3.5 w-3.5 mr-1 text-slate-600 shrink-0" /> Custom Part
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {parts.length === 0 ? (
            <div className="p-6 sm:p-8 text-center bg-slate-50/50 rounded-b-xl">
              <p className="text-xs text-slate-500 font-medium">No spare parts added to this commercial proposal.</p>
              <p className="text-[11px] text-slate-400 mt-1">Use the buttons above to add OEM catalog parts or custom fabrications.</p>
            </div>
          ) : (
            <>
              {/* Mobile View: Dedicated Line Item Cards (< sm) */}
              <div className="block sm:hidden space-y-3 p-3.5 bg-slate-50/50">
                {parts.map((p, idx) => {
                  const lineTotal = (Number(p.quantity) || 0) * (Number(p.unitPrice) || 0);
                  return (
                    <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-[11px] font-black font-mono tracking-wider text-slate-500 uppercase">
                          PART #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemovePart(p.id)}
                          className="p-1.5 -mr-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title={`Remove Part #${idx + 1}`}
                          aria-label={`Remove Part #${idx + 1}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                          {p.isCustom ? 'Custom Part Description *' : 'Catalog Spare Part'}
                        </label>
                        {p.isCustom ? (
                          <input
                            type="text"
                            required
                            placeholder="Enter custom part description..."
                            value={p.itemDescription}
                            onChange={(e) => handleUpdatePart(p.id, 'itemDescription', e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 bg-amber-50/20 font-sans text-slate-900 placeholder:text-slate-400"
                          />
                        ) : (
                          <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                            <p className="text-xs font-bold text-slate-900">{p.itemDescription}</p>
                            {p.partNumber && (
                              <p className="text-[10px] font-mono text-slate-500 mt-0.5">SKU: {p.partNumber}</p>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Quantity</label>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={p.quantity}
                            onChange={(e) => handleUpdatePart(p.id, 'quantity', Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-full px-3 py-2 text-center font-mono text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Unit Price (AED)</label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={p.unitPrice}
                            onChange={(e) => handleUpdatePart(p.id, 'unitPrice', Math.max(0, parseFloat(e.target.value) || 0))}
                            className="w-full px-3 py-2 text-right font-mono text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 bg-white"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-xs">
                        <span className="text-slate-500 font-medium">Line Total:</span>
                        <span className="font-bold font-mono text-slate-900">
                          {lineTotal.toFixed(2)} AED
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop View: Full Data Table (>= sm) */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-y border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-2.5 px-3 w-10 text-center">#</th>
                      <th className="py-2.5 px-3 min-w-[180px]">Item Description / SKU</th>
                      <th className="py-2.5 px-3 w-24 text-center">Quantity</th>
                      <th className="py-2.5 px-3 w-32 text-right">Unit Price (AED)</th>
                      <th className="py-2.5 px-3 w-32 text-right">Line Total (AED)</th>
                      <th className="py-2.5 px-3 w-12 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {parts.map((p, idx) => {
                      const lineTotal = (Number(p.quantity) || 0) * (Number(p.unitPrice) || 0);
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-2.5 px-3 text-center text-slate-400 font-sans">{idx + 1}</td>
                          <td className="py-2.5 px-3 font-sans font-medium text-slate-800">
                            {p.isCustom ? (
                              <input
                                type="text"
                                required
                                placeholder="Enter custom part description..."
                                value={p.itemDescription}
                                onChange={(e) => handleUpdatePart(p.id, 'itemDescription', e.target.value)}
                                className="w-full px-2.5 py-1 text-xs border border-amber-300 rounded-md focus:outline-none focus:ring-1 focus:ring-amber-500 bg-amber-50/20 font-sans"
                              />
                            ) : (
                              <div>
                                <span>{p.itemDescription}</span>
                                {p.partNumber && (
                                  <span className="ml-1.5 text-[10px] font-mono text-slate-400">
                                    [{p.partNumber}]
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={p.quantity}
                              onChange={(e) => handleUpdatePart(p.id, 'quantity', Math.max(1, parseInt(e.target.value) || 1))}
                              className="w-20 px-2 py-1 text-center font-mono text-xs border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-900 bg-white"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={p.unitPrice}
                              onChange={(e) => handleUpdatePart(p.id, 'unitPrice', Math.max(0, parseFloat(e.target.value) || 0))}
                              className="w-28 px-2 py-1 text-right font-mono text-xs border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-900 bg-white"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                            {lineTotal.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemovePart(p.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                              title="Remove line item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* SECTION 2: LABOR & TECHNICAL SERVICES */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3">
          <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
            <Wrench className="h-4 w-4 text-blue-600 shrink-0" />
            <span>Labor & Technical Services ({laborCharges.length})</span>
          </CardTitle>
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={handleAddLaborRow}
            className="w-full sm:w-auto justify-center text-xs font-semibold text-slate-700 border-slate-300 py-2 sm:py-1 px-3 whitespace-nowrap shadow-2xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1 text-blue-600 shrink-0" /> Add Labor / Service
          </Button>
        </CardHeader>

        <CardContent className="p-0">
          {laborCharges.length === 0 ? (
            <div className="p-6 sm:p-8 text-center bg-slate-50/50 rounded-b-xl">
              <p className="text-xs text-slate-500 font-medium">No labor charges specified for this quotation.</p>
              <p className="text-[11px] text-slate-400 mt-1">Click above to add on-site diagnostic, calibration, or overhaul labor charges.</p>
            </div>
          ) : (
            <>
              {/* Mobile View: Dedicated Service Cards (< sm) */}
              <div className="block sm:hidden space-y-3 p-3.5 bg-slate-50/50">
                {laborCharges.map((l, idx) => (
                  <div key={l.id} className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-[11px] font-black font-mono tracking-wider text-slate-500 uppercase">
                        SERVICE #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveLabor(l.id)}
                        className="p-1.5 -mr-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title={`Remove Service #${idx + 1}`}
                        aria-label={`Remove Service #${idx + 1}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Scope of Work / Service Description *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Complete hydraulic overhaul & dynamic load calibration..."
                        value={l.itemDescription}
                        onChange={(e) => handleUpdateLabor(l.id, 'itemDescription', e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 bg-white font-sans text-slate-900 placeholder:text-slate-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Service Charge (AED) *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold font-mono text-slate-400">
                          AED
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          value={l.chargeAmount}
                          onChange={(e) => handleUpdateLabor(l.id, 'chargeAmount', Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full pl-12 pr-3 py-2 font-mono text-xs font-bold text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop View: Full Data Table (>= sm) */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full min-w-[500px] text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-y border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-2.5 px-3 w-10 text-center">#</th>
                      <th className="py-2.5 px-3 min-w-[200px]">Scope of Work / Service Description</th>
                      <th className="py-2.5 px-3 w-36 text-right">Service Charge (AED)</th>
                      <th className="py-2.5 px-3 w-12 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {laborCharges.map((l, idx) => (
                      <tr key={l.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-2.5 px-3 text-center text-slate-400 font-sans">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-sans font-medium text-slate-800">
                          <input
                            type="text"
                            required
                            placeholder="e.g., Complete hydraulic overhaul & dynamic load calibration..."
                            value={l.itemDescription}
                            onChange={(e) => handleUpdateLabor(l.id, 'itemDescription', e.target.value)}
                            className="w-full px-2.5 py-1 text-xs border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-900 bg-white font-sans"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            value={l.chargeAmount}
                            onChange={(e) => handleUpdateLabor(l.id, 'chargeAmount', Math.max(0, parseFloat(e.target.value) || 0))}
                            className="w-32 px-2 py-1 text-right font-mono text-xs border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-900 bg-white font-bold text-slate-900"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveLabor(l.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                            title="Remove labor charge"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* SECTION 3: COMMERCIAL CONTROLS & TOTALS RECALCULATION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        {/* Left Column: Scope & Proposal Notes */}
        <Card className="border-slate-200 shadow-xs bg-white space-y-4 p-4 sm:p-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Scope of Work Summary
            </label>
            <textarea
              rows={2}
              placeholder="Executive summary of technical work and service scope..."
              value={scopeSummary}
              onChange={(e) => setScopeSummary(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 bg-white font-sans"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Proposal Terms & Notes
            </label>
            <textarea
              rows={3}
              placeholder="Special customer instructions, delivery timelines, or commercial terms..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 bg-white font-sans"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Payment Terms</label>
              <input
                type="text"
                placeholder="e.g. 30 Days Credit / Immediate"
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full px-2.5 py-2 sm:py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-900 bg-white font-medium"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Warranty Period</label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  min="0"
                  value={warrantyDuration}
                  onChange={(e) => setWarrantyDuration(parseInt(e.target.value) || 0)}
                  className="w-20 px-2.5 py-2 sm:py-1.5 text-xs font-mono text-center border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-900 bg-white"
                />
                <input
                  type="text"
                  placeholder="Days / Months"
                  value={warrantyUnit}
                  onChange={(e) => setWarrantyUnit(e.target.value)}
                  className="flex-1 px-2.5 py-2 sm:py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-900 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Admin Signatory Controls */}
          {rolePrefix === 'admin' && staffList.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100 text-[11px]">
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Prepared By</label>
                <select
                  value={preparedByStaffId || ''}
                  onChange={(e) => setPreparedByStaffId(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-2 py-1.5 text-[11px] border border-slate-300 rounded bg-white"
                >
                  <option value="">-- Default --</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1">Reviewed By</label>
                <select
                  value={reviewedByStaffId || ''}
                  onChange={(e) => setReviewedByStaffId(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-2 py-1.5 text-[11px] border border-slate-300 rounded bg-white"
                >
                  <option value="">-- Default --</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1">Approved By</label>
                <select
                  value={approvedByStaffId || ''}
                  onChange={(e) => setApprovedByStaffId(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-2 py-1.5 text-[11px] border border-slate-300 rounded bg-white"
                >
                  <option value="">-- Default --</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </Card>

        {/* Right Column: Financial Breakdown & Live Totals */}
        <Card className="border-slate-200 shadow-xs bg-slate-50/70 p-4 sm:p-5 space-y-3 font-mono text-xs flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex justify-between items-center text-slate-600 font-sans">
              <span>Spare Parts Subtotal:</span>
              <span className="font-bold text-slate-900 font-mono">{partsSubtotal.toFixed(2)} AED</span>
            </div>

            <div className="flex justify-between items-center text-slate-600 font-sans">
              <span>Labor & Services Subtotal:</span>
              <span className="font-bold text-slate-900 font-mono">{laborSubtotal.toFixed(2)} AED</span>
            </div>

            <div className="flex justify-between items-center text-slate-700 font-sans pt-1 border-t border-slate-200">
              <span className="font-semibold">Gross Subtotal:</span>
              <span className="font-bold text-slate-900 font-mono">{grossSubtotal.toFixed(2)} AED</span>
            </div>

            {/* Commercial Discount Input */}
            <div className="flex flex-wrap sm:flex-nowrap justify-between items-center gap-1.5 text-rose-600 font-sans">
              <span className="font-medium">Commercial Discount (AED):</span>
              <div className="flex items-center space-x-1">
                <span>-</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-28 px-2 py-1 text-right font-mono text-xs border border-rose-200 bg-white rounded-md text-rose-600 font-bold focus:ring-1 focus:ring-rose-500"
                />
              </div>
            </div>

            <div className="flex justify-between items-center text-slate-700 font-sans">
              <span>Taxable Subtotal:</span>
              <span className="font-bold text-slate-900 font-mono">{taxableAmount.toFixed(2)} AED</span>
            </div>

            {/* UAE 5% VAT Toggle */}
            <div className="flex justify-between items-center text-slate-700 font-sans pt-1 border-t border-slate-200">
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isVatApplied}
                  onChange={(e) => setIsVatApplied(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span className="text-xs font-semibold">Apply UAE VAT (5%)</span>
              </label>
              <span className="font-bold text-slate-900 font-mono">
                {isVatApplied ? `+${vatAmount.toFixed(2)}` : '0.00'} AED
              </span>
            </div>
          </div>

          {/* Grand Total Banner */}
          <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col xs:flex-row justify-between items-start xs:items-center gap-2 shadow-inner mt-3">
            <span className="text-xs font-bold uppercase tracking-wider font-sans">GRAND TOTAL (AED):</span>
            <span className="text-xl font-black text-amber-400 font-mono">{grandTotal.toFixed(2)} AED</span>
          </div>
        </Card>
      </div>

      {/* SECTION 4: ACTIONS BAR */}
      <div className="flex flex-col-reverse sm:flex-row justify-end items-stretch sm:items-center gap-2.5 sm:space-x-3 pt-3 border-t border-slate-200">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSaving}
            className="w-full sm:w-auto justify-center py-2.5 sm:py-2 text-xs sm:text-sm font-semibold"
          >
            Cancel / Back to Preview
          </Button>
        )}
        <Button
          type="submit"
          disabled={isSaving}
          className="w-full sm:w-auto justify-center bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 sm:py-2 px-6 text-xs sm:text-sm shadow-xs cursor-pointer"
        >
          {isSaving
            ? 'Saving Commercial Proposal...'
            : isNew
            ? 'Create Commercial Quotation'
            : 'Save & Apply Commercial Revision'}
        </Button>
      </div>
    </form>
  );
};

export default CommercialQuotationEditor;
