import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  useInvoiceDetail,
  useUpdateInvoiceStatus,
  useSendInvoiceEmail,
  useRecordInvoicePayment,
} from '../../features/invoices/hooks/useInvoices';
import { invoiceService } from '../../services/invoiceService';
import { staffService } from '../../services/staffService';
import { InvoiceStatus } from '../../types/invoice.types';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { useToastStore } from '../../store/useToastStore';
import {
  ArrowLeft,
  Download,
  Mail,
  MessageSquare,
  AlertCircle,
  Lock,
  FileEdit,
  CreditCard,
  DollarSign,
} from 'lucide-react';
import { MagnavoltLogo } from '../../components/common/MagnavoltLogo';

export function InvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const invoiceId = Number(id);
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const { data: invoice, isLoading, isError } = useInvoiceDetail(invoiceId);
  const updateStatusMutation = useUpdateInvoiceStatus();
  const recordPaymentMutation = useRecordInvoicePayment();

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
  const sendEmailMutation = useSendInvoiceEmail();

  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<number>(0);

  const [isEmailOpen, setIsEmailOpen] = useState(false);
  const [overrideEmail, setOverrideEmail] = useState('');

  // Edit Invoice Details Modal State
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
      addToast({ type: 'success', title: 'Invoice Details Updated', description: 'Invoice parameter snapshot and banking remittance details updated.' });
      setIsDetailsOpen(false);
      window.location.reload();
    } catch {
      addToast({ type: 'error', title: 'Update Failed', description: 'Failed to update invoice details.' });
    } finally {
      setIsSavingDetails(false);
    }
  };

  const getStatusBadge = (status: InvoiceStatus) => {
    const s = typeof status === 'string' ? status : String(status);
    switch (s.toLowerCase()) {
      case 'unpaid':
      case '0':
        return <Badge variant="warning">Unpaid Outstanding</Badge>;
      case 'paid':
      case '1':
        return <Badge variant="success">Paid</Badge>;
      case 'overdue':
      case '2':
        return <Badge variant="destructive">Overdue</Badge>;
      case 'cancelled':
      case '3':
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
    try {
      const res = await invoiceService.getWhatsAppUrl(invoice.id);
      window.open(res.whatsAppUrl, '_blank');
    } catch {
      addToast({ type: 'error', title: 'WhatsApp Sharing Failed', description: 'Could not generate WhatsApp share link.' });
    }
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;
    await updateStatusMutation.mutateAsync({
      id: invoice.id,
      data: { status: Number(selectedStatus) },
    });
    setIsStatusOpen(false);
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
        subtitle={`Issued on ${new Date(invoice.issuedAt).toLocaleDateString()} for ${invoice.customerName}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleDownloadPdf} className="text-xs text-blue-700 bg-blue-50 border-blue-200">
              <Download className="h-3.5 w-3.5 mr-1" /> Download PDF
            </Button>
            <Button size="sm" variant="outline" onClick={() => setIsEmailOpen(true)} className="text-xs text-purple-700 bg-purple-50 border-purple-200">
              <Mail className="h-3.5 w-3.5 mr-1" /> Email
            </Button>
            <Button size="sm" variant="outline" onClick={handleWhatsApp} className="text-xs text-emerald-700 bg-emerald-50 border-emerald-200">
              <MessageSquare className="h-3.5 w-3.5 mr-1" /> WhatsApp
            </Button>
            <Button size="sm" variant="outline" onClick={handleOpenDetailsModal} className="text-xs border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100">
              <FileEdit className="h-3.5 w-3.5 mr-1" /> Edit Invoice Details
            </Button>
            {(invoice.balanceDueAed ?? invoice.totalAmountAed) > 0 && (
              <Button size="sm" onClick={handleOpenPaymentModal} className="text-xs bg-[#E09C47] hover:bg-amber-600 text-slate-950 font-black tracking-wider uppercase">
                <CreditCard className="h-3.5 w-3.5 mr-1" /> RECORD PAYMENT ➔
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
          <Badge variant="neutral" className="flex items-center">
            <Lock className="h-3 w-3 mr-1 text-slate-400" /> Immutable Snapshot
          </Badge>
          {getStatusBadge(invoice.status)}
        </div>
      </div>

      {/* Official Enterprise Tax Invoice Letterhead Document Viewer */}
      <Card className="border-slate-300 shadow-xl bg-white overflow-hidden text-slate-900 rounded-xl print:shadow-none print:border-none">
        {/* Top Primary Navy Brand Banner Header */}
        <div className="bg-slate-950 text-white p-6 sm:p-8 border-b-4 border-magnavolt-accent">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-slate-900 rounded-xl border border-slate-800 shadow-md">
                <MagnavoltLogo variant="primary" height={42} />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
                  MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C
                </h1>
                <p className="text-xs font-semibold text-magnavolt-accent tracking-wide mt-0.5">
                  Commercial & Industrial Machinery Engineering Services
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  P.O. Box 94821, Dubai & Abu Dhabi, United Arab Emirates
                </p>
                <p className="text-[11px] text-slate-300 font-mono font-semibold">
                  TRN: 100492817200003  |  Trade License: CN-1092834
                </p>
              </div>
            </div>

            <div className="text-left md:text-right space-y-1">
              <div className="inline-block bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 px-3 py-1 rounded-md text-xs font-black uppercase tracking-widest">
                COMMERCIAL INVOICE
              </div>
              <p className="text-xl font-black text-white font-mono">{invoice.invoiceNumber}</p>
              <p className="text-xs text-slate-400">
                Issued Date: {new Date(invoice.issuedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>

        <CardContent className="p-6 sm:p-8 space-y-6">
          {/* Customer & Workflow Traceability Section */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">CLIENT / CUSTOMER INFORMATION</span>
              <p className="font-bold text-slate-900 text-sm">{invoice.companyName || invoice.customerName}</p>
              <p className="text-xs text-slate-700 font-semibold">Attention: {invoice.customerName}</p>
              <p className="text-xs text-slate-600">Contact: accounting@client.ae</p>
              <p className="text-xs text-slate-600 font-mono">Client TRN: 10039281700003 (Registered Corporate Account)</p>
            </div>

            <div className="md:col-span-6 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">DOCUMENT & WORKFLOW TRACEABILITY</span>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Linked Service Ticket:</span>
                <span className="font-bold text-slate-900 font-mono">SR-2026-0089</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Source Quotation Ref:</span>
                <span className="font-bold text-magnavolt-navy font-mono">{invoice.quotationNumber}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Payment Terms:</span>
                <span className="font-semibold text-slate-900">{invoice.paymentTerms || 'Net 30 Days'}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Transaction Currency:</span>
                <span className="font-bold text-slate-900 font-mono">AED (United Arab Emirates Dirham)</span>
              </div>
            </div>
          </div>

          {/* Project Scope & Technical Remarks */}
          <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-4 space-y-1.5 text-xs text-slate-800">
            <span className="text-[10px] font-bold text-magnavolt-navy uppercase tracking-widest">PROJECT SCOPE & TECHNICAL SPECIFICATIONS</span>
            <p className="font-semibold text-slate-900">
              Lead Engineer: <span className="font-normal text-slate-700">{invoice.leadEngineerName || 'Senior Engineering Specialist'}</span> | Estimated Duration: <span className="font-normal text-slate-700">Completed Execution</span>
            </p>
            <p className="text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900">Scope Summary:</span> {invoice.scopeSummary || 'Girbau Industrial Ironer Heating Element replacement completed.'}
            </p>
            <p className="font-semibold text-amber-900">
              Warranty Terms: <span className="font-normal text-amber-800">{invoice.warrantyDuration ? `${invoice.warrantyDuration} ${invoice.warrantyUnit} — ${invoice.warrantyDescription}` : '90 Days Commercial Warranty Valid'}</span>
            </p>
          </div>

          {/* Bank Remittance Details Box */}
          <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="text-[10px] font-bold text-magnavolt-accent uppercase tracking-widest">BANK PAYMENT REMITTANCE DETAILS (UAE)</span>
              <span className="text-[10px] text-slate-400">Corporate Banking</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-300">
              <div>
                <p className="text-slate-400 text-[10px]">Beneficiary Account Name:</p>
                <p className="font-bold text-white text-xs">{invoice.bankAccountName || 'MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C'}</p>
                <p className="text-slate-400 text-[10px] mt-1.5">Bank Institution:</p>
                <p className="font-semibold text-slate-200">{invoice.bankName || 'Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)'}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px]">IBAN (AED):</p>
                <p className="font-mono font-bold text-magnavolt-accent text-xs">{invoice.iban || 'AE48 0260 0000 1234 5678 901'}</p>
                <p className="text-slate-400 text-[10px] mt-1.5">SWIFT / BIC Code:</p>
                <p className="font-mono font-semibold text-slate-200">{invoice.swiftCode || 'CBDUAE2X'}</p>
              </div>
            </div>
          </div>

          {/* Snapshot Line Items Table */}
          <div className="overflow-hidden border border-slate-200 rounded-xl shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4 w-12 text-center">#</th>
                  <th className="py-3.5 px-4">Description / Scope of Work</th>
                  <th className="py-3.5 px-3 text-center w-20">Qty</th>
                  <th className="py-3.5 px-4 text-right w-36">Unit Price (AED)</th>
                  <th className="py-3.5 px-4 text-right w-40">Total (AED)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white font-medium">
                {invoice.items.map((item, idx) => (
                  <tr key={item.id} className={idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                    <td className="py-3 px-4 text-center font-bold text-slate-400">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{item.itemDescription}</td>
                    <td className="py-3 px-3 text-center font-bold text-slate-800">{item.quantity}</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-700">{item.unitPriceAed.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">{item.lineTotalAed.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Financial Totals Breakdown & Payment Status */}
          <div className="flex justify-end">
            <div className="w-full max-w-sm space-y-2.5 bg-slate-50 border border-slate-200 p-5 rounded-xl">
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span>Subtotal AED:</span>
                <span className="font-mono font-bold text-slate-900">{invoice.subtotalAed.toFixed(2)} AED</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 bg-slate-900 text-white p-3.5 rounded-lg">
                <span className="text-xs font-black uppercase tracking-wider">INVOICE TOTAL:</span>
                <span className="text-xl font-black text-magnavolt-accent font-mono">
                  {invoice.subtotalAed.toFixed(2)} AED
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 space-y-1 text-xs">
                <div className="flex justify-between items-center text-slate-600 font-semibold">
                  <span>Amount Settled:</span>
                  <span className="font-mono text-emerald-600">
                    {String(invoice.status).toLowerCase() === 'paid' || String(invoice.status) === '1' ? `${invoice.subtotalAed.toFixed(2)} AED` : '0.00 AED'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-900 font-bold">
                  <span>Outstanding Balance:</span>
                  <span className="font-mono text-slate-900">
                    {String(invoice.status).toLowerCase() === 'paid' || String(invoice.status) === '1' ? '0.00 AED' : `${invoice.subtotalAed.toFixed(2)} AED`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Multi-Stage Corporate Signatures & Approvals Section */}
          <div className="pt-6 border-t border-slate-200">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">Prepared By: {invoice.preparedByStaffName || 'Accounts & Billing'}</span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">{invoice.preparedByStaffRole || 'Billing Specialist'}</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">Reviewed By: {invoice.reviewedByStaffName || 'Finance Controller'}</span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">{invoice.reviewedByStaffRole || 'Finance Controller'}</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">Approved By: {invoice.approvedByStaffName || 'General Management'}</span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">{invoice.approvedByStaffRole || 'General Manager'}</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">Client Acceptance & Stamp</span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">Authorized Signature & Date</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Financial Summary & Payment History Ledger Card */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 uppercase font-display tracking-wider flex items-center">
              <DollarSign className="w-4 h-4 mr-2 text-[#E09C47]" /> Financial Summary & Payment History
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Recorded payments, outstanding balance, and accounting ledger</p>
          </div>
          {(invoice.balanceDueAed ?? invoice.totalAmountAed) > 0 && (
            <Button
              size="sm"
              onClick={handleOpenPaymentModal}
              className="bg-[#E09C47] hover:bg-amber-600 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-xs px-4"
            >
              <CreditCard className="w-4 h-4 mr-1.5" /> RECORD PAYMENT ➔
            </Button>
          )}
        </div>

        <CardContent className="p-6 space-y-6">
          {/* Top 4-Column Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Grand Total</span>
              <span className="text-lg font-black text-slate-900 font-mono mt-1 block">
                {invoice.totalAmountAed.toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-xs font-normal">AED</span>
              </span>
            </div>

            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-lg">
              <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">Amount Paid</span>
              <span className="text-lg font-black text-emerald-900 font-mono mt-1 block">
                {(invoice.amountPaidAed ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-xs font-normal">AED</span>
              </span>
            </div>

            <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-lg">
              <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">Balance Due</span>
              <span className="text-lg font-black text-amber-950 font-mono mt-1 block">
                {(invoice.balanceDueAed ?? invoice.totalAmountAed).toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-xs font-normal">AED</span>
              </span>
            </div>

            <div className="p-4 bg-slate-900 text-white rounded-lg flex flex-col justify-center">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Payment Status</span>
              <div className="mt-1">{getStatusBadge(invoice.status)}</div>
            </div>
          </div>

          {/* Payment History Table */}
          <div>
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-3">Payment Receipts Ledger</h3>
            {!invoice.payments || invoice.payments.length === 0 ? (
              <div className="p-6 bg-slate-50 border border-slate-200 rounded-lg text-center">
                <p className="text-xs font-medium text-slate-500">No payment receipts recorded yet for this tax invoice.</p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold uppercase border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Payment Date</th>
                      <th className="py-2.5 px-3">Method</th>
                      <th className="py-2.5 px-3">Reference / Transaction ID</th>
                      <th className="py-2.5 px-3 text-right">Amount (AED)</th>
                      <th className="py-2.5 px-3">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    {invoice.payments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          {new Date(p.paymentDate).toLocaleDateString('en-AE', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-800">
                            {p.paymentMethod}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">{p.paymentReference || 'N/A'}</td>
                        <td className="py-2.5 px-3 text-right font-black font-mono text-emerald-800">
                          {p.amountAed.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 max-w-xs truncate">{p.notes || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Record Payment Modal */}
      <Dialog isOpen={isPaymentOpen} onClose={() => setIsPaymentOpen(false)} title={`Record Payment — Invoice ${invoice.invoiceNumber}`}>
        <form onSubmit={handleRecordPaymentSubmit} className="space-y-4 pt-2">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-900">Outstanding Balance Due:</span>
            <span className="text-sm font-black font-mono text-amber-950">
              AED {(invoice.balanceDueAed ?? invoice.totalAmountAed).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Payment Amount (AED) <span className="text-red-500">*</span>
            </label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              max={invoice.balanceDueAed ?? invoice.totalAmountAed}
              required
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(Number(e.target.value))}
              className="h-10 text-sm font-mono font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Payment Method <span className="text-red-500">*</span>
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900 bg-white"
            >
              <option value="Bank Transfer">Bank Transfer (WPS / SWIFT / IBAN)</option>
              <option value="Cheque">Corporate Cheque</option>
              <option value="Cash">Cash Receipt</option>
              <option value="Credit Card">Credit Card</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Payment Reference / Cheque / Transaction #
            </label>
            <Input
              type="text"
              placeholder="e.g. TRN-998822 / CHQ-00123"
              value={paymentReference}
              onChange={(e) => setPaymentReference(e.target.value)}
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Accounting Notes
            </label>
            <textarea
              rows={2}
              placeholder="Optional payment description or bank deposit notes..."
              value={paymentNotes}
              onChange={(e) => setPaymentNotes(e.target.value)}
              className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsPaymentOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-[#E09C47] hover:bg-amber-600 text-slate-950 font-black text-xs uppercase" isLoading={recordPaymentMutation.isPending}>
              Confirm & Record Payment
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 1: Update Payment Status */}
      <Dialog isOpen={isStatusOpen} onClose={() => setIsStatusOpen(false)} title="Update Invoice Payment Status">
        <form onSubmit={handleStatusSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(Number(e.target.value))}
              className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            >
              <option value={0}>Unpaid Outstanding</option>
              <option value={1}>Paid</option>
              <option value={2}>Overdue</option>
              <option value={3}>Cancelled</option>
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsStatusOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={updateStatusMutation.isPending}>
              Update Payment Status
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Send Email */}
      <Dialog isOpen={isEmailOpen} onClose={() => setIsEmailOpen(false)} title={`Send Email — ${invoice.invoiceNumber}`}>
        <form onSubmit={handleSendEmailSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Override Recipient Email (Optional)</label>
            <Input
              type="email"
              placeholder="e.g. accounting@company.ae"
              value={overrideEmail}
              onChange={(e) => setOverrideEmail(e.target.value)}
              className="h-9 text-xs"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsEmailOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={sendEmailMutation.isPending}>
              Dispatch Invoice Email
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Edit Invoice Details */}
      <Dialog isOpen={isDetailsOpen} onClose={() => setIsDetailsOpen(false)} title={`Edit Invoice Parameters — ${invoice.invoiceNumber}`}>
        <form onSubmit={handleDetailsSubmit} className="space-y-4 pt-2 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice Payment Due Date</label>
              <Input
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Terms</label>
              <select
                value={editPaymentTerms}
                onChange={(e) => setEditPaymentTerms(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-3 text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="Immediate">Immediate</option>
                <option value="Net 7 Days">Net 7 Days</option>
                <option value="Net 15 Days">Net 15 Days</option>
                <option value="Net 30 Days">Net 30 Days</option>
                <option value="Net 45 Days">Net 45 Days</option>
                <option value="Net 60 Days">Net 60 Days</option>
              </select>
            </div>
          </div>

          {/* Bank Override Controls */}
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 text-xs font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!editHasBankOverride}
                  onChange={(e) => setEditHasBankOverride(!e.target.checked)}
                  className="rounded text-magnavolt-navy focus:ring-magnavolt-accent h-4 w-4"
                />
                <span>Use Master Company Bank Remittance Details</span>
              </label>
              <Badge variant={editHasBankOverride ? 'warning' : 'neutral'} className="text-[10px]">
                {editHasBankOverride ? 'Custom Override Active' : 'Standard Company Bank'}
              </Badge>
            </div>

            {editHasBankOverride && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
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
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Override Account Beneficiary Name</label>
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
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Override SWIFT / BIC Code</label>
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Internal Notes / Payment Instructions</label>
            <textarea
              rows={2}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-3">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">Staff Directory Signatories</span>
            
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
                    <option key={s.id} value={s.id}>{s.staffName} ({s.expertise || 'Staff'})</option>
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
                    <option key={s.id} value={s.id}>{s.staffName} ({s.expertise || 'Staff'})</option>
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
                    <option key={s.id} value={s.id}>{s.staffName} ({s.expertise || 'Staff'})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsDetailsOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-amber-600 hover:bg-amber-700 text-white" isLoading={isSavingDetails}>
              Save Invoice Details
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
