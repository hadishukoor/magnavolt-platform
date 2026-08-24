import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useLocation, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  useInvoiceDetail,
  useUpdateInvoiceCommercial,
  useUpdateInvoiceItems,
  useFinalizeInvoice,
  useRecordInvoicePayment,
} from '../../features/invoices/hooks/useInvoices';
import { invoiceService } from '../../services/invoiceService';
import { partService } from '../../services/partService';
import { useToastStore } from '../../store/useToastStore';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import {
  Receipt,
  ChevronLeft,
  Download,
  Plus,
  Trash2,
  Lock,
  DollarSign,
  CreditCard,
  AlertCircle,
} from 'lucide-react';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { CommercialTraceabilityChain } from '../../components/common/CommercialTraceabilityChain';
import { InvoiceDocument } from '../../components/documents';
import { formatUaeDate } from '../../utils/dateUtils';
import { resolveDocumentBackNavigation } from '../../utils/navigationUtils';

export function TechnicianInvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const invoiceId = Number(id);
  const { addToast } = useToastStore();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const { data: invoice, isLoading, isError } = useInvoiceDetail(invoiceId);

  const backNav = resolveDocumentBackNavigation({
    role: 'tech',
    documentType: 'invoice',
    serviceRequestId: invoice?.serviceRequestId,
    serviceRequestReference: (invoice as any)?.serviceRequestReference,
    locationState: location.state,
    searchParams,
  });

  // Catalog Parts Query for Draft Editing
  const { data: catalogParts } = useQuery({
    queryKey: ['parts'],
    queryFn: partService.getAll,
  });

  // Mutations
  const updateCommercialMutation = useUpdateInvoiceCommercial();
  const updateItemsMutation = useUpdateInvoiceItems();
  const finalizeMutation = useFinalizeInvoice();
  const recordPaymentMutation = useRecordInvoicePayment();

  // Local state for Draft editing
  const [items, setItems] = useState<any[]>([]);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [isVatApplied, setIsVatApplied] = useState<boolean>(true);
  const [paymentTerms, setPaymentTerms] = useState<string>('Net 30 Days');

  // Parts Picker Dropdown
  const [partSearch, setPartSearch] = useState('');
  const [partDropdownOpen, setPartDropdownOpen] = useState(false);

  // Payment Recording Modal
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
  const [paymentReference, setPaymentReference] = useState<string>('');
  const [paymentNotes, setPaymentNotes] = useState<string>('');

  const isDraft = invoice?.status === 'Draft' || invoice?.status === 0;

  useEffect(() => {
    if (invoice) {
      setDiscountAmount(invoice.discountAmountAed || 0);
      setIsVatApplied(invoice.isVatApplied ?? true);
      setPaymentTerms(invoice.paymentTerms || 'Immediate Cash');
      setPaymentAmount(invoice.balanceDueAed || 0);
      if (invoice.items) {
        setItems(
          invoice.items.map((i) => ({
            partId: i.partId || null,
            itemDescription: i.itemDescription,
            quantity: i.quantity,
            unitPrice: i.unitPriceAed ?? 0,
          }))
        );
      }
    }
  }, [invoice]);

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
    setItems([
      ...items,
      {
        partId: part.id,
        itemDescription: `${part.partName} (${part.partNumber})`,
        quantity: 1,
        unitPrice: part.defaultSellingPriceAed || 0,
      },
    ]);
    setPartSearch('');
    setPartDropdownOpen(false);
  };

  const handleAddCustomItem = () => {
    setItems([
      ...items,
      {
        partId: null,
        itemDescription: 'New Line Item',
        quantity: 1,
        unitPrice: 0,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    setItems(items.map((it, idx) => (idx === index ? { ...it, [field]: value } : it)));
  };

  const handleSaveDraftChanges = async () => {
    try {
      await updateItemsMutation.mutateAsync({
        id: invoiceId,
        data: {
          items: items.map((i) => ({
            partId: i.partId,
            itemDescription: i.itemDescription,
            quantity: Number(i.quantity),
            unitPrice: Number(i.unitPrice),
          })),
        },
      });
      await updateCommercialMutation.mutateAsync({
        id: invoiceId,
        data: {
          discountAmountAed: Number(discountAmount),
          isVatApplied,
          paymentTerms,
        },
      });
      addToast({ type: 'success', title: 'Saved', description: 'Draft changes updated.' });
    } catch {
      // Toast handled by mutation
    }
  };

  const handleFinalizeInvoice = async () => {
    await finalizeMutation.mutateAsync(invoiceId);
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await recordPaymentMutation.mutateAsync({
        id: invoiceId,
        data: {
          amount: Number(paymentAmount),
          paymentMethod,
          paymentReference: paymentReference || undefined,
          notes: paymentNotes || undefined,
        },
      });
      setPaymentModalOpen(false);
    } catch {
      // Toast handled by mutation
    }
  };

  const handleDownloadPdf = async () => {
    try {
      const blob = await invoiceService.downloadPdf(invoiceId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice-${invoice?.invoiceNumber || invoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      addToast({ type: 'error', title: 'Download Failed', description: 'Could not generate invoice PDF.' });
    }
  };

  const handleWhatsApp = async () => {
    if (!invoice) return;
    const phone = (invoice as any).customerPhone || (invoice as any).phoneSnapshot;
    if (phone !== undefined && (!phone || phone.replace(/[^0-9]/g, '').length < 7)) {
      addToast({ type: 'warning', title: 'Customer Phone Unavailable', description: 'Customer WhatsApp number is not available.' });
      return;
    }
    try {
      const res = await invoiceService.getWhatsAppUrl(invoice.id);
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
        addToast({ type: 'error', title: 'WhatsApp Sharing Failed', description: 'Could not generate WhatsApp share link.' });
      }
    }
  };

  if (isLoading) {
    return <div className="py-20 text-center text-slate-400 text-xs font-medium">Loading invoice details...</div>;
  }

  if (isError || !invoice) {
    return (
      <div className="p-8 bg-white border border-slate-200 rounded-xl text-center space-y-3 shadow-sm">
        <AlertCircle className="h-10 w-10 text-[#E09C47] mx-auto" />
        <h3 className="text-base font-bold text-slate-900">Invoice Not Found or Access Denied</h3>
        <p className="text-xs text-slate-500">You may not have permission to view this invoice.</p>
        <Link to="/tech/invoices" className="inline-block mt-2 px-4 py-2 rounded-lg bg-slate-900 text-xs font-bold text-white">
          Back to Invoices
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs
        items={[
          { label: 'Field Operations', path: '/tech/jobs' },
          backNav.isReturnToJob
            ? { label: backNav.label, path: backNav.path }
            : { label: 'Invoices & Payments', path: '/tech/invoices' },
          { label: invoice.invoiceNumber || `INV #${invoiceId}` },
        ]}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <Link
            to={backNav.path}
            className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors"
            title={backNav.label}
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-bold text-sm text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
                {invoice.invoiceNumber}
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {String(invoice.status).toUpperCase()}
              </span>
              {(invoice.invoiceType === 'QuickFix' || invoice.invoiceType === 2 || invoice.invoiceType === 1) && (
                <QuickFixBadge size="xs" />
              )}
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              {invoice.companyName || invoice.customerName}
            </h1>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadPdf}
            className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>PDF</span>
          </button>

          <button
            onClick={handleWhatsApp}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-xs cursor-pointer"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>Share via WhatsApp</span>
          </button>

          {isDraft && (
            <button
              onClick={handleFinalizeInvoice}
              disabled={finalizeMutation.isPending}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              <span>Finalize & Issue</span>
            </button>
          )}

          {!isDraft && (invoice.balanceDueAed || 0) > 0 && (
            <button
              onClick={() => {
                setPaymentAmount(invoice.balanceDueAed || 0);
                setPaymentModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <DollarSign className="h-4 w-4" />
              <span>Record Settlement</span>
            </button>
          )}
        </div>
      </div>

      {/* Commercial Traceability Chain Bar */}
      <CommercialTraceabilityChain
        serviceRequestId={invoice.serviceRequestId}
        serviceRequestReference={invoice.serviceRequestReference}
        customerName={invoice.customerName}
        companyName={invoice.companyName}
        quotationId={invoice.quotationId}
        quotationNumber={invoice.quotationNumber}
        invoiceId={invoice.id}
        invoiceNumber={invoice.invoiceNumber}
        invoiceStatus={invoice.status}
        invoiceTotalAed={invoice.totalAmountAed}
        amountPaidAed={invoice.amountPaidAed}
        balanceDueAed={invoice.balanceDueAed}
        isQuickFix={invoice.invoiceType === 'QuickFix' || invoice.invoiceType === 2 || invoice.invoiceType === 1}
        rolePrefix="tech"
      />

      {/* If Finalized / Issued: Render Official Enterprise Tax Invoice Letterhead */}
      {!isDraft ? (
        <InvoiceDocument invoice={invoice} rolePrefix="tech" />
      ) : (
        <>
          {/* Financial Status Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white sm:border sm:border-slate-200 p-4 sm:p-5 sm:rounded-xl sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200">
              <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Grand Total (Inc VAT)</div>
              <div className="text-xl font-black text-slate-900 font-mono mt-1">
                {invoice.totalAmountAed?.toFixed(2)} AED
              </div>
            </div>

            <div className="bg-white sm:border sm:border-slate-200 p-4 sm:p-5 sm:rounded-xl sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200">
              <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Amount Settled</div>
              <div className="text-xl font-black text-emerald-700 font-mono mt-1">
                {invoice.amountPaidAed?.toFixed(2) || '0.00'} AED
              </div>
            </div>

            <div className="bg-white sm:border sm:border-slate-200 p-4 sm:p-5 sm:rounded-xl sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200">
              <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Balance Due</div>
              <div className="text-xl font-black text-[#E09C47] font-mono mt-1">
                {invoice.balanceDueAed?.toFixed(2)} AED
              </div>
            </div>
          </div>

          {/* Invoice Line Items (Draft Editing Mode) */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-6 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                <Receipt className="h-4 w-4 text-[#E09C47]" />
                <span>Line Items & Spare Parts</span>
              </h2>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleAddCustomItem}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center space-x-1"
                >
                  <Plus className="h-3.5 w-3.5 text-[#E09C47]" />
                  <span>Add Line</span>
                </button>
              </div>
            </div>

            {/* Draft Parts Picker Dropdown */}
            <div className="relative">
              <input
                type="text"
                value={partSearch}
                onFocus={() => setPartDropdownOpen(true)}
                onChange={(e) => {
                  setPartSearch(e.target.value);
                  setPartDropdownOpen(true);
                }}
                placeholder="Search spare parts catalog to add to this invoice..."
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
              />

              {partDropdownOpen && (
                <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl z-30 max-h-52 overflow-y-auto divide-y divide-slate-100">
                  {filteredCatalog.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400">No matching parts.</div>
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

            {/* Items Table */}
            <div className="space-y-2.5">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row gap-2.5 bg-slate-50 p-3 rounded-lg border border-slate-200 items-start sm:items-center"
                >
                  <div className="flex-1 w-full">
                    <input
                      type="text"
                      value={item.itemDescription}
                      onChange={(e) => handleItemChange(idx, 'itemDescription', e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>

                  <div className="flex items-center space-x-2 w-full sm:w-auto justify-between sm:justify-end text-xs">
                    <div className="flex items-center space-x-1">
                      <span className="text-[10px] text-slate-500 font-bold">Qty:</span>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))}
                        className="w-14 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-900 font-mono text-center"
                      />
                    </div>

                    <div className="flex items-center space-x-1">
                      <span className="text-[10px] text-slate-500 font-bold">Price:</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(idx, 'unitPrice', Number(e.target.value))}
                        className="w-20 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs text-slate-900 font-mono text-right"
                      />
                    </div>

                    <div className="w-24 text-right font-black text-slate-900 font-mono">
                      {((item.quantity || 0) * (item.unitPrice || 0)).toFixed(2)} AED
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      disabled={items.length === 1}
                      className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Save Draft Changes Button */}
            <div className="flex justify-end pt-2">
              <button
                onClick={handleSaveDraftChanges}
                disabled={updateItemsMutation.isPending || updateCommercialMutation.isPending}
                className="px-4 py-2.5 rounded-lg bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold text-xs transition-all shadow-xs"
              >
                {updateItemsMutation.isPending ? 'Saving...' : 'Save Draft Item Changes'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Recorded Payments History */}
      <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-6 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-3">
        <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center space-x-2 border-b border-slate-100 pb-2">
          <CreditCard className="h-4 w-4 text-emerald-600" />
          <span>Settlement Records ({invoice.payments?.length || 0})</span>
        </h2>

        {(!invoice.payments || invoice.payments.length === 0) ? (
          <p className="text-xs text-slate-500 py-3">No payments recorded against this invoice yet.</p>
        ) : (
          <div className="space-y-2">
            {invoice.payments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
              >
                <div>
                  <div className="font-bold text-emerald-700 font-mono">
                    +{p.amount?.toFixed(2)} AED
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5 font-medium">
                    Method: {p.paymentMethod} • Ref: {p.paymentReference || 'N/A'}
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {formatUaeDate(p.paymentDate || p.createdAt)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment Recording Modal */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-emerald-600" />
                <span>Record Field Customer Payment</span>
              </h3>
              <button onClick={() => setPaymentModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold p-1">
                ✕
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Payment Amount (AED) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={invoice.balanceDueAed}
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono text-sm font-black focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                />
                <span className="text-[10px] text-slate-500 mt-1 block font-medium">
                  Remaining balance due: {invoice.balanceDueAed?.toFixed(2)} AED
                </span>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Payment Method *
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium"
                >
                  <option value="Cash">Cash (Immediate Handover)</option>
                  <option value="Card">Card (POS Terminal)</option>
                  <option value="Bank Transfer">Bank Transfer (CBD/FAB)</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Credit Sale">Credit Sale (Deferred Settlement)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Payment Reference / Cheque # / POS Slip
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="e.g. REC-9821, CASH-101"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Payment Notes / Receipt Remarks
                </label>
                <input
                  type="text"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="e.g. Collected on site via cash receipt"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={recordPaymentMutation.isPending}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all shadow-xs"
                >
                  {recordPaymentMutation.isPending ? 'Saving Payment...' : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

