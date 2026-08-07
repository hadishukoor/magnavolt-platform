import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  useQuotationDetail,
  useUpdateQuotationStatus,
  useReviseQuotation,
  useSendQuotationEmail,
  useGenerateInvoice,
} from '../../features/quotations/hooks/useQuotations';
import { quotationService } from '../../services/quotationService';
import { QuotationStatus, CreateQuotationItemDto } from '../../types/quotation.types';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { useToastStore } from '../../store/useToastStore';
import {
  FileText,
  Building,
  ArrowLeft,
  Download,
  Mail,
  MessageSquare,
  Receipt,
  RotateCcw,
  AlertCircle,
  Plus,
  Trash2,
} from 'lucide-react';

export function QuotationDetail() {
  const { id } = useParams<{ id: string }>();
  const quotationId = Number(id);
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const { data: quotation, isLoading, isError } = useQuotationDetail(quotationId);
  const statusMutation = useUpdateQuotationStatus();
  const reviseMutation = useReviseQuotation();
  const sendEmailMutation = useSendQuotationEmail();
  const generateInvoiceMutation = useGenerateInvoice();

  // Modals
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<number>(0);

  const [isReviseOpen, setIsReviseOpen] = useState(false);
  const [reviseDiscount, setReviseDiscount] = useState<number>(0);
  const [reviseValidity, setReviseValidity] = useState<number>(30);
  const [reviseNotes, setReviseNotes] = useState<string>('');
  const [reviseItems, setReviseItems] = useState<CreateQuotationItemDto[]>([]);

  const [isEmailOpen, setIsEmailOpen] = useState(false);
  const [overrideEmail, setOverrideEmail] = useState('');

  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [paymentTermsDays, setPaymentTermsDays] = useState(30);

  const getStatusBadge = (status: QuotationStatus) => {
    const s = typeof status === 'string' ? status : String(status);
    switch (s.toLowerCase()) {
      case 'draft':
      case '0':
        return <Badge variant="neutral">Draft</Badge>;
      case 'senttocustomer':
      case '1':
        return <Badge variant="warning">Sent to Customer</Badge>;
      case 'approved':
      case '2':
        return <Badge variant="success">Approved</Badge>;
      case 'rejected':
      case '3':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'expired':
      case '4':
        return <Badge variant="neutral">Expired</Badge>;
      case 'invoiced':
      case '5':
        return <Badge variant="info">Invoiced</Badge>;
      default:
        return <Badge variant="neutral">{s}</Badge>;
    }
  };

  const handleDownloadPdf = async () => {
    if (!quotation) return;
    try {
      addToast({ type: 'info', title: 'Generating PDF', description: 'Preparing QuestPDF document...' });
      const blob = await quotationService.downloadPdf(quotation.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Quotation-${quotation.quotationNumber}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast({ type: 'error', title: 'PDF Error', description: 'Failed to download quotation PDF.' });
    }
  };

  const handleWhatsApp = async () => {
    if (!quotation) return;
    try {
      const res = await quotationService.getWhatsAppUrl(quotation.id);
      window.open(res.whatsAppUrl, '_blank');
    } catch {
      addToast({ type: 'error', title: 'WhatsApp Sharing Failed', description: 'Could not generate WhatsApp link.' });
    }
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation) return;
    await statusMutation.mutateAsync({ id: quotation.id, data: { status: Number(selectedStatus) } });
    setIsStatusOpen(false);
  };

  const handleOpenReviseModal = () => {
    if (!quotation) return;
    setReviseDiscount(quotation.discountAmountAed);
    setReviseValidity(30);
    setReviseNotes(`Revision of ${quotation.quotationNumber}`);
    setReviseItems(
      quotation.items.map((i) => ({
        partId: i.partId,
        itemDescription: i.itemDescription,
        quantity: i.quantity,
        unitPriceAed: i.unitPriceAed,
      }))
    );
    setIsReviseOpen(true);
  };

  const handleReviseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation || reviseItems.length === 0) return;
    await reviseMutation.mutateAsync({
      id: quotation.id,
      data: {
        serviceRequestId: quotation.serviceRequestId,
        discountAmountAed: Number(reviseDiscount),
        validityDays: Number(reviseValidity),
        notes: reviseNotes,
        items: reviseItems,
      },
    });
    setIsReviseOpen(false);
  };

  const handleSendEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation) return;
    await sendEmailMutation.mutateAsync({
      id: quotation.id,
      data: { overrideRecipientEmail: overrideEmail || undefined },
    });
    setIsEmailOpen(false);
  };

  const handleGenerateInvoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation) return;
    await generateInvoiceMutation.mutateAsync({
      quotationId: quotation.id,
      paymentTermsDays: Number(paymentTermsDays),
    });
    setIsInvoiceOpen(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (isError || !quotation) {
    return (
      <div className="space-y-6">
        <AdminPageHeader title="Quotation Detail" />
        <Card className="border-red-200 bg-red-50 text-center p-8">
          <AlertCircle className="mx-auto h-8 w-8 text-red-500 mb-2" />
          <p className="font-bold text-red-900 text-sm">Commercial Quotation Record Not Found</p>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/quotations')} className="mt-4">
            Back to Quotations Ledger
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Quotation ${quotation.quotationNumber} (v${quotation.revisionNumber})`}
        subtitle={`Issued for ${quotation.customerName} on ${new Date(quotation.createdAt).toLocaleDateString()}`}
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
            <Button size="sm" variant="outline" onClick={handleOpenReviseModal} className="text-xs border-slate-300 bg-white">
              <RotateCcw className="h-3.5 w-3.5 mr-1" /> Revise
            </Button>
            <Button size="sm" onClick={() => setIsInvoiceOpen(true)} className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white">
              <Receipt className="h-3.5 w-3.5 mr-1" /> Generate Invoice
            </Button>
          </div>
        }
      />

      <div className="flex items-center justify-between">
        <Link to="/admin/quotations" className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900">
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back to Quotations Ledger
        </Link>
        <div className="flex items-center space-x-2">
          <Button size="xs" variant="ghost" onClick={() => setIsStatusOpen(true)} className="text-xs">
            Edit Status
          </Button>
          {getStatusBadge(quotation.status)}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Line Items Table (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <FileText className="h-4 w-4 text-magnavolt-accent" />
                <span>Commercial Line Items Breakdown</span>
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
                    {quotation.items.map((item) => (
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

          {/* Financial Totals Summary Box */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl space-y-3">
            <div className="flex justify-between items-center text-xs text-slate-300">
              <span>Subtotal AED:</span>
              <span className="font-mono text-sm">{quotation.subtotalAed.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-xs text-slate-300 border-b border-slate-800 pb-3">
              <span>Commercial Discount AED:</span>
              <span className="font-mono text-sm text-red-400">-{quotation.discountAmountAed.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center pt-1">
              <span className="text-sm font-bold text-white uppercase tracking-wider">Grand Total (AED):</span>
              <span className="text-2xl sm:text-3xl font-black text-magnavolt-accent font-mono">
                {quotation.totalAmountAed.toFixed(2)} AED
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Customer Info & Terms (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-sm font-bold text-slate-900">Commercial Account Details</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-semibold">Customer Name</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">{quotation.customerName}</p>
              </div>
              {quotation.companyName && (
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Company Account</span>
                  <p className="font-semibold text-slate-900 mt-0.5 flex items-center">
                    <Building className="h-3.5 w-3.5 mr-1 text-slate-400" />
                    {quotation.companyName}
                  </p>
                </div>
              )}
              <div className="border-t border-slate-100 pt-3">
                <span className="text-slate-500 text-[10px] uppercase font-semibold">Linked Service Request</span>
                <p className="mt-0.5">
                  <Link to={`/admin/servicerequests/${quotation.serviceRequestId}`} className="font-bold text-magnavolt-navy hover:underline">
                    View Job Ticket #{quotation.serviceRequestId}
                  </Link>
                </p>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <span className="text-slate-500 text-[10px] uppercase font-semibold">Valid Until</span>
                <p className="font-mono font-bold text-slate-900 mt-0.5">
                  {new Date(quotation.validUntil).toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal 1: Update Status */}
      <Dialog isOpen={isStatusOpen} onClose={() => setIsStatusOpen(false)} title="Update Quotation Status">
        <form onSubmit={handleStatusSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Quotation Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(Number(e.target.value))}
              className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            >
              <option value={0}>Draft</option>
              <option value={1}>Sent to Customer</option>
              <option value={2}>Approved</option>
              <option value={3}>Rejected</option>
              <option value={4}>Expired</option>
              <option value={5}>Invoiced</option>
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsStatusOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={statusMutation.isPending}>
              Update Status
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Revise Quotation */}
      <Dialog isOpen={isReviseOpen} onClose={() => setIsReviseOpen(false)} title={`Issue Revision for ${quotation.quotationNumber}`}>
        <form onSubmit={handleReviseSubmit} className="space-y-4 pt-2 max-h-[75vh] overflow-y-auto pr-1">
          <p className="text-xs text-slate-600">
            Issuing a revision creates a new quotation record with an incremented revision number (v{quotation.revisionNumber + 1}).
          </p>

          <div className="space-y-2 border-t border-slate-200 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Line Items</span>
              <Button type="button" size="xs" variant="outline" onClick={() => setReviseItems([...reviseItems, { itemDescription: '', quantity: 1, unitPriceAed: 0 }])}>
                <Plus className="h-3 w-3 mr-1" /> Add Line
              </Button>
            </div>
            {reviseItems.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
                <div className="col-span-6">
                  <Input
                    type="text"
                    required
                    value={item.itemDescription}
                    onChange={(e) => {
                      const updated = [...reviseItems];
                      updated[idx].itemDescription = e.target.value;
                      setReviseItems(updated);
                    }}
                    className="h-8 text-xs bg-white"
                  />
                </div>
                <div className="col-span-2">
                  <Input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => {
                      const updated = [...reviseItems];
                      updated[idx].quantity = Number(e.target.value);
                      setReviseItems(updated);
                    }}
                    className="h-8 text-xs bg-white text-center"
                  />
                </div>
                <div className="col-span-3">
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.unitPriceAed}
                    onChange={(e) => {
                      const updated = [...reviseItems];
                      updated[idx].unitPriceAed = Number(e.target.value);
                      setReviseItems(updated);
                    }}
                    className="h-8 text-xs bg-white text-right"
                  />
                </div>
                <div className="col-span-1 text-center">
                  <button type="button" onClick={() => setReviseItems(reviseItems.filter((_, i) => i !== idx))} className="text-slate-400 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsReviseOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={reviseMutation.isPending}>
              Issue Revision v{quotation.revisionNumber + 1}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Send Email */}
      <Dialog isOpen={isEmailOpen} onClose={() => setIsEmailOpen(false)} title={`Send Email — ${quotation.quotationNumber}`}>
        <form onSubmit={handleSendEmailSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Override Recipient Email (Optional)</label>
            <Input
              type="email"
              placeholder="e.g. customer@domain.ae"
              value={overrideEmail}
              onChange={(e) => setOverrideEmail(e.target.value)}
              className="h-9 text-xs"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsEmailOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={sendEmailMutation.isPending}>
              Dispatch Email
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 4: Generate Invoice */}
      <Dialog isOpen={isInvoiceOpen} onClose={() => setIsInvoiceOpen(false)} title={`Generate Invoice — ${quotation.quotationNumber}`}>
        <form onSubmit={handleGenerateInvoiceSubmit} className="space-y-4 pt-2">
          <p className="text-xs text-slate-600">
            Generate 100% immutable billing invoice snapshot from approved quotation totals ({quotation.totalAmountAed.toFixed(2)} AED).
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Terms (Days)</label>
            <Input
              type="number"
              min={0}
              value={paymentTermsDays}
              onChange={(e) => setPaymentTermsDays(Number(e.target.value))}
              className="h-9 text-xs"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsInvoiceOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" isLoading={generateInvoiceMutation.isPending}>
              Generate Immutable Invoice Snapshot
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
