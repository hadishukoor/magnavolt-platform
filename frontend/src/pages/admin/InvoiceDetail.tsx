import { useState } from 'react';
import { useParams, Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  useInvoiceDetail,
  useSendInvoiceEmail,
  useRecordInvoicePayment,
  useUpdateInvoiceCommercial,
  useUpdateInvoiceItems,
  useFinalizeInvoice,
} from '../../features/invoices/hooks/useInvoices';
import { useParts } from '../../features/parts/hooks/useParts';
import { invoiceService } from '../../services/invoiceService';
import { staffService } from '../../services/staffService';
import { InvoiceStatus } from '../../types/invoice.types';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { useToastStore } from '../../store/useToastStore';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import { CommercialTraceabilityChain } from '../../components/common/CommercialTraceabilityChain';
import { InvoiceDocument } from '../../components/documents';
import { formatUaeDate } from '../../utils/dateUtils';
import { resolveDocumentBackNavigation } from '../../utils/navigationUtils';
import {
  ArrowLeft,
  Download,
  Mail,
  AlertCircle,
  Lock,
  FileEdit,
  CreditCard,
  Plus,
  Trash2,
  CheckSquare,
  Building,
  DollarSign,
  Package,
} from 'lucide-react';

export function InvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const invoiceId = Number(id);
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const { data: invoice, isLoading, isError } = useInvoiceDetail(invoiceId);

  const backNav = resolveDocumentBackNavigation({
    role: 'admin',
    documentType: 'invoice',
    serviceRequestId: invoice?.serviceRequestId,
    serviceRequestReference: invoice?.serviceRequestReference,
    locationState: location.state,
    searchParams,
  });
  const { data: partsList } = useParts();
  const recordPaymentMutation = useRecordInvoicePayment();
  const updateCommercialMutation = useUpdateInvoiceCommercial();
  const updateItemsMutation = useUpdateInvoiceItems();
  const finalizeMutation = useFinalizeInvoice();
  const sendEmailMutation = useSendInvoiceEmail();

  const isDraft =
    invoice &&
    (String(invoice.status).toLowerCase() === 'draft' || String(invoice.status) === '0');

  const isCreditSale =
    invoice && (invoice.paymentTerms || '').toLowerCase().includes('credit');

  // Record Payment Modal State
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  const handleOpenPaymentModal = () => {
    if (!invoice) return;
    const balance = invoice.balanceDueAed ?? invoice.totalAmountAed;
    setPaymentAmount(balance);
    setPaymentMethod('Bank Transfer');
    setPaymentReference('');
    setPaymentNotes('');
    setIsPaymentOpen(true);
  };

  const handleRecordPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;
    try {
      await recordPaymentMutation.mutateAsync({
        id: invoice.id,
        data: {
          amount: Number(paymentAmount),
          paymentMethod,
          paymentReference: paymentReference || undefined,
          notes: paymentNotes || undefined,
        },
      });
      setIsPaymentOpen(false);
    } catch {
      // Handled by onError toast
    }
  };

  // Email Modal State
  const [isEmailOpen, setIsEmailOpen] = useState(false);
  const [overrideEmail, setOverrideEmail] = useState('');

  // Commercial Terms Modal State
  const [isCommercialOpen, setIsCommercialOpen] = useState(false);
  const [editDiscountAmount, setEditDiscountAmount] = useState<number>(0);
  const [editIsVatApplied, setEditIsVatApplied] = useState<boolean>(false);
  const [editVatRate, setEditVatRate] = useState<number>(5);
  const [editCommercialPaymentTerms, setEditCommercialPaymentTerms] = useState<string>('');
  const [editCommercialNotes, setEditCommercialNotes] = useState<string>('');

  const handleOpenCommercialModal = () => {
    if (!invoice) return;
    setEditDiscountAmount(invoice.discountAmountAed ?? 0);
    setEditIsVatApplied(invoice.isVatApplied ?? false);
    setEditVatRate(invoice.vatRate ?? 5);
    setEditCommercialPaymentTerms(invoice.paymentTerms || '');
    setEditCommercialNotes(invoice.notes || '');
    setIsCommercialOpen(true);
  };

  const handleCommercialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;
    await updateCommercialMutation.mutateAsync({
      id: invoice.id,
      data: {
        discountAmountAed: Number(editDiscountAmount),
        isVatApplied: editIsVatApplied,
        vatRate: Number(editVatRate),
        paymentTerms: editCommercialPaymentTerms,
        notes: editCommercialNotes || undefined,
      },
    });
    setIsCommercialOpen(false);
  };

  // Draft Items Modal State
  const [isItemsOpen, setIsItemsOpen] = useState(false);
  const [draftItems, setDraftItems] = useState<
    { partId?: number | null; itemDescription: string; quantity: number; unitPrice: number }[]
  >([]);

  const handleOpenItemsModal = () => {
    if (!invoice) return;
    setDraftItems(
      invoice.items.map((i) => ({
        partId: i.partId || null,
        itemDescription: i.itemDescription,
        quantity: i.quantity ?? 1,
        unitPrice: i.unitPriceAed ?? i.lineTotalAed ?? 0,
      }))
    );
    setIsItemsOpen(true);
  };

  const handleAddDraftItem = () => {
    setDraftItems([
      ...draftItems,
      { partId: null, itemDescription: '', quantity: 1, unitPrice: 0 },
    ]);
  };

  const handleSelectCatalogPart = (index: number, partId: number) => {
    const part = (partsList || []).find((p) => p.id === partId);
    if (!part) return;
    const updated = [...draftItems];
    updated[index] = {
      ...updated[index],
      partId: part.id,
      itemDescription: `${part.partName} (${part.partNumber})`,
      unitPrice: part.defaultSellingPriceAed,
    };
    setDraftItems(updated);
  };

  const handleDraftItemsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;
    if (draftItems.length === 0 || !draftItems[0].itemDescription.trim()) {
      addToast({ type: 'error', title: 'Invalid Items', description: 'At least one line item is required.' });
      return;
    }
    await updateItemsMutation.mutateAsync({
      id: invoice.id,
      data: { items: draftItems },
    });
    setIsItemsOpen(false);
  };

  const handleFinalizeInvoice = async () => {
    if (!invoice) return;
    if (
      window.confirm(
        `Are you sure you want to finalize invoice ${invoice.invoiceNumber}? Once finalized, commercial line items are sealed and permanently locked.`
      )
    ) {
      await finalizeMutation.mutateAsync(invoice.id);
    }
  };

  // Edit Invoice Details Modal State (Bank & Signers)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [editDueDate, setEditDueDate] = useState('');
  const [editPaymentTerms, setEditPaymentTerms] = useState('');
  const [editHasBankOverride, setEditHasBankOverride] = useState(false);
  const [editOverrideBankName, setEditOverrideBankName] = useState('');
  const [editOverrideBankAccountName, setEditOverrideBankAccountName] = useState('');
  const [editOverrideIban, setEditOverrideIban] = useState('');
  const [editOverrideSwiftCode, setEditOverrideSwiftCode] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editPreparedBy, setEditPreparedBy] = useState<number | undefined>();
  const [editReviewedBy, setEditReviewedBy] = useState<number | undefined>();
  const [editApprovedBy, setEditApprovedBy] = useState<number | undefined>();
  const [staffList, setStaffList] = useState<any[]>([]);
  const [isSavingDetails, setIsSavingDetails] = useState(false);

  const handleOpenDetailsModal = async () => {
    if (!invoice) return;
    setEditDueDate(invoice.dueDate ? new Date(invoice.dueDate).toISOString().split('T')[0] : '');
    setEditPaymentTerms(invoice.paymentTerms || '');
    setEditHasBankOverride(invoice.hasBankOverride || false);
    setEditOverrideBankName(invoice.overrideBankName || '');
    setEditOverrideBankAccountName(invoice.overrideBankAccountName || '');
    setEditOverrideIban(invoice.overrideIban || '');
    setEditOverrideSwiftCode(invoice.overrideSwiftCode || '');
    setEditNotes(invoice.notes || '');
    setEditPreparedBy(invoice.preparedByStaffId);
    setEditReviewedBy(invoice.reviewedByStaffId);
    setEditApprovedBy(invoice.approvedByStaffId);

    try {
      const staff = await staffService.getAll();
      setStaffList(staff);
    } catch {
      // fallback
    }
    setIsDetailsOpen(true);
  };

  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;
    setIsSavingDetails(true);
    try {
      await invoiceService.updateDetails(invoice.id, {
        dueDate: editDueDate ? new Date(editDueDate).toISOString() : undefined,
        paymentTerms: editPaymentTerms,
        hasBankOverride: editHasBankOverride,
        overrideBankName: editHasBankOverride ? editOverrideBankName : null,
        overrideBankAccountName: editHasBankOverride ? editOverrideBankAccountName : null,
        overrideIban: editHasBankOverride ? editOverrideIban : null,
        overrideSwiftCode: editHasBankOverride ? editOverrideSwiftCode : null,
        notes: editNotes,
        preparedByStaffId: editPreparedBy,
        reviewedByStaffId: editReviewedBy,
        approvedByStaffId: editApprovedBy,
      });
      addToast({
        type: 'success',
        title: 'Invoice Details Updated',
        description: 'Invoice parameter snapshot and banking remittance details updated.',
      });
      setIsDetailsOpen(false);
    } catch {
      addToast({ type: 'error', title: 'Update Failed', description: 'Failed to update invoice details.' });
    } finally {
      setIsSavingDetails(false);
    }
  };

  const getStatusBadge = (status: InvoiceStatus, paymentTerms?: string) => {
    const s = typeof status === 'string' ? status.toLowerCase() : String(status);
    const isCredit = paymentTerms?.toLowerCase().includes('credit');

    if (isCredit && s !== 'paid' && s !== '3' && s !== 'draft' && s !== '0' && s !== 'cancelled' && s !== '5') {
      return (
        <Badge variant="warning" className="bg-purple-100 text-purple-900 border-purple-300 font-bold">
          Credit Sale (Deferred AR)
        </Badge>
      );
    }

    switch (s) {
      case 'draft':
      case '0':
        return <Badge variant="neutral">Draft (Unfinalized)</Badge>;
      case 'issued':
      case 'unpaid':
      case '1':
        return <Badge variant="warning">Issued (Unpaid)</Badge>;
      case 'partiallypaid':
      case '2':
        return <Badge variant="warning" className="bg-amber-100 text-amber-900 border-amber-300">Partially Paid</Badge>;
      case 'paid':
      case '3':
        return <Badge variant="success">Paid</Badge>;
      case 'overdue':
      case '4':
        return <Badge variant="destructive">Overdue</Badge>;
      case 'cancelled':
      case '5':
        return <Badge variant="neutral">Cancelled</Badge>;
      default:
        return <Badge variant="neutral">{s}</Badge>;
    }
  };

  const handleDownloadPdf = async () => {
    if (!invoice) return;
    try {
      addToast({ type: 'info', title: 'Generating PDF', description: 'Preparing QuestPDF invoice document...' });
      const blob = await invoiceService.downloadPdf(invoice.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Invoice-${invoice.invoiceNumber}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast({ type: 'error', title: 'PDF Error', description: 'Failed to download invoice PDF document.' });
    }
  };

  const handleWhatsApp = async () => {
    if (!invoice) return;
    const phone = invoice.customerPhone || (invoice as any).phoneSnapshot;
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

  const handleSendEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;
    await sendEmailMutation.mutateAsync({
      id: invoice.id,
      data: { overrideRecipientEmail: overrideEmail || undefined },
    });
    setIsEmailOpen(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="space-y-6">
        <AdminPageHeader title="Invoice Record" />
        <Card className="border-red-200 bg-red-50 text-center p-8">
          <AlertCircle className="mx-auto h-8 w-8 text-red-500 mb-2" />
          <p className="font-bold text-red-900 text-sm">Billing Invoice Record Not Found</p>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/invoices')} className="mt-4">
            Back to Invoices Ledger
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Invoice ${invoice.invoiceNumber}`}
        subtitle={`Issued on ${formatUaeDate(invoice.issuedAt)} for ${invoice.customerName}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleDownloadPdf} className="text-xs text-blue-700 bg-blue-50 border-blue-200">
              <Download className="h-3.5 w-3.5 mr-1" /> Download PDF
            </Button>
            <Button size="sm" variant="outline" onClick={() => setIsEmailOpen(true)} className="text-xs text-purple-700 bg-purple-50 border-purple-200">
              <Mail className="h-3.5 w-3.5 mr-1" /> Email
            </Button>
            <Button size="sm" variant="outline" onClick={handleWhatsApp} className="text-xs text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100">
              <WhatsAppIcon className="h-3.5 w-3.5 mr-1" /> WhatsApp
            </Button>
            <Button size="sm" variant="outline" onClick={handleOpenDetailsModal} className="text-xs border-slate-300 bg-white hover:bg-slate-50">
              <FileEdit className="h-3.5 w-3.5 mr-1" /> Bank / Signatories
            </Button>

            {isDraft && (
              <>
                <Button size="sm" variant="outline" onClick={handleOpenItemsModal} className="text-xs border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100">
                  <Package className="h-3.5 w-3.5 mr-1" /> Edit Items
                </Button>
                <Button size="sm" variant="outline" onClick={handleOpenCommercialModal} className="text-xs border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100">
                  <DollarSign className="h-3.5 w-3.5 mr-1" /> Edit Terms
                </Button>
                <Button
                  size="sm"
                  onClick={handleFinalizeInvoice}
                  className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold tracking-wider uppercase"
                  isLoading={finalizeMutation.isPending}
                >
                  <CheckSquare className="h-3.5 w-3.5 mr-1" /> FINALIZE & ISSUE ➔
                </Button>
              </>
            )}

            {!isDraft && (invoice.balanceDueAed ?? invoice.totalAmountAed) > 0 && (
              <Button size="sm" onClick={handleOpenPaymentModal} className="text-xs bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold tracking-wider uppercase">
                <CreditCard className="h-3.5 w-3.5 mr-1 text-white" /> RECORD PAYMENT ➔
              </Button>
            )}
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <Link
          to={backNav.path}
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> {backNav.label}
        </Link>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {(invoice.invoiceType === 'QuickFix' || invoice.invoiceType === 2 || invoice.invoiceType === 1) && (
            <QuickFixBadge size="sm" />
          )}
          {(invoice.invoiceType === 'Commercial' || invoice.invoiceType === 3) && (
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-bold">
              Commercial Invoice
            </Badge>
          )}
          {isDraft ? (
            <Badge variant="warning" className="flex items-center bg-amber-100 text-amber-900 border-amber-300">
              <FileEdit className="h-3 w-3 mr-1" /> Draft Mode — Modifiable
            </Badge>
          ) : (
            <Badge variant="neutral" className="flex items-center">
              <Lock className="h-3 w-3 mr-1 text-slate-400" /> Immutable Snapshot
            </Badge>
          )}
          {getStatusBadge(invoice.status, invoice.paymentTerms)}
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
        rolePrefix="admin"
      />

      {/* DRAFT NOTIFICATION BANNER */}
      {isDraft && (
        <Card className="border-amber-300 bg-amber-500/10 shadow-xs">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-amber-500 text-slate-950 rounded-lg flex items-center justify-center shrink-0 font-black">
                <FileEdit className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 uppercase">
                  Draft Invoice — Commercial Terms Open For Adjustment
                </h4>
                <p className="text-xs text-slate-600">
                  You may edit spare parts, labor scope, discounts, and VAT before issuing. Once finalized, all line items and pricing become permanently immutable.
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 shrink-0">
              <Button size="sm" variant="outline" onClick={handleOpenItemsModal} className="text-xs border-amber-400 bg-white hover:bg-amber-50 text-slate-900 font-bold">
                Edit Items
              </Button>
              <Button size="sm" variant="outline" onClick={handleOpenCommercialModal} className="text-xs border-amber-400 bg-white hover:bg-amber-50 text-slate-900 font-bold">
                Edit Discounts/VAT
              </Button>
              <Button size="sm" onClick={handleFinalizeInvoice} className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold uppercase">
                Finalize & Issue
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* CREDIT SALE NOTIFICATION BANNER */}
      {isCreditSale && !isDraft && (
        <Card className="border-purple-300 bg-purple-500/10 shadow-xs">
          <CardContent className="p-4 flex items-center space-x-3 text-xs">
            <div className="w-8 h-8 bg-purple-600 text-white rounded-lg flex items-center justify-center shrink-0 font-black">
              <Building className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase text-purple-900 tracking-wider block">
                CREDIT SALE — DEFERRED ACCOUNTS RECEIVABLE TERMS
              </span>
              <p className="text-slate-700 font-medium">
                This transaction is issued on approved commercial credit terms ({invoice.paymentTerms}). Settled cash is tracked strictly from verified payments without fabricated settlement records.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="w-full max-w-full overflow-hidden flex justify-center">
        <InvoiceDocument invoice={invoice} rolePrefix="admin" />
      </div>

      {/* PAYMENT TRANSACTIONS LEDGER (If not draft) */}
      {!isDraft && (
        <Card className="border-slate-200 shadow-xs bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <CreditCard className="h-4 w-4 text-emerald-600" />
              <span>Payment Transactions History</span>
            </CardTitle>
            {(invoice.balanceDueAed ?? invoice.totalAmountAed) > 0 && (
              <Button size="xs" onClick={handleOpenPaymentModal} className="bg-[#0B1528] hover:bg-slate-800 text-white font-bold text-[11px]">
                <Plus className="h-3 w-3 mr-1" /> Record New Payment
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-0">
            {invoice.payments && invoice.payments.length > 0 ? (
              <>
                {/* Desktop Payments Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                      <tr>
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-4">Method</th>
                        <th className="py-2.5 px-4">Reference Code</th>
                        <th className="py-2.5 px-4 text-right">Amount (AED)</th>
                        <th className="py-2.5 px-4">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {invoice.payments.map((pmt) => (
                        <tr key={pmt.id} className="hover:bg-slate-50/80">
                          <td className="py-2.5 px-4 font-mono text-slate-600">
                            {formatUaeDate(pmt.paymentDate || pmt.createdAt)}
                          </td>
                          <td className="py-2.5 px-4 font-semibold text-slate-900">
                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-[11px]">
                              {pmt.paymentMethod}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-mono text-slate-600">
                            {pmt.paymentReference || '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-700 text-sm">
                            {(pmt.amountAed ?? pmt.amount).toFixed(2)} AED
                          </td>
                          <td className="py-2.5 px-4 text-slate-600 text-[11px]">
                            {pmt.notes || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Payments Cards */}
                <div className="md:hidden divide-y divide-slate-100 p-3 space-y-2.5">
                  {invoice.payments.map((pmt) => (
                    <div key={pmt.id} className="bg-slate-50 border border-slate-200/90 rounded-xl p-3 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-slate-600 text-[11px] font-medium">
                          {formatUaeDate(pmt.paymentDate || pmt.createdAt)}
                        </span>
                        <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                          {pmt.paymentMethod}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 font-mono">
                        <span className="text-slate-500 text-[11px]">
                          Ref: <span className="text-slate-700">{pmt.paymentReference || '—'}</span>
                        </span>
                        <span className="font-bold text-emerald-700 text-sm">
                          {(pmt.amountAed ?? pmt.amount).toFixed(2)} AED
                        </span>
                      </div>
                      {pmt.notes && (
                        <p className="text-[11px] text-slate-500 italic pt-1 border-t border-slate-100">
                          Notes: {pmt.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="p-6 text-center text-xs text-slate-400 space-y-1">
                <CreditCard className="mx-auto h-6 w-6 text-slate-300 mb-1" />
                <p className="font-semibold text-slate-600">No Payment Transactions Recorded</p>
                <p className="text-[11px] text-slate-400">
                  {isCreditSale ? 'Tracked under deferred Credit Sale terms.' : 'Outstanding balance due upon receipt.'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Modal 1: Record Payment */}
      <Dialog isOpen={isPaymentOpen} onClose={() => setIsPaymentOpen(false)} title={`Record Payment — ${invoice.invoiceNumber}`}>
        <form onSubmit={handleRecordPaymentSubmit} className="space-y-4 pt-2">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Invoice Grand Total:</span>
              <span className="font-mono font-bold">{invoice.totalAmountAed.toFixed(2)} AED</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Currently Settled:</span>
              <span className="font-mono text-emerald-600 font-bold">{(invoice.amountPaidAed ?? 0).toFixed(2)} AED</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-1">
              <span className="font-bold text-slate-700">Remaining Balance:</span>
              <span className="font-mono font-bold text-rose-600">{(invoice.balanceDueAed ?? 0).toFixed(2)} AED</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Amount (AED) *</label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              max={invoice.balanceDueAed ?? invoice.totalAmountAed}
              required
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(Number(e.target.value))}
              className="h-9 text-xs font-mono font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method *</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full h-9 rounded-md border border-slate-300 bg-white px-3 text-xs focus:ring-2 focus:ring-amber-500 font-semibold"
            >
              <option value="Cash">Cash</option>
              <option value="Card">Card (Credit/Debit Terminal)</option>
              <option value="Bank Transfer">Bank Transfer (CBD / FAB Remittance)</option>
              <option value="Cheque">Corporate Cheque</option>
              <option value="Credit Sale">Credit Sale (Deferred Terms Agreement)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Reference Code (Optional)</label>
            <Input
              type="text"
              placeholder="e.g. TXN-893201 / Cheque #00492"
              value={paymentReference}
              onChange={(e) => setPaymentReference(e.target.value)}
              className="h-9 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Remarks / Internal Notes (Optional)</label>
            <textarea
              rows={2}
              placeholder="Additional payment details or receipt verification note..."
              value={paymentNotes}
              onChange={(e) => setPaymentNotes(e.target.value)}
              className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsPaymentOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-[#0B1528] hover:bg-slate-800 text-white font-extrabold"
              isLoading={recordPaymentMutation.isPending}
            >
              <CreditCard className="h-3.5 w-3.5 mr-1 text-[#E09C47]" />
              Confirm Payment
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Edit Commercial Terms (Draft Only) */}
      <Dialog isOpen={isCommercialOpen} onClose={() => setIsCommercialOpen(false)} title={`Edit Commercial Terms — ${invoice.invoiceNumber}`}>
        <form onSubmit={handleCommercialSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Commercial Discount (AED)</label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={editDiscountAmount}
              onChange={(e) => setEditDiscountAmount(Number(e.target.value))}
              className="h-9 text-xs font-mono"
            />
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <label className="flex items-center space-x-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={editIsVatApplied}
                onChange={(e) => setEditIsVatApplied(e.target.checked)}
                className="rounded border-slate-300 text-magnavolt-navy focus:ring-magnavolt-navy h-4 w-4"
              />
              <span>Apply UAE Value Added Tax (VAT 5%)</span>
            </label>
            {editIsVatApplied && (
              <div className="pl-6">
                <label className="block text-[11px] text-slate-500 mb-1">VAT Rate (%)</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={editVatRate}
                  onChange={(e) => setEditVatRate(Number(e.target.value))}
                  className="h-8 text-xs font-mono w-28"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Terms</label>
            <select
              value={editCommercialPaymentTerms}
              onChange={(e) => setEditCommercialPaymentTerms(e.target.value)}
              className="w-full h-9 rounded-md border border-slate-300 bg-white px-3 text-xs"
            >
              <option value="Immediate">Immediate / Due upon Receipt</option>
              <option value="Net 7 Days">Net 7 Days</option>
              <option value="Net 15 Days">Net 15 Days</option>
              <option value="Net 30 Days">Net 30 Days</option>
              <option value="Net 60 Days">Net 60 Days</option>
              <option value="Credit Sale">Credit Sale (Approved Account)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Commercial Notes</label>
            <textarea
              rows={2}
              value={editCommercialNotes}
              onChange={(e) => setEditCommercialNotes(e.target.value)}
              className="w-full rounded-md border border-slate-300 p-2 text-xs"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsCommercialOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-[#0B1528] hover:bg-slate-800 text-white font-extrabold"
              isLoading={updateCommercialMutation.isPending}
            >
              Save Commercial Terms
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Edit Draft Line Items (Draft Only) */}
      <Dialog isOpen={isItemsOpen} onClose={() => setIsItemsOpen(false)} title={`Edit Draft Items — ${invoice.invoiceNumber}`}>
        <form onSubmit={handleDraftItemsSubmit} className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Line Items ({draftItems.length})</span>
            <Button type="button" size="xs" variant="outline" onClick={handleAddDraftItem}>
              <Plus className="h-3 w-3 mr-1" /> Add Custom Line
            </Button>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {draftItems.map((item, idx) => (
              <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-600">Item #{idx + 1}</span>
                  {partsList && partsList.length > 0 && (
                    <select
                      onChange={(e) => {
                        if (e.target.value) handleSelectCatalogPart(idx, Number(e.target.value));
                      }}
                      className="h-7 text-[11px] rounded border border-slate-300 bg-white px-2 text-slate-700"
                    >
                      <option value="">-- Load from Parts Catalog --</option>
                      {partsList.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.partName} ({p.defaultSellingPriceAed.toFixed(2)} AED)
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-0.5">Description / Scope</label>
                  <Input
                    type="text"
                    required
                    value={item.itemDescription}
                    onChange={(e) => {
                      const updated = [...draftItems];
                      updated[idx].itemDescription = e.target.value;
                      setDraftItems(updated);
                    }}
                    className="h-8 text-xs bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-0.5">Quantity</label>
                    <Input
                      type="number"
                      min="1"
                      required
                      value={item.quantity}
                      onChange={(e) => {
                        const updated = [...draftItems];
                        updated[idx].quantity = Number(e.target.value);
                        setDraftItems(updated);
                      }}
                      className="h-8 text-xs bg-white text-center font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-0.5">Unit Price (AED)</label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={item.unitPrice}
                      onChange={(e) => {
                        const updated = [...draftItems];
                        updated[idx].unitPrice = Number(e.target.value);
                        setDraftItems(updated);
                      }}
                      className="h-8 text-xs bg-white text-right font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center pt-1 border-t border-slate-200">
                  <span className="font-mono font-bold text-slate-700">
                    Line Total: {(item.quantity * item.unitPrice).toFixed(2)} AED
                  </span>
                  {draftItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setDraftItems(draftItems.filter((_, i) => i !== idx))}
                      className="text-rose-500 hover:text-rose-700 flex items-center space-x-1 text-[11px]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsItemsOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-[#0B1528] hover:bg-slate-800 text-white font-extrabold"
              isLoading={updateItemsMutation.isPending}
            >
              Save Line Items
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 4: Send Email */}
      <Dialog isOpen={isEmailOpen} onClose={() => setIsEmailOpen(false)} title={`Send Email — ${invoice.invoiceNumber}`}>
        <form onSubmit={handleSendEmailSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Override Recipient Email (Optional)</label>
            <Input
              type="email"
              placeholder="e.g. accounting@customer.ae"
              value={overrideEmail}
              onChange={(e) => setOverrideEmail(e.target.value)}
              className="h-9 text-xs"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsEmailOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={sendEmailMutation.isPending}>
              Dispatch Email
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 5: Edit Details (Bank & Signatories) */}
      <Dialog isOpen={isDetailsOpen} onClose={() => setIsDetailsOpen(false)} title={`Invoice Banking & Signatories — ${invoice.invoiceNumber}`}>
        <form onSubmit={handleDetailsSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
              <Input
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="h-8 text-xs bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Terms</label>
              <Input
                type="text"
                value={editPaymentTerms}
                onChange={(e) => setEditPaymentTerms(e.target.value)}
                className="h-8 text-xs bg-white"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-3">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="bankOverride"
                checked={editHasBankOverride}
                onChange={(e) => setEditHasBankOverride(e.target.checked)}
                className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 h-4 w-4"
              />
              <label htmlFor="bankOverride" className="text-xs font-bold text-slate-900 cursor-pointer">
                Override Default Corporate Bank Account
              </label>
            </div>

            {editHasBankOverride && (
              <div className="space-y-3 p-3 bg-amber-50/60 border border-amber-200 rounded-lg">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Override Bank Name</label>
                  <Input
                    type="text"
                    value={editOverrideBankName}
                    onChange={(e) => setEditOverrideBankName(e.target.value)}
                    className="h-8 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Override Beneficiary Name</label>
                  <Input
                    type="text"
                    value={editOverrideBankAccountName}
                    onChange={(e) => setEditOverrideBankAccountName(e.target.value)}
                    className="h-8 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Override IBAN Number</label>
                  <Input
                    type="text"
                    value={editOverrideIban}
                    onChange={(e) => setEditOverrideIban(e.target.value)}
                    className="h-8 text-xs bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Override SWIFT Code</label>
                  <Input
                    type="text"
                    value={editOverrideSwiftCode}
                    onChange={(e) => setEditOverrideSwiftCode(e.target.value)}
                    className="h-8 text-xs bg-white font-mono"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Internal Remarks</label>
            <textarea
              rows={2}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-3">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">Staff Signatories</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Prepared By</label>
                <select
                  value={editPreparedBy || ''}
                  onChange={(e) => setEditPreparedBy(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full h-8 rounded border border-slate-300 text-xs px-2"
                >
                  <option value="">-- Select Staff --</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.staffName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Reviewed By</label>
                <select
                  value={editReviewedBy || ''}
                  onChange={(e) => setEditReviewedBy(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full h-8 rounded border border-slate-300 text-xs px-2"
                >
                  <option value="">-- Select Staff --</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.staffName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Approved By</label>
                <select
                  value={editApprovedBy || ''}
                  onChange={(e) => setEditApprovedBy(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full h-8 rounded border border-slate-300 text-xs px-2"
                >
                  <option value="">-- Select Staff --</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.staffName}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsDetailsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-amber-600 hover:bg-amber-700 text-white" isLoading={isSavingDetails}>
              Save Details
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
