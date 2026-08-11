import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  useQuotations,
  useCreateQuotation,
  useSendQuotationEmail,
  useGenerateInvoice,
} from '../../features/quotations/hooks/useQuotations';
import { quotationService } from '../../services/quotationService';
import { QuotationDto, QuotationStatus, CreateQuotationItemDto } from '../../types/quotation.types';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { useToastStore } from '../../store/useToastStore';
import {
  Plus,
  Search,
  Filter,
  Eye,
  FileText,
  Download,
  Mail,
  MessageSquare,
  Receipt,
  Trash2,
  AlertCircle,
  Building,
} from 'lucide-react';

export function QuotationsList() {
  const [searchParams] = useSearchParams();
  const initialReqId = searchParams.get('serviceRequestId');

  const { data: quotations, isLoading, isError } = useQuotations();
  const createMutation = useCreateQuotation();
  const sendEmailMutation = useSendQuotationEmail();
  const generateInvoiceMutation = useGenerateInvoice();
  const { addToast } = useToastStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals State
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    if (initialReqId && !isNaN(Number(initialReqId))) {
      setIsCreateOpen(true);
      setCreateForm((prev) => ({ ...prev, serviceRequestId: Number(initialReqId) }));
    }
  }, [initialReqId]);
  const [emailTarget, setEmailTarget] = useState<QuotationDto | null>(null);
  const [overrideEmail, setOverrideEmail] = useState('');

  const [invoiceTarget, setInvoiceTarget] = useState<QuotationDto | null>(null);
  const [paymentTermsDays, setPaymentTermsDays] = useState(30);

  // Form State for Creating Quotation
  const [createForm, setCreateForm] = useState({
    serviceRequestId: Number(initialReqId) || 1,
    discountAmountAed: 0,
    validityDays: 30,
    notes: '',
  });

  const [lineItems, setLineItems] = useState<CreateQuotationItemDto[]>([
    { itemDescription: 'Commercial Machinery On-Site Diagnostic & Labor', quantity: 1, unitPriceAed: 450 },
  ]);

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

  const filteredQuotations = (quotations || []).filter((q) => {
    const matchesSearch =
      q.quotationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (q.companyName && q.companyName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || String(q.status).toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  // Calculate Subtotal & Total for Form
  const formSubtotal = lineItems.reduce((acc, item) => acc + item.quantity * item.unitPriceAed, 0);
  const formTotal = Math.max(0, formSubtotal - Number(createForm.discountAmountAed || 0));

  const handleAddLineItem = () => {
    setLineItems([...lineItems, { itemDescription: '', quantity: 1, unitPriceAed: 0 }]);
  };

  const handleRemoveLineItem = (index: number) => {
    if (lineItems.length === 1) return;
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleLineItemChange = (index: number, field: keyof CreateQuotationItemDto, value: any) => {
    const updated = [...lineItems];
    updated[index] = { ...updated[index], [field]: value };
    setLineItems(updated);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lineItems.length === 0 || !lineItems[0].itemDescription.trim()) return;

    await createMutation.mutateAsync({
      serviceRequestId: Number(createForm.serviceRequestId),
      discountAmountAed: Number(createForm.discountAmountAed),
      validityDays: Number(createForm.validityDays),
      notes: createForm.notes,
      items: lineItems,
    });
    setIsCreateOpen(false);
  };

  const handleDownloadPdf = async (q: QuotationDto) => {
    try {
      addToast({ type: 'info', title: 'Generating PDF', description: `Preparing QuestPDF document for ${q.quotationNumber}...` });
      const blob = await quotationService.downloadPdf(q.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Quotation-${q.quotationNumber}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast({ type: 'error', title: 'PDF Generation Error', description: 'Failed to download PDF document.' });
    }
  };

  const handleWhatsApp = async (q: QuotationDto) => {
    try {
      const res = await quotationService.getWhatsAppUrl(q.id);
      window.open(res.whatsAppUrl, '_blank');
    } catch {
      addToast({ type: 'error', title: 'WhatsApp Sharing Failed', description: 'Could not generate WhatsApp share URL.' });
    }
  };

  const handleSendEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailTarget) return;
    await sendEmailMutation.mutateAsync({
      id: emailTarget.id,
      data: { overrideRecipientEmail: overrideEmail || undefined },
    });
    setEmailTarget(null);
    setOverrideEmail('');
  };

  const handleGenerateInvoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceTarget) return;
    await generateInvoiceMutation.mutateAsync({
      quotationId: invoiceTarget.id,
      paymentTermsDays: Number(paymentTermsDays),
    });
    setInvoiceTarget(null);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Commercial Quotations Engine"
        subtitle="Commercial Price Estimates, Price Override Independence & Revision Chains"
        action={
          <Button
            size="sm"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus className="h-4 w-4 mr-1.5" /> Issue Quotation
          </Button>
        }
      />

      {/* Filter Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white">
        <CardContent className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search quotation #, customer, company..."
              className="pl-9 h-10 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto">
            <Filter className="h-4 w-4 text-slate-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 font-semibold focus:ring-2 focus:ring-slate-900 focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="SentToCustomer">Sent to Customer</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Expired">Expired</option>
              <option value="Invoiced">Invoiced</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold text-slate-900">
            Quotations Ledger ({filteredQuotations.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <SkeletonTable rows={5} />
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-xs text-red-600 space-y-2">
              <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
              <p className="font-bold">Failed to load quotations from backend host.</p>
            </div>
          ) : filteredQuotations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Quotation #</th>
                    <th className="py-3 px-3">Revision</th>
                    <th className="py-3 px-4">Customer / Company</th>
                    <th className="py-3 px-4 text-right">Total Amount (AED)</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4">Valid Until</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredQuotations.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">{q.quotationNumber}</td>
                      <td className="py-3 px-3 text-center font-mono font-bold whitespace-nowrap">v{q.revisionNumber}</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">{q.customerName}</span>
                          {q.companyName && (
                            <span className="text-[11px] text-slate-500 flex items-center mt-0.5">
                              <Building className="h-3 w-3 mr-1 text-slate-400" />
                              {q.companyName}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-black text-slate-900 text-sm font-mono whitespace-nowrap">
                        {q.totalAmountAed.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">{getStatusBadge(q.status)}</td>
                      <td className="py-3 px-4 text-slate-600 font-mono whitespace-nowrap">
                        {new Date(q.validUntil).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1">
                        <Link to={`/admin/quotations/${q.id}`}>
                          <Button size="sm" variant="ghost" className="h-8 px-2 text-slate-600 hover:text-slate-900">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDownloadPdf(q)}
                          className="h-8 px-2 text-blue-600 hover:bg-blue-50"
                          title="Download QuestPDF"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEmailTarget(q)}
                          className="h-8 px-2 text-purple-600 hover:bg-purple-50"
                          title="Send Email"
                        >
                          <Mail className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleWhatsApp(q)}
                          className="h-8 px-2 text-emerald-600 hover:bg-emerald-50"
                          title="Share via WhatsApp"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setInvoiceTarget(q)}
                          className="h-8 px-2 text-amber-600 hover:bg-amber-50"
                          title="Generate Immutable Invoice"
                        >
                          <Receipt className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <FileText className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700">No Commercial Quotations Found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal 1: Create Quotation Dialog */}
      <Dialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Issue Commercial Quotation">
        <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2 max-h-[75vh] overflow-y-auto pr-1">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Service Request ID</label>
            <Input
              type="number"
              required
              value={createForm.serviceRequestId}
              onChange={(e) => setCreateForm({ ...createForm, serviceRequestId: Number(e.target.value) })}
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-2 border-t border-slate-200 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Quotation Line Items</span>
              <Button type="button" size="xs" variant="outline" onClick={handleAddLineItem} className="text-xs">
                <Plus className="h-3 w-3 mr-1" /> Add Line
              </Button>
            </div>

            {lineItems.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
                <div className="col-span-6">
                  <Input
                    type="text"
                    placeholder="Description (e.g. Inverter Motor Board)"
                    required
                    value={item.itemDescription}
                    onChange={(e) => handleLineItemChange(idx, 'itemDescription', e.target.value)}
                    className="h-8 text-xs bg-white"
                  />
                </div>
                <div className="col-span-2">
                  <Input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => handleLineItemChange(idx, 'quantity', Number(e.target.value))}
                    className="h-8 text-xs bg-white text-center"
                  />
                </div>
                <div className="col-span-3">
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Unit Price AED"
                    value={item.unitPriceAed}
                    onChange={(e) => handleLineItemChange(idx, 'unitPriceAed', Number(e.target.value))}
                    className="h-8 text-xs bg-white text-right"
                  />
                </div>
                <div className="col-span-1 text-center">
                  <button
                    type="button"
                    onClick={() => handleRemoveLineItem(idx)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Discount Amount (AED)</label>
              <Input
                type="number"
                min={0}
                value={createForm.discountAmountAed}
                onChange={(e) => setCreateForm({ ...createForm, discountAmountAed: Number(e.target.value) })}
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Validity (Days)</label>
              <Input
                type="number"
                min={1}
                value={createForm.validityDays}
                onChange={(e) => setCreateForm({ ...createForm, validityDays: Number(e.target.value) })}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="bg-slate-900 text-white p-3 rounded-xl flex justify-between items-center text-xs font-bold">
            <span>Calculated Grand Total:</span>
            <span className="text-base text-magnavolt-accent font-black">{formTotal.toFixed(2)} AED</span>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-magnavolt-navy hover:bg-slate-800 text-white"
              isLoading={createMutation.isPending}
            >
              Issue Quotation
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Send Email Dialog */}
      <Dialog isOpen={!!emailTarget} onClose={() => setEmailTarget(null)} title={`Send Email — ${emailTarget?.quotationNumber || ''}`}>
        <form onSubmit={handleSendEmailSubmit} className="space-y-4 pt-2">
          <p className="text-xs text-slate-600">
            Send quotation PDF directly to customer. Leave override email blank to use registered customer email address.
          </p>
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
            <Button type="button" variant="outline" size="sm" onClick={() => setEmailTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-magnavolt-navy hover:bg-slate-800 text-white"
              isLoading={sendEmailMutation.isPending}
            >
              Dispatch Email
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Generate Invoice Dialog */}
      <Dialog isOpen={!!invoiceTarget} onClose={() => setInvoiceTarget(null)} title={`Generate Invoice — ${invoiceTarget?.quotationNumber || ''}`}>
        <form onSubmit={handleGenerateInvoiceSubmit} className="space-y-4 pt-2">
          <p className="text-xs text-slate-600">
            Generate 100% immutable billing invoice snapshot from approved quotation totals ({invoiceTarget?.totalAmountAed.toFixed(2)} AED).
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
            <Button type="button" variant="outline" size="sm" onClick={() => setInvoiceTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              isLoading={generateInvoiceMutation.isPending}
            >
              Generate Invoice Snapshot
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
