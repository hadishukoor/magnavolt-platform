import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  ArrowLeft,
  Save,
  Package,
  FileCheck,
  Building2,
  Calendar,
  CreditCard,
  Percent,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { ClientSelector } from '../common/ClientSelector';
import { CustomerSearchDto, CustomerDetailDto } from '../../services/customerService';
import { useParts } from '../../features/parts/hooks/useParts';
import { useCreateCommercialInvoice } from '../../features/invoices/hooks/useInvoices';
import { CommercialInvoiceItemInputDto } from '../../types/invoice.types';
import { useToastStore } from '../../store/useToastStore';

interface CommercialItemState extends CommercialInvoiceItemInputDto {
  tempId: string;
}

const COMMON_EQUIPMENT_TEMPLATES = [
  {
    itemName: 'Industrial Dry Cleaning Machine FD-450 Pro',
    brand: 'Fibramatic',
    model: 'FD-450 Pro',
    unit: 'UNIT',
    unitPriceAed: 48500,
    itemDescription: 'High-capacity commercial dry cleaning unit with closed-circuit refrigeration and microprocessor control.',
  },
  {
    itemName: 'Commercial Utility Steam Press SP-200',
    brand: 'Ghidini',
    model: 'SP-200 Heavy Duty',
    unit: 'UNIT',
    unitPriceAed: 18500,
    itemDescription: 'Pneumatic commercial laundry steam press with polished stainless steel head and vacuum buck.',
  },
  {
    itemName: 'Dual-Gun Cold & Hot Spotting Table ST-80',
    brand: 'Ghidini',
    model: 'ST-80 Deluxe',
    unit: 'SET',
    unitPriceAed: 9800,
    itemDescription: 'Stainless steel chemical spotting table equipped with dual steam/air spotting guns and suction arm.',
  },
  {
    itemName: 'ABB ACS880 Industrial VFD Unit 75kW',
    brand: 'ABB',
    model: 'ACS880-01',
    unit: 'PCS',
    unitPriceAed: 14500,
    itemDescription: 'Heavy-duty variable speed drive unit with IP55 enclosure and direct torque control.',
  },
];

const PROPOSAL_TITLE_SUGGESTIONS = [
  'Commercial Equipment & Machinery Supply',
  'Industrial Machinery Supply & Delivery',
  'Commercial Laundry Equipment Supply',
  'Electrical Hardware & Component Supply',
  'Variable Frequency Drive (VFD) System Supply',
];

const UNIT_OPTIONS = ['PCS', 'UNIT', 'SET', 'JOB', 'LOT', 'MTR', 'KG', 'BOX'];

