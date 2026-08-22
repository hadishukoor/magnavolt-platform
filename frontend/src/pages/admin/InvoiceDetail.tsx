import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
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
import { MagnavoltLogo } from '../../components/common/MagnavoltLogo';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import { CommercialTraceabilityChain } from '../../components/common/CommercialTraceabilityChain';
import { formatUaeDate } from '../../utils/dateUtils';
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
  const invoiceId = Number(id);
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const { data: invoice, isLoading, isError } = useInvoiceDetail(invoiceId);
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
  const [editIsVatApplied, setEditIsVatApplied] = useState<boolean>(true);
  const [editVatRate, setEditVatRate] = useState<number>(5);
  const [editCommercialPaymentTerms, setEditCommercialPaymentTerms] = useState<string>('Net 30 Days');
  const [editCommercialNotes, setEditCommercialNotes] = useState<string>('');

  const handleOpenCommercialModal = () => {
    if (!invoice) return;
    setEditDiscountAmount(invoice.discountAmountAed ?? 0);
    setEditIsVatApplied(invoice.isVatApplied ?? true);
    setEditVatRate(invoice.vatRate ?? 5);
    setEditCommercialPaymentTerms(invoice.paymentTerms || 'Net 30 Days');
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
  const [editPaymentTerms, setEditPaymentTerms] = useState('Net 30 Days');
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
    setEditPaymentTerms(invoice.paymentTerms || 'Net 30 Days');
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
              <Button size="sm" onClick={handleOpenPaymentModal} className="text-xs bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold tracking-wider uppercase">
                <CreditCard className="h-3.5 w-3.5 mr-1 text-white" /> RECORD PAYMENT ➔
              </Button>
            )}
          </div>
        }
      />

      <div className="flex items-center justify-between">
        <Link to="/admin/invoices" className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900">
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back to Invoices Ledger
        </Link>
        <div className="flex items-center space-x-2">
          {(invoice.invoiceType === 'QuickFix' || invoice.invoiceType === 2 || invoice.invoiceType === 1) && (
            <QuickFixBadge size="sm" />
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

      {/* Official Enterprise Tax Invoice Letterhead Document Viewer */}
      <Card className="border border-slate-200/80 shadow-sm bg-white overflow-hidden text-slate-900 rounded-xl print:shadow-none print:border-none">
        {/* Top Header: Enterprise SaaS 2-Column Layout */}
        <div className="bg-slate-900 text-white p-6 sm:p-8 border-b-2 border-emerald-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex items-center space-x-4">
              <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-800 shadow-inner flex items-center justify-center">
                <MagnavoltLogo variant="reverse" height={40} />
              </div>
              <div className="space-y-0.5">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-white uppercase">
                  MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C
                </h1>
                <p className="text-xs font-semibold text-amber-400 tracking-wide">
                  Commercial & Industrial Machinery Engineering Services
                </p>
                <p className="text-[11px] text-slate-400">
                  {invoice.companyAddress || 'P.O. Box 94821, Dubai & Abu Dhabi, United Arab Emirates'}
                </p>
                <p className="text-[11px] text-slate-300 font-mono font-medium">
                  TRN: {invoice.companyTrn || '100492817200003'} &nbsp;|&nbsp; Trade License: {invoice.tradeLicenseNumber || 'CN-1092834'}
                </p>
              </div>
            </div>

            <div className="text-left md:text-right space-y-1.5 shrink-0">
              <div className="inline-flex items-center bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider">
                TAX INVOICE
              </div>
              <p className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">{invoice.invoiceNumber}</p>
              <div className="flex flex-wrap md:justify-end items-center gap-x-2 text-xs text-slate-300">
                <span>Issued: <strong className="text-slate-200">{formatUaeDate(invoice.issuedAt)}</strong></span>
                {invoice.dateOfSupply && (
                  <>
                    <span>•</span>
                    <span>Date of Supply: <strong className="text-amber-400">{formatUaeDate(invoice.dateOfSupply)}</strong></span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <CardContent className="p-6 sm:p-8 space-y-6">
          {/* Customer & Workflow Traceability Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                CLIENT / CUSTOMER INFORMATION
              </span>
              <div>
                <p className="font-bold text-slate-900 text-sm">{invoice.companyName || invoice.customerName}</p>
                {invoice.companyName && invoice.customerName && (
                  <p className="text-xs text-slate-600 font-medium">Attention: {invoice.customerName}</p>
                )}
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                {invoice.customerPhone && (
                  <p className="flex items-center">
                    <span className="text-slate-400 w-16 shrink-0">Phone:</span>
                    <span className="font-mono text-slate-800">{invoice.customerPhone}</span>
                  </p>
                )}
                {invoice.customerEmail && (
                  <p className="flex items-center">
                    <span className="text-slate-400 w-16 shrink-0">Email:</span>
                    <span className="text-slate-800">{invoice.customerEmail}</span>
                  </p>
                )}
                {invoice.serviceAddress && (
                  <p className="flex items-start">
                    <span className="text-slate-400 w-16 shrink-0">Site:</span>
                    <span className="text-slate-800">{invoice.serviceAddress}</span>
                  </p>
                )}
                <p className="flex items-center pt-0.5">
                  <span className="text-slate-400 w-16 shrink-0">Client TRN:</span>
                  <span className="font-mono font-medium text-slate-800">
                    {invoice.customerTrn ? invoice.customerTrn : 'Not provided'}
                  </span>
                </p>
              </div>
            </div>

            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                DOCUMENT & WORKFLOW TRACEABILITY
              </span>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Linked Service Ticket:</span>
                  {invoice.serviceRequestId ? (
                    <Link to={`/admin/servicerequests/${invoice.serviceRequestId}`} className="font-bold text-blue-700 hover:underline font-mono">
                      {invoice.serviceRequestReference || `SR-${invoice.serviceRequestId}`} (Job Ticket #{invoice.serviceRequestId})
                    </Link>
                  ) : (
                    <span className="font-bold text-slate-900 font-mono">Direct Service Invoicing</span>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Source Quotation Ref:</span>
                  {invoice.quotationNumber ? (
                    <Link to={`/admin/quotations/${invoice.quotationId}`} className="font-bold text-blue-700 hover:underline font-mono">
                      {invoice.quotationNumber}
                    </Link>
                  ) : (
                    <QuickFixBadge size="xs" />
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Assigned Specialist:</span>
                  <span className="font-semibold text-slate-900">{invoice.assignedTechnicianName || invoice.leadEngineerName || 'Senior Engineering Specialist'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Payment Terms:</span>
                  <span className="font-semibold text-slate-900">{invoice.paymentTerms || 'Net 30 Days'}</span>
                </div>
                {invoice.dueDate && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Payment Due Date:</span>
                    <span className="font-semibold text-slate-900 font-mono">
                      {formatUaeDate(invoice.dueDate)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Transaction Currency:</span>
                  <span className="font-bold text-slate-900 font-mono">AED (United Arab Emirates Dirham)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Equipment & Project Scope Remarks */}
          <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4.5 space-y-2 text-xs text-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                PROJECT SCOPE & TECHNICAL SPECIFICATIONS
              </span>
              <span className="text-[11px] text-slate-500">
                Lead Engineer: <strong className="text-slate-800">{invoice.assignedTechnicianName || invoice.leadEngineerName || 'Senior Engineering Specialist'}</strong>
              </span>
            </div>

            {invoice.equipmentSummary && (
              <p className="text-slate-700">
                <span className="font-semibold text-slate-900">Target Equipment:</span> <span className="font-mono">{invoice.equipmentSummary}</span>
              </p>
            )}

            <p className="text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900">Scope Summary:</span> {invoice.scopeSummary || 'Machinery maintenance, replacement of OEM spare parts, and operational commissioning completed.'}
            </p>

            <p className="font-semibold text-amber-900 pt-0.5">
              Warranty Terms: <span className="font-normal text-amber-800">{invoice.warrantyDuration ? `${invoice.warrantyDuration} ${invoice.warrantyUnit} — ${invoice.warrantyDescription}` : '90 Days Commercial Warranty Valid'}</span>
            </p>
          </div>

          {/* Paid Settlement Receipt Banner vs Unpaid Remittance */}
          {(String(invoice.status).toLowerCase() === 'paid' || String(invoice.status) === '3' || (invoice.amountPaidAed ?? 0) > 0) && (
            <div className="bg-emerald-50 border border-emerald-200/80 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-emerald-900">
              <div className="space-y-0.5">
                <span className="text-[10px] font-extrabold uppercase text-emerald-800 tracking-wider flex items-center">
                  <CreditCard className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  OFFICIAL PAYMENT SETTLEMENT RECEIPT (PAID)
                </span>
                <p className="font-semibold text-emerald-950">
                  Settled Amount: <strong className="font-mono text-sm text-emerald-800">{(invoice.amountPaidAed ?? invoice.totalAmountAed).toFixed(2)} AED</strong>
                  {invoice.payments && invoice.payments.length > 0 && (
                    <span className="font-normal text-emerald-700 ml-2">
                      via {invoice.payments[0].paymentMethod} {invoice.payments[0].paymentReference ? `(Ref: ${invoice.payments[0].paymentReference})` : ''}
                    </span>
                  )}
                </p>
              </div>
              <div className="text-left sm:text-right font-mono text-[11px] text-emerald-700">
                {invoice.payments && invoice.payments.length > 0 && invoice.payments[0].paymentDate ? (
                  <span>Settlement Date: {formatUaeDate(invoice.payments[0].paymentDate)}</span>
                ) : (
                  <span>Status: Fully Settled</span>
                )}
              </div>
            </div>
          )}

          {/* Bank Remittance Details Box (Rendered only when bank details are configured and not fully paid) */}
          {invoice.hasBankConfigured && (String(invoice.status).toLowerCase() !== 'paid' && String(invoice.status) !== '3') && (
            <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">BANK PAYMENT REMITTANCE DETAILS (UAE)</span>
                <span className="text-[10px] text-slate-400">Official Corporate Settlement Account</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-300">
                <div>
                  <p className="text-slate-400 text-[10px]">Beneficiary Account Name:</p>
                  <p className="font-bold text-white text-xs">{invoice.bankAccountName || 'MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C'}</p>
                  {invoice.bankName && (
                    <>
                      <p className="text-slate-400 text-[10px] mt-1.5">Bank Institution:</p>
                      <p className="font-semibold text-slate-200">{invoice.bankName}</p>
                    </>
                  )}
                </div>
                <div>
                  <p className="text-slate-400 text-[10px]">IBAN (AED):</p>
                  <p className="font-mono font-bold text-amber-400 text-xs">{invoice.iban}</p>
                  {invoice.swiftCode && (
                    <>
                      <p className="text-slate-400 text-[10px] mt-1.5">SWIFT / BIC Code:</p>
                      <p className="font-mono font-semibold text-slate-200">{invoice.swiftCode}</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Snapshot Line Items Table */}
          {(() => {
            const parts = invoice.items.filter(it => 
              it.itemType === 'Part' || 
              (it.itemType !== 'Labor' && it.partId != null) ||
              (it.itemType !== 'Labor' && it.quantity != null && it.quantity > 0 && !it.itemDescription.toLowerCase().includes('labor') && !it.itemDescription.toLowerCase().includes('overhaul') && !it.itemDescription.toLowerCase().includes('diagnostic') && !it.itemDescription.toLowerCase().includes('calibration'))
            );
            const laborItems = invoice.items.filter(it => !parts.includes(it));
            const partsSubtotal = parts.reduce((sum, p) => sum + (p.lineTotalAed || 0), 0);
            const laborSubtotal = laborItems.reduce((sum, l) => sum + (l.lineTotalAed || 0), 0);

            return (
              <div className="space-y-6">
                {/* Spare Parts Table */}
                {parts.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Replacement Spare Parts & Hardware (OEM & Custom)
                      </span>
                      <span className="text-xs font-mono font-medium text-slate-600">
                        Parts Subtotal: <strong className="text-slate-900 font-bold">{partsSubtotal.toFixed(2)} AED</strong>
                      </span>
                    </div>
                    <div className="overflow-hidden border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                          <tr>
                            <th className="py-3 px-4 w-12 text-center text-slate-400">#</th>
                            <th className="py-3 px-4">Part Description / SKU</th>
                            <th className="py-3 px-3 text-center w-20">Qty</th>
                            <th className="py-3 px-4 text-right w-36">Unit Price (AED)</th>
                            <th className="py-3 px-4 text-right w-40">Total (AED)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white font-medium">
                          {parts.map((item, idx) => (
                            <tr key={item.id || idx} className={idx % 2 === 1 ? 'bg-slate-50/50 hover:bg-slate-50' : 'bg-white hover:bg-slate-50/50'}>
                              <td className="py-3 px-4 text-center text-slate-400 font-mono">{idx + 1}</td>
                              <td className="py-3 px-4 font-semibold text-slate-900">{item.itemDescription}</td>
                              <td className="py-3 px-3 text-center font-bold text-slate-800 font-mono">{item.quantity ?? 1}</td>
                              <td className="py-3 px-4 text-right font-mono text-slate-600">{(item.unitPriceAed ?? item.lineTotalAed).toFixed(2)}</td>
                              <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">{item.lineTotalAed.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Labor / Service Charges Table */}
                {laborItems.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Services & Technical Labor Charges
                      </span>
                      <span className="text-xs font-mono font-medium text-slate-600">
                        Labor Subtotal: <strong className="text-slate-900 font-bold">{laborSubtotal.toFixed(2)} AED</strong>
                      </span>
                    </div>
                    <div className="overflow-hidden border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                          <tr>
                            <th className="py-3 px-4 w-12 text-center text-slate-400">#</th>
                            <th className="py-3 px-4">Service / Work Scope Description</th>
                            <th className="py-3 px-4 text-right w-44">Service Charge (AED)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white font-medium">
                          {laborItems.map((item, idx) => (
                            <tr key={item.id || idx} className={idx % 2 === 1 ? 'bg-slate-50/50 hover:bg-slate-50' : 'bg-white hover:bg-slate-50/50'}>
                              <td className="py-3 px-4 text-center text-slate-400 font-mono">{idx + 1}</td>
                              <td className="py-3 px-4 font-semibold text-slate-900">{item.itemDescription}</td>
                              <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">{item.lineTotalAed.toFixed(2)} AED</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Server-Authoritative Financial Totals Breakdown & Payment Settlement */}
                <div className="flex justify-end pt-2">
                  <div className="w-full max-w-sm space-y-2.5 bg-slate-50/80 border border-slate-200 p-5 rounded-xl text-xs">
                    {partsSubtotal > 0 && (
                      <div className="flex justify-between items-center text-slate-600">
                        <span>Spare Parts Subtotal:</span>
                        <span className="font-mono font-semibold text-slate-900">{partsSubtotal.toFixed(2)} AED</span>
                      </div>
                    )}
                    {laborSubtotal > 0 && (
                      <div className="flex justify-between items-center text-slate-600">
                        <span>Services Subtotal:</span>
                        <span className="font-mono font-semibold text-slate-900">{laborSubtotal.toFixed(2)} AED</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-slate-600 border-t border-slate-200/80 pt-2">
                      <span className="font-medium">Gross Subtotal:</span>
                      <span className="font-mono font-bold text-slate-900">{invoice.subtotalAed.toFixed(2)} AED</span>
                    </div>

                    {(invoice.discountAmountAed ?? 0) > 0 && (
                      <div className="flex justify-between items-center text-rose-600 font-semibold">
                        <span>Commercial Discount:</span>
                        <span className="font-mono">-{(invoice.discountAmountAed ?? 0).toFixed(2)} AED</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-slate-600">
                      <span>Taxable Subtotal:</span>
                      <span className="font-mono font-bold text-slate-900">
                        {(invoice.taxableSubtotalAed ?? (invoice.subtotalAed - (invoice.discountAmountAed ?? 0))).toFixed(2)} AED
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-slate-600">
                      <span className="flex items-center space-x-1.5">
                        <span>UAE VAT ({invoice.vatRate ?? 5}%):</span>
                        {invoice.isVatApplied ? (
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">5% APPLIED</span>
                        ) : (
                          <span className="text-[9px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-bold">EXEMPT</span>
                        )}
                      </span>
                      <span className="font-mono font-bold text-slate-900">{(invoice.vatAmountAed ?? 0).toFixed(2)} AED</span>
                    </div>

                    <div className="flex justify-between items-center pt-2.5 border-t-2 border-slate-300 bg-slate-900 text-white p-3.5 rounded-lg mt-2 shadow-sm">
                      <span className="text-xs font-black uppercase tracking-wider text-slate-200">TOTAL AMOUNT PAYABLE:</span>
                      <span className="text-xl font-black text-amber-400 font-mono">
                        {invoice.totalAmountAed.toFixed(2)} AED
                      </span>
                    </div>

                    <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs">
                      <div className="flex justify-between items-center text-slate-600 font-semibold">
                        <span>Amount Settled / Paid:</span>
                        <span className="font-mono text-emerald-700 font-bold">
                          {(invoice.amountPaidAed ?? 0).toFixed(2)} AED
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-slate-900 font-bold">
                        <span>Outstanding Balance Due:</span>
                        <span className={`font-mono font-black ${(invoice.balanceDueAed ?? invoice.totalAmountAed) > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                          {((invoice.balanceDueAed ?? invoice.totalAmountAed)).toFixed(2)} AED
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Multi-Stage Corporate Signatures & Approvals Section */}
          <div className="pt-6 border-t border-slate-200">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-xs">
              <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">
                  Prepared By: {invoice.preparedByStaffName || invoice.createdByName || 'Accounts & Billing'}
                </span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">{invoice.preparedByStaffRole || 'Billing Specialist'}</span>
              </div>
              <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">
                  Reviewed By: {invoice.reviewedByStaffName || 'Finance Controller'}
                </span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">{invoice.reviewedByStaffRole || 'Finance & Commercial Control'}</span>
              </div>
              <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">
                  Approved By: {invoice.signatoryName || invoice.approvedByName || 'Authorized Signatory'}
                </span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">{invoice.signatoryDesignation || 'Director of Technical Operations'}</span>
              </div>
              <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">Customer Acceptance</span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">Authorized Client Representative</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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
              <div className="overflow-x-auto">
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
