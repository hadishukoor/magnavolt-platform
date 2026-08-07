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
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { useToastStore } from '../../store/useToastStore';
import {
  Receipt,
  Building,
  ArrowLeft,
  Download,
  Mail,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Lock,
} from 'lucide-react';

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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Snapshot Line Items Table (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <Receipt className="h-4 w-4 text-emerald-600" />
                <span>100% Immutable Invoice Snapshot Items</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Item Description</th>
                      <th className="py-3 px-3 text-center">Qty</th>
                      <th className="py-3 px-4 text-right">Unit Price (AED)</th>
                      <th className="py-3 px-4 text-right">Line Total (AED)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {invoice.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 px-4 text-slate-900 font-semibold">{item.itemDescription}</td>
                        <td className="py-3 px-3 text-center font-bold">{item.quantity}</td>
                        <td className="py-3 px-4 text-right font-mono">{item.unitPriceAed.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">{item.lineTotalAed.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Grand Total Box */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl flex justify-between items-center">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Payment Terms</p>
              <p className="text-sm font-bold text-white mt-0.5">{invoice.paymentTerms}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400 font-semibold uppercase">Invoice Amount Due</p>
              <p className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono mt-0.5">
                {invoice.totalAmountAed.toFixed(2)} AED
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Customer Info & Linked Quotation (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-sm font-bold text-slate-900">Billing Account Details</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-semibold">Customer Name</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">{invoice.customerName}</p>
              </div>
              {invoice.companyName && (
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Company Account</span>
                  <p className="font-semibold text-slate-900 mt-0.5 flex items-center">
                    <Building className="h-3.5 w-3.5 mr-1 text-slate-400" />
                    {invoice.companyName}
                  </p>
                </div>
              )}
              <div className="border-t border-slate-100 pt-3">
                <span className="text-slate-500 text-[10px] uppercase font-semibold">Source Quotation</span>
                <p className="mt-0.5 font-mono font-bold text-magnavolt-navy">
                  <Link to={`/admin/quotations/${invoice.quotationId}`} className="hover:underline">
                    {invoice.quotationNumber}
                  </Link>
                </p>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <span className="text-slate-500 text-[10px] uppercase font-semibold">Issued Date</span>
                <p className="font-mono font-bold text-slate-900 mt-0.5">
                  {new Date(invoice.issuedAt).toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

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