export const StandaloneCommercialInvoiceEditor: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToastStore();
  const createCommercialMutation = useCreateCommercialInvoice();
  const { data: catalogParts } = useParts();

  // Section 1: Customer & Client Details
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerSearchDto | CustomerDetailDto | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [serviceAddress, setServiceAddress] = useState('');
  const [customerTrn, setCustomerTrn] = useState('');

  // Section 2: Invoice & Commercial Details
  const [projectName, setProjectName] = useState('Commercial Equipment & Machinery Supply');
  const [customerReference, setCustomerReference] = useState('');
  const [attentionTo, setAttentionTo] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Net 30 Days');
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });

  // Section 3: Line Items
  const [items, setItems] = useState<CommercialItemState[]>([
    {
      tempId: 'item-1',
      partId: null,
      itemName: 'Industrial Dry Cleaning Machine FD-450 Pro',
      brand: 'Fibramatic',
      model: 'FD-450 Pro',
      unit: 'UNIT',
      quantity: 1,
      unitPriceAed: 48500,
      discountAmountAed: 0,
      itemDescription: 'High-capacity commercial dry cleaning unit with closed-circuit refrigeration and microprocessor control.',
      itemType: 'Product',
      sortOrder: 1,
    },
  ]);

  // Section 4: Taxes & Discounts
  const [discountAmountAed, setDiscountAmountAed] = useState(0);
  const [isVatApplied, setIsVatApplied] = useState(true);
  const [vatRate] = useState(5.0);
  const [notes, setNotes] = useState('');

  // Section 5: Bank Override (optional)
  const [hasBankOverride, setHasBankOverride] = useState(false);
  const [overrideBankName, setOverrideBankName] = useState('');
  const [overrideBankAccountName, setOverrideBankAccountName] = useState('');
  const [overrideIban, setOverrideIban] = useState('');
  const [overrideSwiftCode, setOverrideSwiftCode] = useState('');

  // Auto-fill when client is selected
  const handleSelectClient = (customer: CustomerSearchDto | CustomerDetailDto | null) => {
    setSelectedCustomer(customer);
    if (!customer) return;

    setCustomerName(`${customer.firstName || ''} ${customer.lastName || ''}`.trim());
    setCompanyName((customer as any).company?.companyName || (customer as any).companyName || '');
    setCustomerPhone(customer.phone || '');
    setCustomerEmail(customer.email || '');
    setServiceAddress((customer as any).company?.address || (customer as any).address || '');
    setCustomerTrn((customer as any).company?.trnNumber || (customer as any).trnNumber || '');

  };

  // Calculations
  const grossSubtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const lineTotal = (item.quantity || 1) * (item.unitPriceAed || 0) - (item.discountAmountAed || 0);
      return sum + Math.max(0, lineTotal);
    }, 0);
  }, [items]);

  const effectiveDiscount = useMemo(() => {
    return Math.min(grossSubtotal, Math.max(0, discountAmountAed));
  }, [grossSubtotal, discountAmountAed]);

  const taxableSubtotal = useMemo(() => {
    return Math.max(0, grossSubtotal - effectiveDiscount);
  }, [grossSubtotal, effectiveDiscount]);

  const vatAmount = useMemo(() => {
    if (!isVatApplied) return 0;
    return Math.round(taxableSubtotal * (vatRate / 100) * 100) / 100;
  }, [isVatApplied, taxableSubtotal, vatRate]);

  const grandTotal = useMemo(() => {
    return taxableSubtotal + vatAmount;
  }, [taxableSubtotal, vatAmount]);

  // Item helpers
  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        tempId: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        partId: null,
        itemName: '',
        brand: '',
        model: '',
        unit: 'PCS',
        quantity: 1,
        unitPriceAed: 0,
        discountAmountAed: 0,
        itemDescription: '',
        itemType: 'Product',
        sortOrder: prev.length + 1,
      },
    ]);
  };

  const handleRemoveItem = (tempId: string) => {
    if (items.length <= 1) {
      addToast({ type: 'warning', title: 'Minimum Items', description: 'Commercial invoice must contain at least 1 item.' });
      return;
    }
    setItems((prev) => prev.filter((i) => i.tempId !== tempId));
  };

  const handleUpdateItem = (tempId: string, updates: Partial<CommercialItemState>) => {
    setItems((prev) =>
      prev.map((item) => (item.tempId === tempId ? { ...item, ...updates } : item))
    );
  };

  const handleAddTemplate = (tpl: typeof COMMON_EQUIPMENT_TEMPLATES[0]) => {
    setItems((prev) => [
      ...prev,
      {
        tempId: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        partId: null,
        itemName: tpl.itemName,
        brand: tpl.brand,
        model: tpl.model,
        unit: tpl.unit,
        quantity: 1,
        unitPriceAed: tpl.unitPriceAed,
        discountAmountAed: 0,
        itemDescription: tpl.itemDescription,
        itemType: 'Product',
        sortOrder: prev.length + 1,
      },
    ]);
    addToast({ type: 'info', title: 'Template Added', description: `Added ${tpl.itemName}` });
  };

  const handleAddCatalogPart = (partIdStr: string) => {
    const pId = Number(partIdStr);
    if (!pId || !catalogParts) return;
    const part = catalogParts.find((p) => p.id === pId);
    if (!part) return;

    setItems((prev) => [
      ...prev,
      {
        tempId: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        partId: part.id,
        itemName: part.partName,
        brand: (part as any).manufacturer || '',
        model: part.partNumber || '',
        unit: 'PCS',
        quantity: 1,
        unitPriceAed: part.defaultSellingPriceAed || 0,
        discountAmountAed: 0,
        itemDescription: part.description || part.partName,
        itemType: 'Product',
        sortOrder: prev.length + 1,
      },
    ]);
    addToast({ type: 'info', title: 'Catalog Part Added', description: `Added ${part.partName}` });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim() && !companyName.trim()) {
      addToast({
        type: 'error',
        title: 'Validation Error',
        description: 'Please specify a Customer Name or Company Name for the invoice.',
      });
      return;
    }

    if (items.length === 0) {
      addToast({
        type: 'error',
        title: 'Validation Error',
        description: 'Commercial invoice must contain at least 1 line item.',
      });
      return;
    }

    for (let i = 0; i < items.length; i++) {
      const itm = items[i];
      if (!itm.itemName?.trim() && !itm.itemDescription?.trim()) {
        addToast({
          type: 'error',
          title: 'Validation Error',
          description: `Line item #${i + 1} must have an item name or description.`,
        });
        return;
      }
      if (itm.quantity <= 0) {
        addToast({
          type: 'error',
          title: 'Validation Error',
          description: `Line item #${i + 1} must have a quantity of 1 or more.`,
        });
        return;
      }
    }

    const payload = {
      customerId: selectedCustomer?.id || null,
      customerName: customerName.trim() || undefined,
      companyName: companyName.trim() || undefined,
      customerPhone: customerPhone.trim() || undefined,
      customerEmail: customerEmail.trim() || undefined,
      customerTrn: customerTrn.trim() || undefined,
      serviceAddress: serviceAddress.trim() || undefined,
      projectName: projectName.trim() || undefined,
      customerReference: customerReference.trim() || undefined,
      attentionTo: attentionTo.trim() || undefined,
      paymentTerms: paymentTerms.trim() || undefined,
      invoiceDate: invoiceDate ? new Date(invoiceDate).toISOString() : undefined,
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      discountAmountAed: effectiveDiscount,
      isVatApplied,
      vatRate,
      notes: notes.trim() || undefined,
      hasBankOverride,
      overrideBankName: hasBankOverride ? overrideBankName.trim() || undefined : undefined,
      overrideBankAccountName: hasBankOverride ? overrideBankAccountName.trim() || undefined : undefined,
      overrideIban: hasBankOverride ? overrideIban.trim() || undefined : undefined,
      overrideSwiftCode: hasBankOverride ? overrideSwiftCode.trim() || undefined : undefined,
      items: items.map((item, idx) => ({
        partId: item.partId,
        itemName: item.itemName?.trim() || null,
        itemDescription: item.itemDescription?.trim() || item.itemName?.trim() || 'Commercial item',
        brand: item.brand?.trim() || null,
        model: item.model?.trim() || null,
        unit: item.unit || 'PCS',
        quantity: item.quantity,
        unitPriceAed: item.unitPriceAed,
        discountAmountAed: item.discountAmountAed || 0,
        itemType: item.itemType || 'Product',
        sortOrder: idx + 1,
      })),
    };

    try {
      const createdInvoice = await createCommercialMutation.mutateAsync(payload);
      navigate(`/admin/invoices/${createdInvoice.id}`);
    } catch {
      // Error handled by mutation hook toast
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate('/admin/invoices')}
            className="border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Invoices
          </Button>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                New Commercial Tax Invoice
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                Direct Commercial
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Stand-alone commercial equipment, machinery & product supply invoice with 5% UAE VAT & continuous sequence numbering.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate('/admin/invoices')}
            className="border-slate-300"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={createCommercialMutation.isPending}
            onClick={handleSubmit}
            className="bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold shadow-sm"
          >
            {createCommercialMutation.isPending ? (
              <>
                <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Generating Invoice...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-1.5" />
                Generate Commercial Tax Invoice
              </>
            )}
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Client & Billing Information */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50/80 border-b border-slate-100 py-3 px-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Building2 className="h-4 w-4 text-[#E09C47]" />
                <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  1. Client / Billed Party Details
                </CardTitle>
              </div>
              <span className="text-xs text-slate-500">Auto-fill or enter custom commercial party details</span>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {/* Search Client */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Search Registered Client / Corporate Account (Optional)
              </label>
              <ClientSelector
                selectedCustomer={selectedCustomer}
                onSelectClient={handleSelectClient}
                placeholder="Search by company name, contact person, phone, or TRN..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company / Organization Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Al Habtoor Contracting LLC"
                  className="h-9 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Person / Attn <span className="text-red-500">*</span>
                </label>
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Eng. Mohammed Al Zaabi"
                  className="h-9 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone / WhatsApp Number
                </label>
                <Input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+971 50 123 4567"
                  className="h-9 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="billing@company.ae"
                  className="h-9 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Client TRN (Tax Registration Number)
                </label>
                <Input
                  value={customerTrn}
                  onChange={(e) => setCustomerTrn(e.target.value)}
                  placeholder="100XXXXXXXXX003"
                  className="h-9 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Site / Delivery Address
                </label>
                <Input
                  value={serviceAddress}
                  onChange={(e) => setServiceAddress(e.target.value)}
                  placeholder="e.g. Musaffah Industrial Area, Abu Dhabi"
                  className="h-9 text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Invoice & Project Metadata */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50/80 border-b border-slate-100 py-3 px-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-[#E09C47]" />
              <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                2. Invoice Details & Terms
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="lg:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Project / Invoice Title <span className="text-red-500">*</span>
                </label>
                <Input
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Commercial Equipment & Machinery Supply"
                  className="h-9 text-sm font-medium"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {PROPOSAL_TITLE_SUGGESTIONS.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setProjectName(sug)}
                      className="text-[11px] bg-slate-100 hover:bg-amber-50 hover:text-amber-900 text-slate-600 px-2 py-0.5 rounded border border-slate-200 transition-colors"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Client PO / Reference Code
                </label>
                <Input
                  value={customerReference}
                  onChange={(e) => setCustomerReference(e.target.value)}
                  placeholder="e.g. PO-2026-0891"
                  className="h-9 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Terms
                </label>
                <Input
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  placeholder="e.g. Net 30 Days"
                  className="h-9 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Invoice Date
                </label>
                <Input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Due Date
                </label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Attention To / Department
                </label>
                <Input
                  value={attentionTo}
                  onChange={(e) => setAttentionTo(e.target.value)}
                  placeholder="e.g. Procurement & Accounts Department"
                  className="h-9 text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Commercial Line Items */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50/80 border-b border-slate-100 py-3 px-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <Package className="h-4 w-4 text-[#E09C47]" />
                <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  3. Commercial Line Items & Pricing ({items.length})
                </CardTitle>
              </div>

              {/* Quick Template and Catalog selectors */}
              <div className="flex flex-wrap items-center gap-2">
                {catalogParts && catalogParts.length > 0 && (
                  <select
                    className="text-xs bg-white border border-slate-300 rounded px-2 py-1 text-slate-700 focus:outline-none focus:border-[#E09C47]"
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddCatalogPart(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                  >
                    <option value="" disabled>
                      + Insert from Parts Catalog...
                    </option>
                    {catalogParts.slice(0, 20).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.partName} ({p.partNumber}) - {p.defaultSellingPriceAed} AED
                      </option>
                    ))}
                  </select>
                )}

                <div className="flex items-center gap-1">
                  {COMMON_EQUIPMENT_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.itemName}
                      type="button"
                      onClick={() => handleAddTemplate(tpl)}
                      className="text-[11px] bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-900 border border-slate-200 px-2 py-1 rounded transition-colors"
                      title={tpl.itemDescription}
                    >
                      + {tpl.brand} {tpl.model}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="space-y-3">
              {items.map((item, index) => {
                const lineTotal = Math.max(
                  0,
                  (item.quantity || 1) * (item.unitPriceAed || 0) - (item.discountAmountAed || 0)
                );

                return (
                  <div
                    key={item.tempId}
                    className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="w-6 h-6 flex items-center justify-center rounded-full bg-[#0A1628] text-white text-xs font-bold">
                          {index + 1}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                          {item.itemName || 'Untitled Line Item'}
                        </span>
                      </div>

                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <span className="text-xs text-slate-500 block">Line Total</span>
                          <span className="text-sm font-black text-[#0A1628]">
                            {lineTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED
                          </span>
                        </div>
                        {items.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleRemoveItem(item.tempId)}
                            className="h-8 w-8 p-0 text-red-500 border-red-200 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
                      <div className="lg:col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Item Name / Model Title <span className="text-red-500">*</span>
                        </label>
                        <Input
                          value={item.itemName || ''}
                          onChange={(e) => handleUpdateItem(item.tempId, { itemName: e.target.value })}
                          placeholder="e.g. Industrial VFD Unit 75kW"
                          className="h-8 text-xs font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Brand / Manufacturer
                        </label>
                        <Input
                          value={item.brand || ''}
                          onChange={(e) => handleUpdateItem(item.tempId, { brand: e.target.value })}
                          placeholder="e.g. ABB"
                          className="h-8 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Model / Part No
                        </label>
                        <Input
                          value={item.model || ''}
                          onChange={(e) => handleUpdateItem(item.tempId, { model: e.target.value })}
                          placeholder="e.g. ACS880-01"
                          className="h-8 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Unit of Measure
                        </label>
                        <select
                          value={item.unit || 'PCS'}
                          onChange={(e) => handleUpdateItem(item.tempId, { unit: e.target.value })}
                          className="h-8 w-full text-xs bg-white border border-slate-300 rounded px-2 text-slate-700"
                        >
                          {UNIT_OPTIONS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Quantity <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="number"
                          min="1"
                          step="1"
                          value={item.quantity}
                          onChange={(e) =>
                            handleUpdateItem(item.tempId, { quantity: Math.max(1, parseInt(e.target.value) || 1) })
                          }
                          className="h-8 text-xs font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Unit Price (AED) <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPriceAed}
                          onChange={(e) =>
                            handleUpdateItem(item.tempId, {
                              unitPriceAed: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          className="h-8 text-xs font-bold text-slate-900"
                        />
                      </div>

                      <div className="lg:col-span-5">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Technical Specifications & Scope Description
                        </label>
                        <Input
                          value={item.itemDescription}
                          onChange={(e) => handleUpdateItem(item.tempId, { itemDescription: e.target.value })}
                          placeholder="Provide detailed technical specs, inclusions, and operational parameters..."
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddItem}
              className="w-full border-dashed border-slate-300 hover:border-amber-400 hover:bg-amber-50/50 text-slate-700 font-bold py-2 flex items-center justify-center space-x-1.5"
            >
              <Plus className="h-4 w-4 text-[#E09C47]" />
              <span>Add Another Commercial Line Item</span>
            </Button>
          </CardContent>
        </Card>

        {/* Section 4: Financial Summary & VAT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            {/* Notes / Special Terms */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50/80 border-b border-slate-100 py-3 px-4">
                <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Commercial Remarks & Payment Conditions
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional remarks, shipment notice, warranty conditions, or delivery milestones..."
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-md focus:outline-none focus:border-[#E09C47] text-slate-800"
                />
              </CardContent>
            </Card>

            {/* Bank Payment Remittance */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50/80 border-b border-slate-100 py-3 px-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="h-4 w-4 text-[#E09C47]" />
                    <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                      Bank Payment Remittance Details (UAE)
                    </CardTitle>
                  </div>
                  <label className="flex items-center space-x-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasBankOverride}
                      onChange={(e) => setHasBankOverride(e.target.checked)}
                      className="rounded text-[#E09C47] focus:ring-[#E09C47]"
                    />
                    <span>Custom Bank Override</span>
                  </label>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                {hasBankOverride ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Beneficiary Name</label>
                      <Input
                        value={overrideBankAccountName}
                        onChange={(e) => setOverrideBankAccountName(e.target.value)}
                        placeholder="MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C"
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Bank Name</label>
                      <Input
                        value={overrideBankName}
                        onChange={(e) => setOverrideBankName(e.target.value)}
                        placeholder="RAK Bank"
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">IBAN (AED)</label>
                      <Input
                        value={overrideIban}
                        onChange={(e) => setOverrideIban(e.target.value)}
                        placeholder="AE100400000039375724001"
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">SWIFT / BIC</label>
                      <Input
                        value={overrideSwiftCode}
                        onChange={(e) => setOverrideSwiftCode(e.target.value)}
                        placeholder="Optional SWIFT code"
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
                    <p className="font-bold text-[#0A1628]">Default Corporate Bank Account:</p>
                    <p><span className="text-slate-500">Beneficiary:</span> Magnavolt Technical Services LLC - S.P.C</p>
                    <p><span className="text-slate-500">Bank:</span> RAK Bank</p>
                    <p><span className="text-slate-500">Branch:</span> Mussaffah, Abu Dhabi</p>
                    <p><span className="text-slate-500">Account No:</span> <span className="font-mono font-semibold text-slate-800">0393735724001</span></p>
                    <p><span className="text-slate-500">IBAN (AED):</span> <span className="font-mono font-bold text-[#E09C47]">AE100400000039375724001</span></p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Financial Summary Panel */}
          <div className="lg:col-span-5">
            <Card className="border-slate-200 shadow-sm sticky top-6">
              <CardHeader className="bg-[#0A1628] text-white py-3 px-4 rounded-t-lg">
                <div className="flex items-center space-x-2">
                  <Percent className="h-4 w-4 text-[#E09C47]" />
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-white">
                    Commercial Financial Summary (AED)
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                {/* Gross Subtotal */}
                <div className="flex justify-between items-center text-sm py-1 border-b border-slate-100">
                  <span className="text-slate-600 font-medium">Gross Subtotal:</span>
                  <span className="font-bold text-slate-900">
                    {grossSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED
                  </span>
                </div>

                {/* Overall Discount */}
                <div className="space-y-1.5 py-1 border-b border-slate-100">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600 font-medium">Commercial Discount:</span>
                    <span className="font-bold text-red-600">
                      -{effectiveDiscount.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-slate-400">Discount Amount:</span>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={discountAmountAed}
                      onChange={(e) => setDiscountAmountAed(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="h-7 text-xs w-28 text-right font-bold"
                    />
                  </div>
                </div>

                {/* Taxable Subtotal */}
                <div className="flex justify-between items-center text-sm py-1 border-b border-slate-100">
                  <span className="text-slate-600 font-medium">Taxable Subtotal:</span>
                  <span className="font-bold text-slate-900">
                    {taxableSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED
                  </span>
                </div>

                {/* UAE VAT 5% Toggle */}
                <div className="py-2 border-b border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isVatApplied}
                        onChange={(e) => setIsVatApplied(e.target.checked)}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-sm font-semibold text-slate-700">Apply UAE VAT (5.00%)</span>
                    </label>
                    <span className="text-xs font-black px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
                      {isVatApplied ? '5% APPLIED' : 'EXEMPT'}
                    </span>
                  </div>

                  {isVatApplied && (
                    <div className="flex justify-between items-center text-sm text-slate-700">
                      <span className="text-xs text-slate-500">VAT (5% FTA standard rate):</span>
                      <span className="font-bold text-slate-900">
                        +{vatAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED
                      </span>
                    </div>
                  )}
                </div>

                {/* Grand Total Display */}
                <div className="p-4 rounded-lg bg-[#0A1628] text-white space-y-1">
                  <div className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">
                    Total Amount Payable (AED)
                  </div>
                  <div className="text-2xl font-black text-[#E09C47] tracking-tight">
                    {grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Continuous sequence number INV-YYYY-XXXX will be assigned upon generation.
                  </p>
                </div>

                {/* Submit button */}
                <Button
                  type="submit"
                  disabled={createCommercialMutation.isPending}
                  className="w-full bg-[#E09C47] hover:bg-[#CD832A] text-white font-black py-2.5 shadow-md flex items-center justify-center space-x-2"
                >
                  {createCommercialMutation.isPending ? (
                    <>
                      <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Creating Commercial Invoice...
                    </>
                  ) : (
                    <>
                      <FileCheck className="h-4 w-4" />
                      <span>Issue Commercial Tax Invoice</span>
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
};
