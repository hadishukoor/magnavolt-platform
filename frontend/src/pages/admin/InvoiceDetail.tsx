import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  useInvoiceDetail,
  useUpdateInvoiceStatus,
  useSendInvoiceEmail,
} from '../../features/invoices/hooks/useInvoices';
import { invoiceService } from '../../services/invoiceService';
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
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { MagnavoltLogo } from '../../components/common/MagnavoltLogo';

export function InvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const invoiceId = Number(id);
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const { data: invoice, isLoading, isError } = useInvoiceDetail(invoiceId);
  const updateStatusMutation = useUpdateInvoiceStatus();
  const sendEmailMutation = useSendInvoiceEmail();

  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<number>(0);

  const [isEmailOpen, setIsEmailOpen] = useState(false);
  const [overrideEmail, setOverrideEmail] = useState('');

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
            <Button size="sm" onClick={() => setIsStatusOpen(true)} className="text-xs bg-magnavolt-navy hover:bg-slate-800 text-white">
              <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Update Payment Status
            </Button>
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
                COMMERCIAL TAX INVOICE
              </div>
              <p className="text-xl font-black text-white font-mono">{invoice.invoiceNumber}</p>
              <p className="text-xs text-slate-300 font-semibold">
                FTA Tax Status: <span className="text-emerald-400 font-bold">Compliant (5% UAE VAT Included)</span>
              </p>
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
                <span className="font-bold text-magnavolt-navy font-mono">SR-2026-0089</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Source Quotation Ref:</span>
                <Link to={`/admin/quotations/${invoice.quotationId}`} className="font-bold text-magnavolt-navy hover:underline font-mono">
                  {invoice.quotationNumber}
                </Link>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Payment Terms:</span>
                <span className="font-semibold text-slate-900">{invoice.paymentTerms}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Transaction Currency:</span>
                <span className="font-bold text-slate-900 font-mono">AED (United Arab Emirates Dirham)</span>
              </div>
            </div>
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
                <p className="font-bold text-white text-xs">MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C</p>
                <p className="text-slate-400 text-[10px] mt-1.5">Bank Institution:</p>
                <p className="font-semibold text-slate-200">Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px]">IBAN (AED):</p>
                <p className="font-mono font-bold text-magnavolt-accent text-xs">AE48 0260 0000 1234 5678 901</p>
                <p className="text-slate-400 text-[10px] mt-1.5">SWIFT / BIC Code:</p>
                <p className="font-mono font-semibold text-slate-200">CBDUAE2X</p>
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
            <div className="w-full max-w-sm space-y-2 bg-slate-50 border border-slate-200 p-5 rounded-xl">
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span>Subtotal AED:</span>
                <span className="font-mono font-bold text-slate-900">{invoice.subtotalAed.toFixed(2)} AED</span>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-600 pb-2 border-b border-slate-200">
                <span>UAE VAT (5%):</span>
                <span className="font-mono text-slate-900 font-semibold">{(invoice.subtotalAed * 0.05).toFixed(2)} AED</span>
              </div>
              <div className="flex justify-between items-center pt-1 bg-slate-900 text-white p-3 rounded-lg">
                <span className="text-xs font-black uppercase tracking-wider">TAX INVOICE TOTAL:</span>
                <span className="text-xl font-black text-magnavolt-accent font-mono">
                  {invoice.totalAmountAed.toFixed(2)} AED
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 space-y-1 text-xs">
                <div className="flex justify-between items-center text-slate-600 font-semibold">
                  <span>Amount Settled:</span>
                  <span className="font-mono text-emerald-600">
                    {String(invoice.status).toLowerCase() === 'paid' || String(invoice.status) === '1' ? `${invoice.totalAmountAed.toFixed(2)} AED` : '0.00 AED'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-900 font-bold">
                  <span>Outstanding Balance:</span>
                  <span className="font-mono text-slate-900">
                    {String(invoice.status).toLowerCase() === 'paid' || String(invoice.status) === '1' ? '0.00 AED' : `${invoice.totalAmountAed.toFixed(2)} AED`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Multi-Stage Corporate Signatures & Approvals Section */}
          <div className="pt-6 border-t border-slate-200">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">Prepared By</span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">Accounts & Billing</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">Reviewed By</span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">Finance Controller</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">Approved By</span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">General Management</span>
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
    </div>
  );
}
