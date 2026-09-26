import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { partService } from '../../services/partService';
import { serviceRequestService } from '../../services/serviceRequestService';
import { ServiceRequestDto, ServiceRequestPartDto } from '../../types/serviceRequest.types';
import { PartDto } from '../../types/part.types';
import { useToastStore } from '../../store/useToastStore';
import { isServiceRequestCompleted } from '../../utils/serviceRequestStatusUtils';
import {
  Package,
  Plus,
  Search,
  BookOpen,
  Edit2,
  Trash2,
  AlertCircle,
  X,
} from 'lucide-react';

interface JobSparePartsSectionProps {
  job: ServiceRequestDto;
  isReadOnly?: boolean;
}

export function JobSparePartsSection({ job, isReadOnly = false }: JobSparePartsSectionProps) {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'catalog' | 'custom'>('catalog');
  const [catalogModalOpen, setCatalogModalOpen] = useState(false);
  const [editPartItem, setEditPartItem] = useState<ServiceRequestPartDto | null>(null);
  const [editQty, setEditQty] = useState<number>(1);
  const [editUnitPrice, setEditUnitPrice] = useState<number>(0);
  const [deletePartItem, setDeletePartItem] = useState<ServiceRequestPartDto | null>(null);

  // Search in Add Modal (Catalog Tab)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPart, setSelectedPart] = useState<PartDto | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [notes, setNotes] = useState('');

  // Custom / External Part Form State
  const [customPartName, setCustomPartName] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [customSupplier, setCustomSupplier] = useState('');
  const [customPartNumber, setCustomPartNumber] = useState('');
  const [customQuantity, setCustomQuantity] = useState<number>(1);
  const [customUnitPrice, setCustomUnitPrice] = useState<number>(0);
  const [customNotes, setCustomNotes] = useState('');
  const [saveToMasterCatalog, setSaveToMasterCatalog] = useState(false);

  // Catalog search
  const [catalogSearch, setCatalogSearch] = useState('');

  // Fetch Parts Catalog
  const { data: partsList = [], isLoading: loadingParts } = useQuery({
    queryKey: ['parts'],
    queryFn: () => partService.getAll(),
  });

  // Filtered Parts for Quick Add Search
  const filteredParts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return partsList.filter((p) => p.isActive);
    return partsList.filter(
      (p) =>
        p.isActive &&
        (p.partName.toLowerCase().includes(q) ||
          p.partNumber.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q))
    );
  }, [partsList, searchQuery]);

  // Filtered Parts for Full Catalog Modal
  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.toLowerCase().trim();
    if (!q) return partsList;
    return partsList.filter(
      (p) =>
        p.partName.toLowerCase().includes(q) ||
        p.partNumber.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
    );
  }, [partsList, catalogSearch]);

  // Reset Add Form
  const resetAddForm = () => {
    setSelectedPart(null);
    setQuantity(1);
    setUnitPrice(0);
    setNotes('');
    setSearchQuery('');
    setCustomPartName('');
    setCustomDescription('');
    setCustomSupplier('');
    setCustomPartNumber('');
    setCustomQuantity(1);
    setCustomUnitPrice(0);
    setCustomNotes('');
    setSaveToMasterCatalog(false);
  };

  // Add Part Mutation
  const addMutation = useMutation({
    mutationFn: (data: any) =>
      serviceRequestService.addPart(job.id, data),
    onSuccess: (newPart) => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequest', job.id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivity', job.id] });
      addToast({
        type: 'success',
        title: 'Spare Part Added',
        description: `${newPart.quantity}x ${newPart.partName} added to ticket.`,
      });
      setAddModalOpen(false);
      setCatalogModalOpen(false);
      resetAddForm();
    },
    onError: (err: any) => {
      addToast({
        type: 'error',
        title: 'Failed to Add Part',
        description: err.response?.data?.message || 'Error adding spare part.',
      });
    },
  });

  // Update Part Mutation
  const updateMutation = useMutation({
    mutationFn: (data: { partItemId: number; quantity: number; unitPriceOverride?: number }) =>
      serviceRequestService.updatePart(job.id, data.partItemId, {
        quantity: data.quantity,
        unitPriceOverride: data.unitPriceOverride,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequest', job.id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivity', job.id] });
      addToast({
        type: 'success',
        title: 'Quantity Updated',
        description: 'Spare part quantity updated successfully.',
      });
      setEditPartItem(null);
    },
    onError: (err: any) => {
      addToast({
        type: 'error',
        title: 'Update Failed',
        description: err.response?.data?.message || 'Could not update spare part quantity.',
      });
    },
  });

  // Remove Part Mutation
  const removeMutation = useMutation({
    mutationFn: (partItemId: number) => serviceRequestService.removePart(job.id, partItemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequest', job.id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRequestActivity', job.id] });
      addToast({
        type: 'info',
        title: 'Spare Part Removed',
        description: 'Item removed from service request.',
      });
      setDeletePartItem(null);
    },
    onError: (err: any) => {
      addToast({
        type: 'error',
        title: 'Removal Failed',
        description: err.response?.data?.message || 'Could not remove spare part.',
      });
    },
  });

  const parts = job.requiredParts || [];
  const partsSubtotal = job.partsSubtotalAed || parts.reduce((acc, p) => acc + (p.totalPriceAed || p.quantity * p.unitPriceAed), 0);

  const handleOpenAddWithPart = (part: PartDto) => {
    setSelectedPart(part);
    setQuantity(1);
    setUnitPrice(Number(part.defaultSellingPriceAed || 0));
    setActiveTab('catalog');
    setAddModalOpen(true);
  };

  const handleCatalogAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPart) return;
    if (quantity <= 0 || quantity > selectedPart.stockQuantity) return;
    if (unitPrice < 0) return;

    addMutation.mutate({
      partId: selectedPart.id,
      partSource: 'Catalog',
      quantity,
      unitPriceOverride: unitPrice,
      notes: notes.trim() || undefined,
    });
  };

  const handleCustomAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPartName.trim()) return;
    if (customQuantity <= 0 || customUnitPrice < 0) return;

    addMutation.mutate({
      partSource: 'External',
      partName: customPartName.trim(),
      description: customDescription.trim() || undefined,
      supplier: customSupplier.trim() || undefined,
      partNumber: customPartNumber.trim() || 'CUSTOM',
      quantity: customQuantity,
      unitPrice: customUnitPrice,
      unitPriceOverride: customUnitPrice,
      notes: customNotes.trim() || undefined,
      saveToMasterCatalog,
    });
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPartItem || editQty <= 0 || editUnitPrice < 0) return;
    updateMutation.mutate({
      partItemId: editPartItem.id,
      quantity: editQty,
      unitPriceOverride: editUnitPrice,
    });
  };

  const isCompleted = isServiceRequestCompleted(job.status);

  const renderPartStatusBadge = (status?: string, quotationNumber?: string | null) => {
    const norm = (status || 'USED').toUpperCase();
    if (norm === 'QUOTED' || norm.includes('PENDING')) {
      return (
        <span
          className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200"
          title={quotationNumber ? `Quoted in proposal #${quotationNumber}` : 'Quoted in Active Proposal'}
        >
          QUOTED
        </span>
      );
    }
    if (norm === 'APPROVED' || norm.includes('APPROVED')) {
      return (
        <span
          className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200"
          title={quotationNumber ? `Approved in proposal #${quotationNumber}` : 'Approved for Replacement'}
        >
          APPROVED
        </span>
      );
    }
    return (
      <span
        className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200"
        title="Recorded directly on ticket / Installed"
      >
        USED / REPLACED
      </span>
    );
  };

  return (
    <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-6 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="min-w-0">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
            <Package className="h-4 w-4 text-brand-orange shrink-0" />
            <span>Spare Parts Used & Replaced</span>
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Track catalog materials and component replacements required for this service ticket.
          </p>
        </div>

        {!isReadOnly && !isCompleted && (
          <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
            <button
              type="button"
              onClick={() => {
                setCatalogSearch('');
                setCatalogModalOpen(true);
              }}
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors shadow-2xs shrink-0 whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 text-slate-500 shrink-0" />
              <span>View Spare Parts Catalog</span>
            </button>

            {parts.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  resetAddForm();
                  setActiveTab('catalog');
                  setAddModalOpen(true);
                }}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-brand-orange hover:opacity-90 text-white text-xs font-bold transition-opacity duration-200 shadow-2xs shrink-0 whitespace-nowrap cursor-pointer active:scale-98 border-none"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" />
                <span>Add Spare Part</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Parts Table for Desktop / Tablet */}
      {parts.length > 0 ? (
        <>
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">Part Details</th>
                  <th className="py-2.5 px-3">SKU / Type</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Unit Price (AED)</th>
                  <th className="py-2.5 px-3 text-right">Total (AED)</th>
                  {!isReadOnly && !isCompleted && <th className="py-2.5 px-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {parts.map((p) => {
                  const isExternal = p.partSource === 'External' || !p.partId;
                  const isFromQuotation = Boolean(p.quotationId || p.status === 'QUOTED');

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900">{p.partName}</span>
                          {isExternal && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-slate-100 text-slate-700 border border-slate-200">
                              CUSTOM / EXTERNAL
                            </span>
                          )}
                        </div>
                        {p.description && (
                          <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{p.description}</div>
                        )}
                        {p.supplier && (
                          <div className="text-[10px] text-slate-400 mt-0.5">Supplier: {p.supplier}</div>
                        )}
                        {p.notes && <div className="text-[10px] text-slate-400 italic mt-0.5">{p.notes}</div>}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 font-bold">
                        {p.partNumber || (isExternal ? 'CUSTOM' : '-')}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {renderPartStatusBadge(p.status, p.quotationNumber)}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-slate-900">
                        <span className="px-2 py-0.5 bg-slate-100 rounded-md border border-slate-200 font-mono">
                          {p.quantity}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-600">
                        {Number(p.unitPriceAed || 0).toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                        {Number(p.totalPriceAed || (p.quantity * (p.unitPriceAed || 0))).toFixed(2)}
                      </td>
                      {!isReadOnly && !isCompleted && (
                        <td className="py-2.5 px-3 text-right">
                          {isFromQuotation ? (
                            <span className="text-[10px] text-slate-400 font-mono italic font-medium">
                              Via Quote
                            </span>
                          ) : (
                            <div className="flex items-center justify-end space-x-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditPartItem(p);
                                  setEditQty(p.quantity);
                                  setEditUnitPrice(Number(p.unitPriceAed || 0));
                                }}
                                className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                                title="Edit Quantity"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletePartItem(p)}
                                className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                                title="Remove Part"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold text-slate-900 text-xs">
                  <td colSpan={isReadOnly || isCompleted ? 4 : 5} className="py-3 px-3 text-right uppercase tracking-wider text-[11px] text-slate-500">
                    Parts Subtotal:
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-sm text-slate-900 font-extrabold">
                    {Number(partsSubtotal).toFixed(2)} AED
                  </td>
                  {!isReadOnly && !isCompleted && <td></td>}
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Mobile Stacked List (Clean De-Boxed Mobile Layout) */}
          <div className="sm:hidden space-y-3">
            <div className="divide-y divide-slate-100">
              {parts.map((p) => {
                const isExternal = p.partSource === 'External' || !p.partId;
                const isFromQuotation = Boolean(p.quotationId || p.status === 'QUOTED');
                const unitPrice = Number(p.unitPriceAed || 0);
                const lineTotal = Number(p.totalPriceAed || (p.quantity * unitPrice));

                return (
                  <div key={p.id} className="py-3 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-slate-900 text-xs">{p.partName}</span>
                          {isExternal && (
                            <span className="px-1 py-0.2 rounded text-[9px] font-black uppercase bg-slate-100 text-slate-700 border border-slate-200">
                              CUSTOM
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {p.partNumber || (isExternal ? 'CUSTOM' : '-')}
                        </div>
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        {renderPartStatusBadge(p.status, p.quotationNumber)}
                        {!isReadOnly && !isCompleted && !isFromQuotation && (
                          <div className="flex items-center space-x-1 shrink-0 ml-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditPartItem(p);
                                setEditQty(p.quantity);
                                setEditUnitPrice(Number(p.unitPriceAed || 0));
                              }}
                              className="p-1 text-slate-500 hover:text-slate-900 rounded"
                              title="Edit Part Details"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletePartItem(p)}
                              className="p-1 text-rose-500 hover:text-rose-700 rounded"
                              title="Remove Part"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {p.description && (
                      <p className="text-[10px] text-slate-500 line-clamp-2">{p.description}</p>
                    )}

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100/60">
                      <div className="text-[11px] text-slate-500 font-mono">
                        <span className="font-bold text-slate-800">{p.quantity}x</span> @ {unitPrice.toFixed(2)} AED
                      </div>
                      <div className="font-black text-slate-900 font-mono text-xs">
                        {lineTotal.toFixed(2)} AED
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mobile Subtotal Bar */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-bold">
              <span className="uppercase tracking-wider text-[10px] text-slate-500 font-bold">
                Parts Subtotal:
              </span>
              <span className="font-mono text-slate-900 font-black">
                {Number(partsSubtotal).toFixed(2)} AED
              </span>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50/50 border border-dashed border-slate-200 rounded-lg">
          <div className="flex items-center space-x-2 text-slate-500 text-xs font-medium">
            <Package className="h-4 w-4 text-slate-400 shrink-0" />
            <span className="leading-snug">No spare parts associated with this ticket yet.</span>
          </div>
          {!isReadOnly && !isCompleted && (
            <button
              type="button"
              onClick={() => {
                resetAddForm();
                setActiveTab('catalog');
                setAddModalOpen(true);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-md bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-brand-orange" />
              <span>Add Spare Part</span>
            </button>
          )}
        </div>
      )}

      {/* MODAL 1: Dual-Choice Spare Part Selector (Catalog vs Custom) */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl font-sans">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <Package className="h-4 w-4 text-[#E09C47]" />
                <span>Add Spare Part to Service Request</span>
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* TAB SELECTOR: Catalog vs Custom */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl gap-1">
              <button
                type="button"
                id="tab-btn-catalog"
                onClick={() => setActiveTab('catalog')}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'catalog'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                SELECT FROM CATALOG
              </button>
              <button
                type="button"
                id="tab-btn-custom"
                onClick={() => setActiveTab('custom')}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'custom'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                ADD EXTERNAL / CUSTOM PART
              </button>
            </div>

            {/* TAB 1: Master Catalog Selector */}
            {activeTab === 'catalog' ? (
              <form onSubmit={handleCatalogAddSubmit} className="space-y-4 text-xs">
                {!selectedPart ? (
                  <div className="space-y-2">
                    <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                      Search Spare Parts Master Catalog *
                    </label>
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by part name, SKU (e.g. SP-MC-001), category..."
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#E09C47]"
                        autoFocus
                      />
                    </div>

                    {/* Results List */}
                    <div className="max-h-48 overflow-y-auto border border-slate-100 rounded-lg divide-y divide-slate-100 mt-2">
                      {loadingParts ? (
                        <div className="p-4 text-center text-slate-400 text-xs">Loading parts catalog...</div>
                      ) : filteredParts.length > 0 ? (
                        filteredParts.map((p) => (
                          <div
                            key={p.id}
                            onClick={() => {
                              setSelectedPart(p);
                              setUnitPrice(Number(p.defaultSellingPriceAed || 0));
                            }}
                            className="p-2.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between transition-colors"
                          >
                            <div>
                              <div className="font-bold text-slate-900">{p.partName}</div>
                              <div className="text-[10px] text-slate-500 font-mono">
                                SKU: {p.partNumber} • {p.category || 'General Component'}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-slate-900 font-mono">
                                {Number(p.defaultSellingPriceAed || 0).toFixed(2)} AED
                              </div>
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                  p.stockQuantity > 0
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                Stock: {p.stockQuantity}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-slate-400 text-xs">
                          No active spare parts found matching "{searchQuery}".
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900 text-xs">{selectedPart.partName}</div>
                      <div className="text-[11px] text-slate-600 font-mono mt-0.5">
                        SKU: {selectedPart.partNumber} • Price: {Number(selectedPart.defaultSellingPriceAed).toFixed(2)} AED
                      </div>
                      <div className="text-[10px] font-bold text-emerald-700 mt-1">
                        Available In Stock: {selectedPart.stockQuantity} units
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedPart(null)}
                      className="text-xs text-amber-900 font-bold hover:underline px-2 py-1"
                    >
                      Change Part
                    </button>
                  </div>
                )}

                {/* Quantity Selector */}
                {selectedPart && (
                  <>
                    <div className="space-y-1">
                      <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                        Required Quantity *
                      </label>
                      <div className="flex items-center space-x-3">
                        <button
                          type="button"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-bold text-slate-700 text-sm"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          max={selectedPart.stockQuantity}
                          value={quantity}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            if (val > selectedPart.stockQuantity) {
                              setQuantity(selectedPart.stockQuantity);
                            } else {
                              setQuantity(Math.max(1, val));
                            }
                          }}
                          className="w-20 text-center py-2 border border-slate-200 rounded-lg text-slate-900 font-bold font-mono"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setQuantity(Math.min(selectedPart.stockQuantity, quantity + 1))}
                          disabled={quantity >= selectedPart.stockQuantity}
                          className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-bold text-slate-700 text-sm disabled:opacity-40"
                        >
                          +
                        </button>
                        <div className="text-[11px] text-slate-500">
                          Line Total: <strong className="font-mono text-slate-900">{(quantity * unitPrice).toFixed(2)} AED</strong>
                        </div>
                      </div>
                      {quantity > selectedPart.stockQuantity && (
                        <p className="text-[10px] text-rose-600 font-bold mt-1">
                          Cannot exceed available stock of {selectedPart.stockQuantity}.
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                          Document Unit Price (AED) *
                        </label>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Catalog Default: {Number(selectedPart.defaultSellingPriceAed || 0).toFixed(2)} AED
                        </span>
                      </div>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={unitPrice}
                        onChange={(e) => setUnitPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 font-bold font-mono focus:outline-hidden focus:ring-2 focus:ring-[#E09C47]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                        Usage Notes / Diagnostic Context (Optional)
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g. Replaced worn drive coupling due to vibration"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#E09C47]"
                      />
                    </div>
                  </>
                )}

                <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!selectedPart || quantity <= 0 || quantity > (selectedPart?.stockQuantity || 0) || addMutation.isPending}
                    className="px-4 py-2 rounded-lg bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold disabled:opacity-50"
                  >
                    {addMutation.isPending ? 'Adding Part...' : 'Add to Work Order'}
                  </button>
                </div>
              </form>
            ) : (
              /* TAB 2: External / Custom Part Entry */
              <form onSubmit={handleCustomAddSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                    Part Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    id="custom-part-name"
                    required
                    value={customPartName}
                    onChange={(e) => setCustomPartName(e.target.value)}
                    placeholder="e.g. Siemens 3HP Motor Coupling"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#E09C47]"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                    Description / Scope
                  </label>
                  <input
                    type="text"
                    id="custom-part-desc"
                    value={customDescription}
                    onChange={(e) => setCustomDescription(e.target.value)}
                    placeholder="e.g. Replacement coupling purchased from external supplier"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#E09C47]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                      Supplier / Store (Optional)
                    </label>
                    <input
                      type="text"
                      id="custom-part-supplier"
                      value={customSupplier}
                      onChange={(e) => setCustomSupplier(e.target.value)}
                      placeholder="e.g. Al Quoz Industrial Hardware"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#E09C47]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                      SKU / Part Number (Optional)
                    </label>
                    <input
                      type="text"
                      id="custom-part-sku"
                      value={customPartNumber}
                      onChange={(e) => setCustomPartNumber(e.target.value)}
                      placeholder="e.g. SI-CPL-3HP"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-hidden focus:ring-2 focus:ring-[#E09C47]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                      Quantity <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="number"
                      id="custom-part-qty"
                      min="1"
                      required
                      value={customQuantity}
                      onChange={(e) => setCustomQuantity(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 font-bold font-mono focus:outline-hidden focus:ring-2 focus:ring-[#E09C47]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                      Unit Price (AED) <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="number"
                      id="custom-part-price"
                      min="0"
                      step="0.01"
                      required
                      value={customUnitPrice}
                      onChange={(e) => setCustomUnitPrice(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 font-bold font-mono focus:outline-hidden focus:ring-2 focus:ring-[#E09C47]"
                    />
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-medium">Custom Part Line Total:</span>
                  <span className="text-sm font-bold font-mono text-slate-900">
                    {(customQuantity * customUnitPrice).toFixed(2)} AED
                  </span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                    Usage Notes / Diagnostic Context (Optional)
                  </label>
                  <input
                    type="text"
                    id="custom-part-notes"
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="e.g. Field emergency repair component"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#E09C47]"
                  />
                </div>

                <div className="pt-1">
                  <label className="flex items-center space-x-2 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      id="custom-part-save-catalog"
                      checked={saveToMasterCatalog}
                      onChange={(e) => setSaveToMasterCatalog(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#E09C47] focus:ring-[#E09C47]"
                    />
                    <span>Also save this part to Spare Parts Master Catalog</span>
                  </label>
                </div>

                <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="custom-part-submit-btn"
                    disabled={!customPartName.trim() || customQuantity <= 0 || customUnitPrice < 0 || addMutation.isPending}
                    className="px-4 py-2 rounded-lg bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold disabled:opacity-50"
                  >
                    {addMutation.isPending ? 'Adding Part...' : 'Add External Part'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: Full Spare Parts Catalog Browser Modal */}
      {catalogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-2xl font-sans max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                  <BookOpen className="h-4 w-4 text-[#E09C47]" />
                  <span>MAGNAVOLT Spare Parts Master Catalog</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Browse and pick approved replacement parts directly for ticket {job.referenceCode}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCatalogModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Search Input */}
            <div className="relative shrink-0">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Search catalog by name, part number, description..."
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-slate-900 text-xs focus:outline-hidden focus:ring-2 focus:ring-[#E09C47]"
              />
            </div>

            {/* Catalog Grid */}
            <div className="overflow-y-auto flex-1 divide-y divide-slate-100 pr-1">
              {filteredCatalog.map((part) => (
                <div key={part.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900 text-xs">{part.partName}</span>
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {part.partNumber}
                      </span>
                    </div>
                    {part.description && (
                      <p className="text-[11px] text-slate-500 leading-snug max-w-lg">{part.description}</p>
                    )}
                    <div className="flex items-center space-x-3 text-[10px] text-slate-400">
                      <span>Category: <strong className="text-slate-600">{part.category || 'General'}</strong></span>
                      <span>Stock: <strong className={part.stockQuantity > 0 ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>{part.stockQuantity} units</strong></span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0">
                    <div className="font-bold font-mono text-sm text-slate-900">
                      {Number(part.defaultSellingPriceAed).toFixed(2)} AED
                    </div>
                    <button
                      type="button"
                      disabled={part.stockQuantity <= 0}
                      onClick={() => handleOpenAddWithPart(part)}
                      className="px-3 py-1.5 rounded-lg bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold text-xs flex items-center space-x-1 disabled:opacity-40 shadow-xs"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Select Part</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setCatalogModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Close Catalog
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Edit Quantity Modal */}
      {editPartItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl font-sans">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold text-slate-900">Update Spare Part Details</h3>
              <button type="button" onClick={() => setEditPartItem(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-3 text-xs">
              <div className="font-bold text-slate-900">{editPartItem.partName}</div>
              <div className="text-[11px] text-slate-500 font-mono">SKU: {editPartItem.partNumber}</div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                  Quantity *
                </label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={editQty}
                  onChange={(e) => setEditQty(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 font-bold font-mono text-center text-sm"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Document Unit Price (AED) *
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Editable Document Price
                  </span>
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={editUnitPrice}
                  onChange={(e) => setEditUnitPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 font-bold font-mono text-center text-sm"
                  required
                />
                <div className="text-[10px] text-slate-500 mt-1 font-mono text-right">
                  Line Total: {(editQty * editUnitPrice).toFixed(2)} AED
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditPartItem(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editQty <= 0 || editUnitPrice < 0 || updateMutation.isPending}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold disabled:opacity-50"
                >
                  {updateMutation.isPending ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Delete Confirmation Modal */}
      {deletePartItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl font-sans">
            <div className="flex items-center space-x-2 text-rose-600 font-bold text-sm">
              <AlertCircle className="h-5 w-5" />
              <span>Remove Spare Part?</span>
            </div>

            <p className="text-xs text-slate-600">
              Are you sure you want to remove <strong>{deletePartItem.partName}</strong> (Qty: {deletePartItem.quantity}) from this work order?
            </p>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() => setDeletePartItem(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => removeMutation.mutate(deletePartItem.id)}
                disabled={removeMutation.isPending}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:opacity-50"
              >
                {removeMutation.isPending ? 'Removing...' : 'Remove Part'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
