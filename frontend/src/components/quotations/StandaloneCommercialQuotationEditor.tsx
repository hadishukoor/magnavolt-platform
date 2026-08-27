import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  ArrowLeft,
  Save,
  Package,
  FileCheck,
  FileText,
  Building2,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { ClientSelector } from '../common/ClientSelector';
import { CustomerSearchDto, CustomerDetailDto } from '../../services/customerService';
import { useParts } from '../../features/parts/hooks/useParts';
import {
  useCreateCommercialQuotation,
  useUpdateCommercialQuotation,
} from '../../features/quotations/hooks/useQuotations';
import { CommercialQuotationItemInputDto, QuotationDto } from '../../types/quotation.types';
import { useToastStore } from '../../store/useToastStore';

interface CommercialItemState extends CommercialQuotationItemInputDto {
  tempId: string;
}

const COMMON_EQUIPMENT_TEMPLATES = [
  {
    itemName: 'Fibramatic Industrial Dry Cleaning Machine',
    brand: 'Fibramatic',
    model: 'FD-450 Pro',
    unit: 'UNIT',
    unitPriceAed: 48500,
    itemDescription: 'High-capacity commercial dry cleaning unit with closed-circuit refrigeration and microprocessor control.',
  },
  {
    itemName: 'Commercial Utility Steam Press',
    brand: 'Ghidini',
    model: 'SP-200 Heavy Duty',
    unit: 'UNIT',
    unitPriceAed: 18500,
    itemDescription: 'Pneumatic commercial laundry steam press with polished stainless steel head and vacuum buck.',
  },
  {
    itemName: 'Dual-Gun Cold & Hot Spotting Table',
    brand: 'Ghidini',
    model: 'ST-80 Deluxe',
    unit: 'SET',
    unitPriceAed: 9800,
    itemDescription: 'Stainless steel chemical spotting table equipped with dual steam/air spotting guns and suction arm.',
  },
  {
    itemName: 'Electric Steam Boiler & Water Feed Kit',
    brand: 'Cissell',
    model: 'SB-150 Auto',
    unit: 'SET',
    unitPriceAed: 14200,
    itemDescription: 'Automatic electric steam boiler with stainless condensate recovery tank and high-pressure feedwater pump.',
  },
];

const PROPOSAL_TITLE_SUGGESTIONS = [
  'Commercial Laundry Equipment Supply',
  'Industrial Machinery Purchase Agreement',
  'Commercial Equipment & Accessories Supply',
  'Dry Cleaning Machinery Proposal',
];

export interface StandaloneCommercialQuotationEditorProps {
  quotation?: QuotationDto | null;
  isNew?: boolean;
  showStandaloneHeader?: boolean;
  onSuccess?: (savedQuotation: QuotationDto) => void;
  onCancel?: () => void;
}

