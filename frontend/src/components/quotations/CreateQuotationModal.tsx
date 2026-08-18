import React, { useState, useEffect, useMemo } from 'react';
import {
  useEligibleServiceRequestsForQuotation,
  useCreateQuotation
} from '../../features/quotations/hooks/useQuotations';
import { useServiceRequestDetail } from '../../features/servicerequests/hooks/useServiceRequests';
import { useParts } from '../../features/parts/hooks/useParts';
import { ServiceRequestDto } from '../../types/serviceRequest.types';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import {
  Plus,
  Trash2,
  User,
  Phone,
  MapPin,
  Wrench,
  AlertCircle,
  Loader2,
  Package,
  X
} from 'lucide-react';

interface CreateQuotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedServiceRequestId?: number;
  onSuccess?: (quotationId: number) => void;
}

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

export const CreateQuotationModal: React.FC<CreateQuotationModalProps> = ({
  isOpen,
  onClose,
  preselectedServiceRequestId,
  onSuccess,
}) => {
  const { data: eligibleRequests, isLoading: loadingRequests } = useEligibleServiceRequestsForQuotation();
  const { data: catalogParts } = useParts();
  const createMutation = useCreateQuotation();

  const [selectedRequestId, setSelectedRequestId] = useState<number | ''>(preselectedServiceRequestId || '');
  const { data: srDetail } = useServiceRequestDetail(selectedRequestId ? Number(selectedRequestId) : 0);

  const [discountAmountAed, setDiscountAmountAed] = useState<number>(0);
  const [isVatApplied, setIsVatApplied] = useState<boolean>(true);
  const [validityDays, setValidityDays] = useState<number>(30);
  const [paymentTerms, setPaymentTerms] = useState<string>('Net 30 Days');
  const [scopeSummary, setScopeSummary] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [lastPopulatedSrId, setLastPopulatedSrId] = useState<number | null>(null);

  // Dual-section line items
  const [parts, setParts] = useState<PartLineItem[]>([]);
  const [laborCharges, setLaborCharges] = useState<LaborLineItem[]>([]);

  // Parts search dropdown
  const [partSearch, setPartSearch] = useState('');
  const [partDropdownOpen, setPartDropdownOpen] = useState(false);

  // Inline Labor Add State
  const [isAddingLabor, setIsAddingLabor] = useState(false);
  const [newLaborDesc, setNewLaborDesc] = useState('');
  const [newLaborAmount, setNewLaborAmount] = useState('');

  useEffect(() => {
    if (preselectedServiceRequestId) {
      setSelectedRequestId(preselectedServiceRequestId);
    } else if (eligibleRequests && eligibleRequests.length > 0 && selectedRequestId === '') {
      setSelectedRequestId(eligibleRequests[0].id);
    }
  }, [preselectedServiceRequestId, eligibleRequests, selectedRequestId]);

  const selectedSr: ServiceRequestDto | undefined = eligibleRequests?.find(
    (sr) => sr.id === Number(selectedRequestId)
  );

  useEffect(() => {
    if (!isOpen) {
      setLastPopulatedSrId(null);
      return;
    }

    const effectiveSr = srDetail || selectedSr;
    if (effectiveSr && effectiveSr.id === Number(selectedRequestId) && lastPopulatedSrId !== effectiveSr.id) {
      setLastPopulatedSrId(effectiveSr.id);

      const autoScope = effectiveSr.recommendedScope || effectiveSr.diagnosticFindings || effectiveSr.problemDescription;
      if (autoScope) setScopeSummary(autoScope);

      const newParts: PartLineItem[] = [];

      // Pre-populate attached spare parts (both Catalog and Custom)
      if (effectiveSr.requiredParts && effectiveSr.requiredParts.length > 0) {
        effectiveSr.requiredParts.forEach((p, idx) => {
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
      // Labor is entered manually via + Add Labor Charge
      setLaborCharges([]);
    }
  }, [isOpen, selectedRequestId, srDetail, selectedSr, lastPopulatedSrId]);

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
    return Math.max(0, grossSubtotal - Number(discountAmountAed || 0));
  }, [grossSubtotal, discountAmountAed]);

  const vatAmount = useMemo(() => {
    return isVatApplied ? Math.round(taxableSubtotal * 0.05 * 100) / 100 : 0;
  }, [taxableSubtotal, isVatApplied]);

  const formTotal = useMemo(() => {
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

  const handleAddLaborSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLaborDesc.trim()) return;
    const amount = Number(newLaborAmount);
    if (isNaN(amount) || amount < 0) return;

    setLaborCharges([
      ...laborCharges,
      {
        id: `labor-${Date.now()}`,
        itemDescription: newLaborDesc.trim(),
        chargeAmount: amount,
      },
    ]);

    setNewLaborDesc('');
    setNewLaborAmount('');
    setIsAddingLabor(false);
  };

  const handleRemoveLabor = (index: number) => {
    setLaborCharges(laborCharges.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequestId) return;
    if (parts.length === 0 && laborCharges.length === 0) return;

    try {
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

      const created = await createMutation.mutateAsync({
        serviceRequestId: Number(selectedRequestId),
        discountAmountAed: Number(discountAmountAed || 0),
        validityDays: Number(validityDays || 30),
        isVatApplied,
        vatRate: 5.0,
        paymentTerms,
        scopeSummary,
        notes,
        items: itemsPayload,
      });

      if (onSuccess) {
        onSuccess(created.id);
      }
      onClose();
    } catch {
      // Error handled by mutation toast
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Generate Commercial Quotation">
      <form onSubmit={handleSubmit} className="space-y-4 pt-2 max-h-[80vh] overflow-y-auto pr-1">
        {/* Service Request Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Select Eligible Service Request <span className="text-rose-500">*</span>
          </label>

          {loadingRequests ? (
            <div className="flex items-center gap-2 p-3 text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
              <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
              Loading eligible service requests...
            </div>
          ) : eligibleRequests && eligibleRequests.length > 0 ? (
            <select
              value={selectedRequestId}
              onChange={(e) => setSelectedRequestId(Number(e.target.value))}
              required
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-xs font-semibold text-slate-900 bg-white"
            >
              <option value="" disabled>-- Select a Service Request --</option>
              {eligibleRequests.map((sr) => (
                <option key={sr.id} value={sr.id}>
                  {sr.referenceCode} — {sr.businessName || sr.contactPerson || 'Client'} ({sr.equipmentSummary || sr.equipmentType || 'Machinery'})
                </option>
              ))}
            </select>
          ) : (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" />
              <div>
                <span className="font-bold">No eligible service requests found.</span> All current requests either have active quotations or are completed.
              </div>
            </div>
          )}
        </div>

        {/* Selected Service Request Rich Context Summary */}
        {selectedSr && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs text-slate-700">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-slate-900 bg-slate-200/80 px-2 py-0.5 rounded text-xs">
                  {selectedSr.referenceCode}
                </span>
                <span className="font-semibold text-slate-900">{selectedSr.businessName || 'Commercial Client'}</span>
              </div>
              <span className="text-[11px] font-medium text-slate-500">
                Assigned Tech: <strong className="text-slate-800">{selectedSr.assignedStaffName || 'Unassigned'}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-600">
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Contact: <strong>{selectedSr.contactPerson || 'N/A'}</strong></span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Phone: <strong>{selectedSr.customerPhone || 'N/A'}</strong></span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 sm:col-span-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Location: <strong>{selectedSr.serviceLocation || selectedSr.serviceAddress || 'Dubai, UAE'}</strong></span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 sm:col-span-2">
                <Wrench className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Equipment: <strong>{selectedSr.equipmentSummary || selectedSr.equipmentType || 'Machinery'}</strong></span>
              </div>
            </div>

            {selectedSr.diagnosticFindings && (
              <div className="pt-1 text-[11px] bg-white p-2 rounded-lg border border-slate-200/60">
                <span className="font-bold text-slate-800">Diagnostic Findings: </span>
                <span className="text-slate-600">{selectedSr.diagnosticFindings}</span>
              </div>
            )}
          </div>
        )}

        {/* Scope Summary */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
            Commercial Scope Summary
          </label>
          <textarea
            rows={2}
            value={scopeSummary}
            onChange={(e) => setScopeSummary(e.target.value)}
            placeholder="Detailed scope of works, replacement components, and labor description"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-xs font-medium"
          />
        </div>

        {/* SECTION 1: SPARE PARTS (CATALOG & CUSTOM) */}
        <div className="space-y-2.5 border-t border-slate-200 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-1.5">
              <Package className="h-3.5 w-3.5 text-[#E09C47]" />
              <span>Replacement Spare Parts</span>
            </span>
            <span className="text-[11px] font-bold text-slate-600 font-mono">
              Parts: <strong>{sparePartsSubtotal.toFixed(2)} AED</strong>
            </span>
          </div>

          {/* Quick Catalog Search */}
          <div className="relative">
            <input
              type="text"
              value={partSearch}
              onFocus={() => setPartDropdownOpen(true)}
              onChange={(e) => {
                setPartSearch(e.target.value);
                setPartDropdownOpen(true);
              }}
              placeholder="Search catalog to add replacement spare parts..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
            />

            {partDropdownOpen && (
              <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl z-30 max-h-48 overflow-y-auto divide-y divide-slate-100">
                {filteredCatalog.length === 0 ? (
                  <div className="p-3 text-center text-xs text-slate-400">No matching parts in catalog.</div>
                ) : (
                  filteredCatalog.map((part) => (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => handleAddCatalogPart(part)}
                      className="w-full p-2 text-left hover:bg-slate-50 flex items-center justify-between transition-colors text-xs"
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

          {/* Parts List */}
          {parts.map((item, idx) => (
            <div key={item.id || idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
              <div className="col-span-6">
                <Input
                  type="text"
                  placeholder="Part Description"
                  required
                  value={item.itemDescription}
                  onChange={(e) => handlePartChange(idx, 'itemDescription', e.target.value)}
                  className="h-8 text-xs bg-white font-medium"
                />
              </div>
              <div className="col-span-2">
                <Input
                  type="number"
                  min={1}
                  required
                  value={item.quantity}
                  onChange={(e) => handlePartChange(idx, 'quantity', Number(e.target.value))}
                  className="h-8 text-xs bg-white text-center font-mono"
                />
              </div>
              <div className="col-span-3">
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  placeholder="Price AED"
                  value={item.unitPrice}
                  onChange={(e) => handlePartChange(idx, 'unitPrice', Number(e.target.value))}
                  className="h-8 text-xs bg-white text-right font-mono"
                />
              </div>
              <div className="col-span-1 text-center">
                <button
                  type="button"
                  onClick={() => handleRemovePart(idx)}
                  className="text-slate-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* SECTION 2: LABOR & TECHNICAL SERVICE CHARGES */}
        <div className="space-y-2.5 border-t border-slate-200 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-1.5">
              <Wrench className="h-3.5 w-3.5 text-[#E09C47]" />
              <span>Labor & Technical Service Charges</span>
            </span>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-bold text-slate-600 font-mono">
                Labor: <strong>{laborChargesSubtotal.toFixed(2)} AED</strong>
              </span>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => setIsAddingLabor(true)}
                className="text-xs font-bold bg-white"
              >
                <Plus className="h-3 w-3 mr-1 text-[#E09C47]" /> Add Labor
              </Button>
            </div>
          </div>

          {/* Add Labor Inline Form */}
          {isAddingLabor && (
            <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2 animate-in fade-in duration-100">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-amber-900 uppercase">New Labor / Service Charge</span>
                <button
                  type="button"
                  onClick={() => setIsAddingLabor(false)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-8">
                  <Input
                    type="text"
                    placeholder="Description (e.g. Compressor replacement & system calibration)"
                    value={newLaborDesc}
                    onChange={(e) => setNewLaborDesc(e.target.value)}
                    className="h-8 text-xs bg-white"
                  />
                </div>
                <div className="col-span-4">
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Charge AED (e.g. 750)"
                    value={newLaborAmount}
                    onChange={(e) => setNewLaborAmount(e.target.value)}
                    className="h-8 text-xs bg-white text-right font-mono font-bold"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingLabor(false)}
                  className="px-2.5 py-1 text-xs text-slate-600 hover:text-slate-900 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddLaborSubmit}
                  className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold"
                >
                  Add Charge
                </button>
              </div>
            </div>
          )}

          {/* Labor Charges List */}
          {laborCharges.map((item, idx) => (
            <div key={item.id || idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
              <div className="col-span-8 text-xs font-semibold text-slate-900 px-1">
                {item.itemDescription}
              </div>
              <div className="col-span-3 text-right font-mono font-bold text-xs text-slate-900">
                {item.chargeAmount.toFixed(2)} AED
              </div>
              <div className="col-span-1 text-center">
                <button
                  type="button"
                  onClick={() => handleRemoveLabor(idx)}
                  className="text-slate-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Commercial Financials */}
        <div className="grid grid-cols-3 gap-3 border-t border-slate-200 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Discount (AED)</label>
            <Input
              type="number"
              min={0}
              value={discountAmountAed}
              onChange={(e) => setDiscountAmountAed(Number(e.target.value))}
              className="h-8 text-xs font-mono font-bold text-rose-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Validity (Days)</label>
            <Input
              type="number"
              min={1}
              value={validityDays}
              onChange={(e) => setValidityDays(Number(e.target.value))}
              className="h-8 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Terms</label>
            <Input
              type="text"
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              className="h-8 text-xs"
            />
          </div>
        </div>

        {/* VAT Application Toggle */}
        <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="text-xs font-bold text-slate-700">Apply UAE VAT (5.00%)</span>
          <input
            type="checkbox"
            checked={isVatApplied}
            onChange={(e) => setIsVatApplied(e.target.checked)}
            className="h-4 w-4 rounded bg-white border-slate-300 text-[#E09C47] focus:ring-[#E09C47]"
          />
        </div>

        {/* Commercial Remarks & Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
            Internal Remarks / Special Terms
          </label>
          <Input
            type="text"
            placeholder="Special commercial terms, exclusions, or customer notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="h-8 text-xs"
          />
        </div>

        {/* Structured Financial Breakdown Card */}
        <div className="bg-slate-900 text-white p-4 rounded-xl space-y-2 text-xs font-medium shadow-xs">
          <div className="flex justify-between text-slate-300">
            <span>Spare Parts Subtotal:</span>
            <span className="font-mono font-bold">{sparePartsSubtotal.toFixed(2)} AED</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Labor / Service Charges:</span>
            <span className="font-mono font-bold">{laborChargesSubtotal.toFixed(2)} AED</span>
          </div>
          <div className="flex justify-between text-slate-300 pt-1 border-t border-slate-800">
            <span>Gross Subtotal:</span>
            <span className="font-mono font-bold">{grossSubtotal.toFixed(2)} AED</span>
          </div>
          {discountAmountAed > 0 && (
            <div className="flex justify-between text-rose-400">
              <span>Discount:</span>
              <span className="font-mono">-{discountAmountAed.toFixed(2)} AED</span>
            </div>
          )}
          <div className="flex justify-between text-slate-400">
            <span>UAE VAT (5.00%):</span>
            <span className="font-mono">+{vatAmount.toFixed(2)} AED</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-slate-800 font-bold">
            <span className="text-white uppercase tracking-wider text-xs">Total Quotation Amount:</span>
            <span className="text-base text-[#E09C47] font-black font-mono">{formTotal.toFixed(2)} AED</span>
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-slate-900 hover:bg-slate-800 text-white"
            disabled={!selectedRequestId || (parts.length === 0 && laborCharges.length === 0)}
            isLoading={createMutation.isPending}
          >
            Create Quotation
          </Button>
        </div>
      </form>
    </Dialog>
  );
};

export default CreateQuotationModal;