export const StandaloneCommercialQuotationEditor: React.FC<StandaloneCommercialQuotationEditorProps> = ({
  quotation,
  isNew = false,
  showStandaloneHeader = false,
  onSuccess,
  onCancel,
}) => {
  const navigate = useNavigate();
  const quoteId = quotation?.id;
  const isEditMode = !isNew && Boolean(quoteId);

  const { addToast } = useToastStore();
  const createCommercialMutation = useCreateCommercialQuotation();
  const updateCommercialMutation = useUpdateCommercialQuotation();
  const { data: catalogParts } = useParts();

  // Section 1: Customer & Party Details
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerSearchDto | CustomerDetailDto | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [serviceAddress, setServiceAddress] = useState('');
  const [customerTrn, setCustomerTrn] = useState('');

  // Section 2: Quotation Details
  const [projectName, setProjectName] = useState('Commercial Laundry Equipment Supply');
  const [customerReference, setCustomerReference] = useState('');
  const [attentionTo, setAttentionTo] = useState('');
  const [validityDays, setValidityDays] = useState(30);

  // Section 3: Line Items
  const [items, setItems] = useState<CommercialItemState[]>([
    {
      tempId: 'item-1',
      partId: null,
      itemName: 'Fibramatic Industrial Dry Cleaning Machine',
      brand: 'Fibramatic',
      model: 'FD-450 Pro',
      unit: 'PCS',
      quantity: 1,
      unitPriceAed: 6000,
      discountAmountAed: 0,
      itemDescription: 'As is condition',
      itemType: 'Equipment',
      sortOrder: 0,
    },
    {
      tempId: 'item-2',
      partId: null,
      itemName: 'Ghidini Steam Press',
      brand: 'Ghidini',
      model: 'SP-200',
      unit: 'PCS',
      quantity: 1,
      unitPriceAed: 3000,
      discountAmountAed: 0,
      itemDescription: 'As is condition',
      itemType: 'Equipment',
      sortOrder: 1,
    },
    {
      tempId: 'item-3',
      partId: null,
      itemName: 'Ghidini Spotting Machine',
      brand: 'Ghidini',
      model: 'ST-80',
      unit: 'PCS',
      quantity: 1,
      unitPriceAed: 1000,
      discountAmountAed: 0,
      itemDescription: 'As is condition',
      itemType: 'Equipment',
      sortOrder: 2,
    },
  ]);

  // Section 4: Pricing & Discounts (VAT-free)
  const [overallDiscountAed, setOverallDiscountAed] = useState<number>(0);
  const [notes, setNotes] = useState('');

  // Parts dropdown quick search state
  const [partSearch, setPartSearch] = useState('');
  const [partDropdownOpen, setPartDropdownOpen] = useState(false);

  // Prefill existing data in Edit Mode
  useEffect(() => {
    if (quotation) {
      setCompanyName(quotation.companyName || '');
      setCustomerName(quotation.customerName || '');
      setCustomerPhone(quotation.customerPhone || '');
      setCustomerEmail(quotation.customerEmail || '');
      setServiceAddress(quotation.serviceAddress || '');
      setCustomerTrn(quotation.customerTrn || '');

      if (quotation.customerId) {
        setSelectedCustomer({
          id: quotation.customerId,
          fullName: quotation.customerName || '',
          firstName: quotation.customerName?.split(' ')[0] || '',
          lastName: quotation.customerName?.split(' ').slice(1).join(' ') || '',
          companyName: quotation.companyName || undefined,
          phone: quotation.customerPhone || '',
          email: quotation.customerEmail || '',
          primaryAddress: quotation.serviceAddress || '',
          trnNumber: quotation.customerTrn || '',
        } as any);
      }

      setProjectName(quotation.projectName || quotation.scopeSummary || 'Commercial Proposal');
      setCustomerReference(quotation.customerReference || '');
      setAttentionTo(quotation.attentionTo || '');
      const computedValidity =
        quotation.validUntil && quotation.createdAt
          ? Math.max(
              1,
              Math.round(
                (new Date(quotation.validUntil).getTime() -
                  new Date(quotation.createdAt).getTime()) /
                  (1000 * 60 * 60 * 24)
              )
            )
          : 30;
      setValidityDays(computedValidity);
      setOverallDiscountAed(quotation.discountAmountAed || 0);
      setNotes(quotation.notes || '');

      if (quotation.items && quotation.items.length > 0) {
        setItems(
          quotation.items.map((item, idx) => ({
            tempId: `item-loaded-${item.id || idx}-${Date.now()}`,
            partId: item.partId || null,
            itemName: item.itemName || item.itemDescription || 'Commercial Item',
            brand: item.brand || '',
            model: item.model || '',
            unit: item.unit || 'PCS',
            quantity: item.quantity || 1,
            unitPriceAed: item.unitPriceAed || 0,
            discountAmountAed: item.discountAmountAed || 0,
            itemDescription: item.itemDescription || item.itemName || 'Commercial Item',
            itemType: (item.itemType as any) || 'Equipment',
            sortOrder: item.sortOrder ?? idx,
          }))
        );
      }
    }
  }, [quotation]);

  // Filter catalog parts for quick picker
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

  // Handle Client Selection from Dropdown
  const handleSelectClient = (client: CustomerSearchDto | CustomerDetailDto | null) => {
    setSelectedCustomer(client);
    if (client) {
      setCompanyName(client.companyName || '');
      setCustomerName(client.fullName || `${client.firstName || ''} ${client.lastName || ''}`.trim());
      setCustomerPhone(client.phone || '');
      setCustomerEmail(client.email || '');
      setServiceAddress(client.primaryAddress || '');
      setCustomerTrn(client.trnNumber || '');
    }
  };

  // Pure, clean calculations (100% VAT-free)
  const grossSubtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const lineTotal = Math.max(0, item.quantity * item.unitPriceAed - (item.discountAmountAed || 0));
      return sum + lineTotal;
    }, 0);
  }, [items]);

  const grandTotal = useMemo(() => {
    return Math.max(0, grossSubtotal - overallDiscountAed);
  }, [grossSubtotal, overallDiscountAed]);

  // Item Handlers
  const handleAddItem = (preset?: typeof COMMON_EQUIPMENT_TEMPLATES[0]) => {
    const newItem: CommercialItemState = {
      tempId: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      partId: null,
      itemName: preset ? preset.itemName : '',
      brand: preset ? preset.brand : '',
      model: preset ? preset.model : '',
      unit: preset ? preset.unit : 'PCS',
      quantity: 1,
      unitPriceAed: preset ? preset.unitPriceAed : 0,
      discountAmountAed: 0,
      itemDescription: preset ? preset.itemDescription : '',
      itemType: preset ? 'Equipment' : 'Product',
      sortOrder: items.length,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleAddCatalogPart = (part: any) => {
    const newItem: CommercialItemState = {
      tempId: `part-${part.id}-${Date.now()}`,
      partId: part.id,
      itemName: part.partName,
      brand: part.category || 'OEM',
      model: part.partNumber,
      unit: 'PCS',
      quantity: 1,
      unitPriceAed: part.defaultSellingPriceAed || 0,
      discountAmountAed: 0,
      itemDescription: part.description || part.partName,
      itemType: 'Part',
      sortOrder: items.length,
    };
    setItems((prev) => [...prev, newItem]);
    setPartSearch('');
    setPartDropdownOpen(false);
  };

  const handleUpdateItem = (tempId: string, field: keyof CommercialItemState, value: any) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.tempId === tempId) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  const handleRemoveItem = (tempId: string) => {
    if (items.length === 1) {
      addToast({
        type: 'error',
        title: 'Validation',
        description: 'A quotation must contain at least one line item.',
      });
      return;
    }
    setItems((prev) => prev.filter((i) => i.tempId !== tempId));
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const finalCompanyName = companyName.trim();
    const finalCustomerName = customerName.trim();

    if (!finalCompanyName && !finalCustomerName && !selectedCustomer) {
      addToast({
        type: 'error',
        title: 'Party / Customer Required',
        description: 'Please specify a Company or Customer Name.',
      });
      return;
    }

    if (items.length === 0) {
      addToast({
        type: 'error',
        title: 'Items Required',
        description: 'Please add at least one line item.',
      });
      return;
    }

    for (let idx = 0; idx < items.length; idx++) {
      const item = items[idx];
      if (!item.itemName?.trim() && !item.itemDescription?.trim()) {
        addToast({
          type: 'error',
          title: `Item #${idx + 1} Incomplete`,
          description: 'Please provide an item name or description.',
        });
        return;
      }
      if (item.quantity <= 0) {
        addToast({
          type: 'error',
          title: `Item #${idx + 1} Invalid Quantity`,
          description: 'Quantity must be greater than 0.',
        });
        return;
      }
    }

    const payload = {
      customerId: selectedCustomer?.id || undefined,
      customerName: finalCustomerName || finalCompanyName || 'Valued Client',
      companyName: finalCompanyName || undefined,
      customerPhone: customerPhone || undefined,
      customerEmail: customerEmail || undefined,
      customerTrn: customerTrn || undefined,
      serviceAddress: serviceAddress || undefined,
      projectName: projectName || 'Commercial Proposal',
      customerReference: customerReference || undefined,
      attentionTo: attentionTo || undefined,
      validityDays: Number(validityDays) || 30,
      discountAmountAed: Number(overallDiscountAed) || 0,
      additionalChargesAed: 0,
      additionalChargesDescription: undefined,
      isVatApplied: false,
      vatRate: 0,
      paymentTerms: undefined,
      deliveryTerms: undefined,
      deliveryTimeline: undefined,
      warrantyDuration: 0,
      warrantyUnit: 'Days',
      warrantyDescription: undefined,
      installationScope: undefined,
      exclusions: undefined,
      generalTerms: undefined,
      notes: notes || undefined,
      preparedByStaffId: undefined,
      reviewedByStaffId: undefined,
      approvedByStaffId: undefined,
      items: items.map((item, index) => ({
        partId: item.partId || undefined,
        itemName: item.itemName,
        brand: item.brand || undefined,
        model: item.model || undefined,
        unit: item.unit || 'PCS',
        quantity: Number(item.quantity) || 1,
        unitPriceAed: Number(item.unitPriceAed) || 0,
        discountAmountAed: Number(item.discountAmountAed) || 0,
        itemDescription: item.itemDescription || item.itemName,
        itemType: item.itemType || 'Equipment',
        sortOrder: index,
      })),
    };

    if (isEditMode && quoteId) {
      try {
        const res = await updateCommercialMutation.mutateAsync({ id: quoteId, data: payload });
        addToast({
          type: 'success',
          title: 'Commercial Quotation Updated',
          description: `Quotation ${res.quotationNumber} has been updated successfully.`,
        });
        if (onSuccess) {
          onSuccess(res);
        } else {
          navigate(`/admin/quotations/${quoteId}`);
        }
      } catch (err: any) {
        addToast({
          type: 'error',
          title: 'Update Failed',
          description: err?.response?.data?.message || 'An unexpected error occurred while updating the quotation.',
        });
      }
    } else {
      try {
        const res = await createCommercialMutation.mutateAsync(payload);
        addToast({
          type: 'success',
          title: 'Commercial Quotation Created',
          description: `Quotation ${res.quotationNumber} has been generated successfully.`,
        });
        if (onSuccess) {
          onSuccess(res);
        } else {
          navigate(`/admin/quotations/${res.id}`);
        }
      } catch (err: any) {
        addToast({
          type: 'error',
          title: 'Creation Failed',
          description: err?.response?.data?.message || 'An unexpected error occurred while saving the quotation.',
        });
      }
    }
  };

  const isSaving = isEditMode
    ? updateCommercialMutation.isPending
    : createCommercialMutation.isPending;

  const handleCancelClick = () => {
    if (onCancel) {
      onCancel();
    } else if (isEditMode && quoteId) {
      navigate(`/admin/quotations/${quoteId}`);
    } else {
      navigate('/admin/quotations');
    }
  };

  return (
    <div className={`space-y-6 font-sans ${showStandaloneHeader ? 'min-h-screen bg-slate-50 dark:bg-slate-900 pb-20' : ''}`}>
      {/* Optional Top Sticky Header for Standalone Builder Route */}
      {showStandaloneHeader && (
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs mb-6">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3.5">
              <button
                type="button"
                onClick={handleCancelClick}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
                title="Back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
                    <FileCheck className="w-3 h-3 mr-1 text-amber-600" />
                    Commercial Proposal
                  </span>
                  <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                    {isEditMode
                      ? `Edit Commercial Quotation — ${quotation?.quotationNumber || `CQ #${quoteId}`}`
                      : 'New Commercial Quotation'}
                  </h1>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isEditMode
                    ? `Editing proposal for ${companyName || customerName || 'Client'} (updates existing quotation without duplication)`
                    : 'Independent commercial proposal for equipment, machinery, or supplies'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCancelClick}
                disabled={isSaving}
                className="flex-1 sm:flex-none justify-center text-xs font-semibold py-2"
              >
                Cancel / Back
              </Button>
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={isSaving}
                className="flex-1 sm:flex-none justify-center bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-4 py-2 shadow-xs cursor-pointer"
              >
                <Save className="w-4 h-4 mr-1.5" />
                {isSaving
                  ? isEditMode
                    ? 'Saving Changes...'
                    : 'Creating Proposal...'
                  : isEditMode
                  ? 'Save Changes'
                  : 'Create Quotation'}
              </Button>
            </div>
          </div>
        </header>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Commercial Details and Customer Information (2-Column Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 1A: Commercial Proposal Terms */}
          <Card className="border-slate-200 shadow-xs bg-white dark:bg-slate-800">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-700">
              <CardTitle className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
                <FileCheck className="h-4 w-4 text-orange-500" />
                <span>Proposal & Commercial Terms</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Quotation / Proposal Title <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Commercial Laundry Equipment Supply"
                  required
                  className="text-xs"
                />
                {/* Quick Suggestion Chips */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {PROPOSAL_TITLE_SUGGESTIONS.map((title) => (
                    <button
                      key={title}
                      type="button"
                      onClick={() => setProjectName(title)}
                      className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 hover:bg-orange-50 hover:text-orange-700 text-slate-600 dark:text-slate-300 transition-colors border border-slate-200 dark:border-slate-600 cursor-pointer"
                    >
                      + {title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Customer Ref #
                  </label>
                  <Input
                    value={customerReference}
                    onChange={(e) => setCustomerReference(e.target.value)}
                    placeholder="e.g. RFQ-2026-0488"
                    className="text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Validity
                  </label>
                  <select
                    value={validityDays}
                    onChange={(e) => setValidityDays(Number(e.target.value))}
                    className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md p-2 text-slate-800 dark:text-slate-200 font-medium"
                  >
                    <option value={15}>15 Days</option>
                    <option value={30}>30 Days (Standard)</option>
                    <option value={45}>45 Days</option>
                    <option value={60}>60 Days</option>
                    <option value={90}>90 Days</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Currency
                  </label>
                  <div className="px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-750 border border-slate-200 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-300 font-mono font-bold">
                    AED (UAE Dirham)
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 1B: Customer & Party Information */}
          <Card className="border-slate-200 shadow-xs bg-white dark:bg-slate-800">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-700">
              <CardTitle className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
                <Building2 className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                <span>Customer / Company Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5">
              {/* Directory Quick-Search */}
              <div>
                <ClientSelector
                  selectedCustomer={selectedCustomer}
                  onSelectClient={handleSelectClient}
                  placeholder="Quick-search directory by company name, contact, phone..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Company / Customer Name <span className="text-rose-500">*</span>
                  </label>
                  <Input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. AL SARAB LAUNDRY"
                    className="text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Contact Person / Attention To
                  </label>
                  <Input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Mr. Tariq Al Mansoori"
                    className="text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phone Number
                  </label>
                  <Input
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. +971 50 123 4567"
                    className="text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="e.g. contact@company.ae"
                    className="text-xs"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Site / Delivery Address
                  </label>
                  <Input
                    value={serviceAddress}
                    onChange={(e) => setServiceAddress(e.target.value)}
                    placeholder="e.g. Musaffah Industrial Area, Abu Dhabi, UAE"
                    className="text-xs"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Section 2: Commercial Equipment & Line Items Table */}
        <Card className="border-slate-200 shadow-xs bg-white dark:bg-slate-800">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-700">
            <CardTitle className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
              <Package className="h-4 w-4 text-amber-500 shrink-0" />
              <span>Commercial Items & Equipment Schedule ({items.length})</span>
            </CardTitle>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
              {/* Quick Catalog Parts Dropdown */}
              <div className="relative flex-1 sm:flex-none">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => setPartDropdownOpen(!partDropdownOpen)}
                  className="w-full sm:w-auto justify-center text-xs font-semibold text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 py-2 sm:py-1 px-3 whitespace-nowrap shadow-2xs"
                >
                  <Plus className="h-3.5 w-3.5 mr-1 text-amber-600 shrink-0" /> Add from Catalog
                </Button>

                {partDropdownOpen && (
                  <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-[calc(100vw-2.5rem)] max-w-sm sm:w-80 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 p-2.5 space-y-2">
                    <div className="relative">
                      <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        autoFocus
                        placeholder="Search parts catalog by name / SKU..."
                        value={partSearch}
                        onChange={(e) => setPartSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto space-y-1 divide-y divide-slate-100 dark:divide-slate-700">
                      {filteredCatalogParts.length > 0 ? (
                        filteredCatalogParts.map((part) => (
                          <button
                            key={part.id}
                            type="button"
                            onClick={() => handleAddCatalogPart(part)}
                            className="w-full text-left p-2 hover:bg-amber-50/60 dark:hover:bg-amber-950/40 rounded-lg transition-colors flex justify-between items-center group cursor-pointer"
                          >
                            <div className="min-w-0 pr-2">
                              <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-amber-900 dark:group-hover:text-amber-300">
                                {part.partName}
                              </p>
                              <p className="text-[10px] text-slate-500 font-mono">
                                SKU: {part.partNumber} • Category: {part.category || 'General'}
                              </p>
                            </div>
                            <span className="text-xs font-bold text-slate-900 dark:text-white font-mono shrink-0">
                              {part.defaultSellingPriceAed?.toFixed(2) || '0.00'} AED
                            </span>
                          </button>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 p-2 text-center">No matching catalog items.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => handleAddItem()}
                className="flex-1 sm:flex-none justify-center text-xs font-semibold text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 py-2 sm:py-1 px-3 whitespace-nowrap shadow-2xs"
              >
                <Plus className="h-3.5 w-3.5 mr-1 text-slate-600 shrink-0" /> Custom Item
              </Button>
            </div>
          </CardHeader>

          {/* Quick Equipment Presets Bar */}
          <div className="px-4 py-2 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-700 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
              Quick Presets:
            </span>
            {COMMON_EQUIPMENT_TEMPLATES.map((tmpl) => (
              <button
                key={tmpl.itemName}
                type="button"
                onClick={() => handleAddItem(tmpl)}
                className="text-[11px] px-2.5 py-1 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:border-amber-400 text-slate-700 dark:text-slate-200 hover:text-amber-800 dark:hover:text-amber-300 transition-colors shadow-2xs cursor-pointer"
              >
                + {tmpl.itemName.split(' ')[0]} {tmpl.model}
              </button>
            ))}
          </div>

          <CardContent className="p-0">
            {items.length === 0 ? (
              <div className="p-8 text-center bg-slate-50/50 dark:bg-slate-800/50 rounded-b-xl">
                <p className="text-xs text-slate-500 font-medium">No commercial items added to this proposal.</p>
                <p className="text-[11px] text-slate-400 mt-1">Use the buttons above to add machinery, equipment, or products.</p>
              </div>
            ) : (
              <>
                {/* Mobile View: Dedicated Item Cards (< sm) */}
                <div className="block sm:hidden space-y-3 p-3.5 bg-slate-50/50 dark:bg-slate-900/50">
                  {items.map((item, idx) => {
                    const lineTotal = Math.max(0, item.quantity * item.unitPriceAed);
                    return (
                      <div key={item.tempId} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 shadow-2xs space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-2">
                          <span className="text-[11px] font-black font-mono tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                            ITEM #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.tempId)}
                            className="p-1.5 -mr-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                            title={`Remove Item #${idx + 1}`}
                            aria-label={`Remove Item #${idx + 1}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                            Item Name / Description *
                          </label>
                          <input
                            type="text"
                            required
                            value={item.itemName}
                            onChange={(e) => handleUpdateItem(item.tempId, 'itemName', e.target.value)}
                            placeholder="Item / Product Name..."
                            className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-slate-900 bg-white dark:bg-slate-900 dark:text-white font-medium"
                          />
                          <input
                            type="text"
                            value={item.itemDescription || ''}
                            onChange={(e) => handleUpdateItem(item.tempId, 'itemDescription', e.target.value)}
                            placeholder="Detailed description / remarks..."
                            className="w-full px-3 py-1.5 mt-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-400 focus:ring-1 focus:ring-slate-900 bg-slate-50 dark:bg-slate-900/60"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">Brand</label>
                            <input
                              type="text"
                              value={item.brand || ''}
                              onChange={(e) => handleUpdateItem(item.tempId, 'brand', e.target.value)}
                              placeholder="Brand"
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">Model / Spec</label>
                            <input
                              type="text"
                              value={item.model || ''}
                              onChange={(e) => handleUpdateItem(item.tempId, 'model', e.target.value)}
                              placeholder="Model / Spec"
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 dark:text-white font-mono"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">Unit</label>
                            <input
                              type="text"
                              value={item.unit || 'PCS'}
                              onChange={(e) => handleUpdateItem(item.tempId, 'unit', e.target.value)}
                              className="w-full px-2 py-1.5 text-center font-sans text-xs border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 dark:text-white uppercase font-medium"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">Qty</label>
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateItem(
                                  item.tempId,
                                  'quantity',
                                  Math.max(1, parseInt(e.target.value, 10) || 1)
                                )
                              }
                              className="w-full px-2 py-1.5 text-center font-mono text-xs border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-1 focus:ring-slate-900 bg-white dark:bg-slate-900 dark:text-white font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">Price (AED)</label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.unitPriceAed}
                              onChange={(e) =>
                                handleUpdateItem(
                                  item.tempId,
                                  'unitPriceAed',
                                  Math.max(0, parseFloat(e.target.value) || 0)
                                )
                              }
                              className="w-full px-2 py-1.5 text-right font-mono text-xs border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-1 focus:ring-slate-900 bg-white dark:bg-slate-900 dark:text-white font-bold"
                            />
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-700 text-xs">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">Line Total:</span>
                          <span className="font-bold font-mono text-slate-900 dark:text-white">
                            {lineTotal.toFixed(2)} AED
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop View: Full Data Table (>= sm) */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        <th className="py-2.5 px-3 w-10 text-center">#</th>
                        <th className="py-2.5 px-3 min-w-[200px]">Item Name / Description *</th>
                        <th className="py-2.5 px-3 w-40">Brand / Model / Spec</th>
                        <th className="py-2.5 px-2 w-20 text-center">Unit</th>
                        <th className="py-2.5 px-2 w-20 text-center">Qty</th>
                        <th className="py-2.5 px-3 w-32 text-right">Unit Price (AED)</th>
                        <th className="py-2.5 px-3 w-32 text-right">Line Total (AED)</th>
                        <th className="py-2.5 px-3 w-12 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700 font-mono">
                      {items.map((item, idx) => {
                        const lineTotal = Math.max(0, item.quantity * item.unitPriceAed);
                        return (
                          <tr key={item.tempId} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="py-2.5 px-3 text-center text-slate-400 font-sans">{idx + 1}</td>
                            <td className="py-2 px-3 font-sans">
                              <input
                                type="text"
                                required
                                value={item.itemName}
                                onChange={(e) => handleUpdateItem(item.tempId, 'itemName', e.target.value)}
                                placeholder="Item / Product Name..."
                                className="w-full px-2.5 py-1 text-xs border border-slate-300 dark:border-slate-600 rounded-md focus:ring-1 focus:ring-slate-900 bg-white dark:bg-slate-800 dark:text-white font-medium"
                              />
                              <input
                                type="text"
                                value={item.itemDescription || ''}
                                onChange={(e) => handleUpdateItem(item.tempId, 'itemDescription', e.target.value)}
                                placeholder="Detailed description / remarks (e.g. As is condition)..."
                                className="w-full px-2.5 py-0.5 mt-1 text-[11px] border border-slate-200 dark:border-slate-700 rounded text-slate-500 dark:text-slate-400 focus:ring-1 focus:ring-slate-900 bg-slate-50/60 dark:bg-slate-900/60"
                              />
                            </td>
                            <td className="py-2 px-3 font-sans space-y-1">
                              <input
                                type="text"
                                value={item.brand || ''}
                                onChange={(e) => handleUpdateItem(item.tempId, 'brand', e.target.value)}
                                placeholder="Brand (e.g. Fibramatic)"
                                className="w-full px-2 py-0.5 text-[11px] border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-800 dark:text-white"
                              />
                              <input
                                type="text"
                                value={item.model || ''}
                                onChange={(e) => handleUpdateItem(item.tempId, 'model', e.target.value)}
                                placeholder="Model (e.g. FD-450 Pro)"
                                className="w-full px-2 py-0.5 text-[11px] border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-800 dark:text-white font-mono"
                              />
                            </td>
                            <td className="py-2 px-2 text-center">
                              <input
                                type="text"
                                value={item.unit || 'PCS'}
                                onChange={(e) => handleUpdateItem(item.tempId, 'unit', e.target.value)}
                                className="w-16 px-1.5 py-1 text-center font-sans text-xs border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 dark:text-white uppercase font-medium"
                              />
                            </td>
                            <td className="py-2 px-2 text-center">
                              <input
                                type="number"
                                min="1"
                                step="1"
                                value={item.quantity}
                                onChange={(e) =>
                                  handleUpdateItem(
                                    item.tempId,
                                    'quantity',
                                    Math.max(1, parseInt(e.target.value, 10) || 1)
                                  )
                                }
                                className="w-16 px-1.5 py-1 text-center font-mono text-xs border border-slate-300 dark:border-slate-600 rounded-md focus:ring-1 focus:ring-slate-900 bg-white dark:bg-slate-800 dark:text-white font-bold"
                              />
                            </td>
                            <td className="py-2 px-3 text-right">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.unitPriceAed}
                                onChange={(e) =>
                                  handleUpdateItem(
                                    item.tempId,
                                    'unitPriceAed',
                                    Math.max(0, parseFloat(e.target.value) || 0)
                                  )
                                }
                                className="w-28 px-2 py-1 text-right font-mono text-xs border border-slate-300 dark:border-slate-600 rounded-md focus:ring-1 focus:ring-slate-900 bg-white dark:bg-slate-800 dark:text-white font-bold"
                              />
                            </td>
                            <td className="py-2 px-3 text-right font-bold text-slate-900 dark:text-white font-mono text-xs">
                              {lineTotal.toFixed(2)}
                            </td>
                            <td className="py-2 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.tempId)}
                                className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded transition-colors cursor-pointer"
                                title="Remove item"
                              >
                                <Trash2 className="h-4 w-4" />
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

        {/* Section 3: Notes & Financial Summary (2-Column Grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 3A: Proposal Notes & Commercial Conditions */}
          <Card className="border-slate-200 shadow-xs bg-white dark:bg-slate-800 p-5 space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1 flex items-center space-x-1.5">
                <FileText className="h-4 w-4 text-slate-500" />
                <span>Proposal Notes & Remarks (Optional)</span>
              </label>
              <textarea
                rows={5}
                placeholder="Optional internal or client-facing notes, delivery terms, or special remarks..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-slate-900 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans"
              />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Optional commercial notes. No automatic boilerplate or legal clauses injected.
              </p>
            </div>
          </Card>

          {/* 3B: Pure Financial Breakdown (100% VAT-Free) */}
          <Card className="border-slate-200 shadow-xs bg-slate-50/70 dark:bg-slate-800/70 p-5 space-y-4 font-mono text-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-slate-600 dark:text-slate-300 font-sans">
                <span className="font-medium">Items Subtotal:</span>
                <span className="font-bold text-slate-900 dark:text-white font-mono text-sm">
                  {grossSubtotal.toFixed(2)} AED
                </span>
              </div>

              {/* Commercial Discount Input */}
              <div className="flex justify-between items-center text-rose-600 dark:text-rose-400 font-sans">
                <span className="font-medium">Commercial Discount (AED):</span>
                <div className="flex items-center space-x-1">
                  <span>-</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={overallDiscountAed}
                    onChange={(e) => setOverallDiscountAed(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-28 px-2 py-1 text-right font-mono text-xs border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900 rounded-md text-rose-600 dark:text-rose-400 font-bold focus:ring-1 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-700 pt-1"></div>
            </div>

            {/* Highlight Grand Total Banner */}
            <div className="bg-slate-900 text-white rounded-xl p-4 flex justify-between items-center shadow-inner">
              <span className="text-xs font-bold uppercase tracking-wider font-sans">GRAND TOTAL (AED):</span>
              <span className="text-xl font-black text-amber-400 font-mono">
                {grandTotal.toFixed(2)} AED
              </span>
            </div>
          </Card>
        </div>

        {/* Section 4: Bottom Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row justify-end items-stretch sm:items-center gap-2.5 sm:space-x-3 pt-3 border-t border-slate-200 dark:border-slate-700">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancelClick}
            disabled={isSaving}
            className="w-full sm:w-auto justify-center py-2.5 sm:py-2 text-xs font-semibold cursor-pointer"
          >
            Cancel / Back to Preview
          </Button>
          <Button
            type="submit"
            disabled={isSaving}
            className="w-full sm:w-auto justify-center bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-6 py-2.5 sm:py-2 shadow-xs cursor-pointer"
          >
            <Save className="w-4 h-4 mr-1.5" />
            {isSaving
              ? isEditMode
                ? 'Saving Changes...'
                : 'Creating Proposal...'
              : isEditMode
              ? 'Save Changes'
              : 'Create Commercial Quotation'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default StandaloneCommercialQuotationEditor;
