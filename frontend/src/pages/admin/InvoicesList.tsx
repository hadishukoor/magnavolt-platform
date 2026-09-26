import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  useInvoices,
  useUpdateInvoiceStatus,
  useSendInvoiceEmail,
} from '../../features/invoices/hooks/useInvoices';
import { invoiceService } from '../../services/invoiceService';
import { InvoiceDto, InvoiceStatus } from '../../types/invoice.types';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { useToastStore } from '../../store/useToastStore';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import { formatUaeDate } from '../../utils/dateUtils';
import { exportInvoicesToExcel } from '../../utils/excelExport';
import {
  Search,
  Filter,
  Eye,
  Receipt,
  Download,
  Mail,
  AlertCircle,
  Building,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Plus,
  Wrench,
} from 'lucide-react';

export function InvoicesList() {
  const { data: invoices, isLoading, isError } = useInvoices();
  const updateStatusMutation = useUpdateInvoiceStatus();
  const sendEmailMutation = useSendInvoiceEmail();
  const { addToast } = useToastStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'SERVICE' | 'COMMERCIAL'>('ALL');
  const [isExporting, setIsExporting] = useState(false);

  // Modals
  const [statusTarget, setStatusTarget] = useState<InvoiceDto | null>(null);
  const [newStatusValue, setNewStatusValue] = useState<number>(0);

  const [emailTarget, setEmailTarget] = useState<InvoiceDto | null>(null);
  const [overrideEmail, setOverrideEmail] = useState('');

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

  const filteredInvoices = (invoices || []).filter((inv) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(term) ||
      (inv.serviceRequestReference || (inv.serviceRequestId ? `sr-${inv.serviceRequestId}` : '')).toLowerCase().includes(term) ||
      (inv.quotationNumber || (inv.quotationId ? `qt-${inv.quotationId}` : '')).toLowerCase().includes(term) ||
      inv.customerName.toLowerCase().includes(term) ||
      (inv.companyName && inv.companyName.toLowerCase().includes(term));

    const invStatusStr = typeof inv.status === 'string' ? inv.status.toLowerCase() : String(inv.status);
    const filterLower = statusFilter.toLowerCase();
    const matchesStatus =
      statusFilter === 'ALL' ||
      invStatusStr === filterLower ||
      (filterLower === 'draft' && (invStatusStr === '0' || invStatusStr === 'draft')) ||
      (filterLower === 'issued' && (invStatusStr === '1' || invStatusStr === 'issued' || invStatusStr === 'unpaid')) ||
      (filterLower === 'partiallypaid' && (invStatusStr === '2' || invStatusStr === 'partiallypaid')) ||
      (filterLower === 'paid' && (invStatusStr === '3' || invStatusStr === 'paid')) ||
      (filterLower === 'overdue' && (invStatusStr === '4' || invStatusStr === 'overdue')) ||
      (filterLower === 'cancelled' && (invStatusStr === '5' || invStatusStr === 'cancelled'));

    const isCommercial = inv.invoiceType === 'Commercial' || inv.invoiceType === 3;
    const matchesType =
      typeFilter === 'ALL' ||
      (typeFilter === 'COMMERCIAL' && isCommercial) ||
      (typeFilter === 'SERVICE' && !isCommercial);

    return matchesSearch && matchesStatus && matchesType;
  });


  const handleDownloadPdf = async (inv: InvoiceDto) => {
    try {
      addToast({ type: 'info', title: 'Generating PDF', description: `Preparing QuestPDF invoice ${inv.invoiceNumber}...` });
      const blob = await invoiceService.downloadPdf(inv.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Invoice-${inv.invoiceNumber}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast({ type: 'error', title: 'PDF Error', description: 'Failed to download invoice PDF document.' });
    }
  };

  const handleWhatsApp = async (inv: InvoiceDto) => {
    const phone = inv.customerPhone || (inv as any).phoneSnapshot;
    if (phone !== undefined && (!phone || phone.replace(/[^0-9]/g, '').length < 7)) {
      addToast({ type: 'warning', title: 'Customer Phone Unavailable', description: 'Customer WhatsApp number is not available.' });
      return;
    }
    try {
      const res = await invoiceService.getWhatsAppUrl(inv.id);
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
        addToast({ type: 'error', title: 'WhatsApp Error', description: 'Could not generate WhatsApp share URL.' });
      }
    }
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusTarget) return;
    await updateStatusMutation.mutateAsync({
      id: statusTarget.id,
      data: { status: Number(newStatusValue) },
    });
    setStatusTarget(null);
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

  const handleExportExcel = () => {
    if (!filteredInvoices || filteredInvoices.length === 0) {
      addToast({
        type: 'warning',
        title: 'No Invoices to Export',
        description: 'There are no invoices matching your current search and filters.',
      });
      return;
    }

    try {
      setIsExporting(true);
      const today = new Date().toISOString().slice(0, 10);
      const filename = `magnavolt-invoices-${today}.xlsx`;
      exportInvoicesToExcel(filteredInvoices, filename);
      addToast({
        type: 'success',
        title: 'Excel Export Complete',
        description: `Successfully exported ${filteredInvoices.length} invoice(s) to ${filename}`,
      });
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Export Failed',
        description: error instanceof Error ? error.message : 'An error occurred while generating the Excel spreadsheet.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Billing Invoices Ledger"
        subtitle="100% Immutable Snapshot Financial Invoices & Payment Ledger"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportExcel}
              disabled={isExporting || isLoading || filteredInvoices.length === 0}
              className="border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#E09C47]" />
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                  <span>Download Excel</span>
                </>
              )}
            </Button>
            <Link to="/admin/invoices/new-commercial">
              <Button
                size="sm"
                className="bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>New Commercial Invoice</span>
              </Button>
            </Link>
          </div>
        }
      />

      {/* Filter Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white">
        <CardContent className="p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search invoice #, SR-XXXX, QT-XXXX, customer..."
              className="pl-9 h-10 text-sm w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
            <div className="flex items-center space-x-2 flex-1 sm:flex-initial">
              <Filter className="h-4 w-4 text-slate-400 shrink-0" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 shrink-0">Type:</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 font-semibold focus:ring-2 focus:ring-slate-900 focus:outline-none w-full sm:w-auto"
              >
                <option value="ALL">All Types</option>
                <option value="SERVICE">Service Invoices</option>
                <option value="COMMERCIAL">Commercial Invoices</option>
              </select>
            </div>

            <div className="flex items-center space-x-2 flex-1 sm:flex-initial">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 shrink-0">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 font-semibold focus:ring-2 focus:ring-slate-900 focus:outline-none w-full sm:w-auto"
              >
                <option value="ALL">All Statuses</option>
                <option value="Draft">Draft (Unfinalized)</option>
                <option value="Issued">Issued (Unpaid)</option>
                <option value="PartiallyPaid">Partially Paid</option>
                <option value="Paid">Paid (Settled)</option>
                <option value="Overdue">Overdue</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table & Mobile Invoice Cards */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold text-slate-900">
            Invoices Ledger ({filteredInvoices.length})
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
              <p className="font-bold">Failed to load billing invoices from backend host.</p>
            </div>
          ) : filteredInvoices.length > 0 ? (
            <>
              {/* Desktop Operational Ledger */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Invoice #</th>
                      <th className="py-3 px-3">Source Workflow</th>
                      <th className="py-3 px-4">Customer / Company</th>
                      <th className="py-3 px-4 text-right">Grand Total (AED)</th>
                      <th className="py-3 px-4 text-right">Settlement (Paid / Due)</th>
                      <th className="py-3 px-3 text-center">Status</th>
                      <th className="py-3 px-4">Issued Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-mono font-bold text-slate-900">{inv.invoiceNumber}</div>
                          {inv.serviceRequestId && (
                            <Link
                              to={`/admin/service-requests/${inv.serviceRequestId}`}
                              className="font-mono text-[10px] text-purple-700 hover:text-purple-900 hover:underline font-bold block mt-0.5"
                            >
                              {inv.serviceRequestReference || `SR-${String(inv.serviceRequestId).padStart(4, '0')}`}
                            </Link>
                          )}
                        </td>
                        <td className="py-3 px-3 font-mono whitespace-nowrap">
                          {inv.invoiceType === 'Commercial' || inv.invoiceType === 3 ? (
                            <span className="text-[10px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full inline-block">
                              Commercial
                            </span>
                          ) : inv.quotationNumber ? (
                            <Link
                              to={`/admin/quotations/${inv.quotationId}`}
                              className="text-amber-800 hover:text-amber-900 hover:underline font-bold"
                            >
                              {inv.quotationNumber}
                            </Link>
                          ) : (inv.invoiceType === 'QuickFix' || inv.invoiceType === 2) ? (
                            <QuickFixBadge size="xs" />
                          ) : (
                            <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                              Direct Service
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-900">{inv.customerName}</span>
                            {inv.companyName && (
                              <span className="text-[11px] text-slate-500 flex items-center mt-0.5">
                                <Building className="h-3 w-3 mr-1 text-slate-400" />
                                {inv.companyName}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-black text-slate-900 text-sm font-mono whitespace-nowrap">
                          {inv.totalAmountAed.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs whitespace-nowrap">
                          <div className="flex flex-col items-end">
                            <span className="text-emerald-700 font-bold">
                              Paid: {(inv.amountPaidAed ?? 0).toFixed(2)} AED
                            </span>
                            <span className={(inv.balanceDueAed ?? inv.totalAmountAed) > 0 ? 'text-rose-700 font-bold' : 'text-slate-400'}>
                              Due: {(inv.balanceDueAed ?? inv.totalAmountAed).toFixed(2)} AED
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          {getStatusBadge(inv.status, inv.paymentTerms)}
                        </td>
                        <td className="py-3 px-4 text-slate-600 font-mono whitespace-nowrap">
                          {formatUaeDate(inv.issuedAt)}
                        </td>
                        <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                          <Link to={`/admin/invoices/${inv.id}`}>
                            <Button size="sm" variant="ghost" className="h-8 px-2 text-slate-600 hover:text-slate-900">
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDownloadPdf(inv)}
                            className="h-8 px-2 text-blue-600 hover:bg-blue-50"
                            title="Download QuestPDF Invoice"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEmailTarget(inv)}
                            className="h-8 px-2 text-purple-600 hover:bg-purple-50"
                            title="Email Invoice"
                          >
                            <Mail className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleWhatsApp(inv)}
                            className="h-8 px-2 text-emerald-600 hover:bg-emerald-50"
                            title="Share via WhatsApp"
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setStatusTarget(inv);
                              let currentVal = 1;
                              const st = typeof inv.status === 'string' ? inv.status.toLowerCase() : String(inv.status);
                              if (st === 'draft' || st === '0') currentVal = 0;
                              else if (st === 'issued' || st === 'unpaid' || st === '1') currentVal = 1;
                              else if (st === 'partiallypaid' || st === '2') currentVal = 2;
                              else if (st === 'paid' || st === '3') currentVal = 3;
                              else if (st === 'overdue' || st === '4') currentVal = 4;
                              else if (st === 'cancelled' || st === '5') currentVal = 5;
                              setNewStatusValue(currentVal);
                            }}
                            className="h-8 px-2 text-amber-600 hover:bg-amber-50"
                            title="Update Payment Status"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Purpose-Built Invoice Cards */}
              <div className="block lg:hidden divide-y divide-slate-100">
                {filteredInvoices.map((inv) => (
                  <div key={inv.id} className="p-4 bg-white space-y-3">
                    {/* Top Row: Invoice # & Source Workflow Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-extrabold text-slate-900 text-sm tracking-tight">
                        {inv.invoiceNumber}
                      </span>
                      <div>
                        {inv.invoiceType === 'Commercial' || inv.invoiceType === 3 ? (
                          <span className="text-[10px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full inline-block">
                            Commercial
                          </span>
                        ) : inv.quotationNumber ? (
                          <Link
                            to={`/admin/quotations/${inv.quotationId}`}
                            className="text-amber-800 hover:text-amber-900 hover:underline font-bold text-xs"
                          >
                            {inv.quotationNumber}
                          </Link>
                        ) : (inv.invoiceType === 'QuickFix' || inv.invoiceType === 2) ? (
                          <QuickFixBadge size="xs" />
                        ) : (
                          <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            Direct Service
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Linked SR (if present) */}
                    {inv.serviceRequestId && (
                      <div>
                        <Link
                          to={`/admin/service-requests/${inv.serviceRequestId}`}
                          className="font-mono text-xs text-purple-700 hover:text-purple-900 hover:underline font-bold inline-flex items-center"
                        >
                          <Wrench className="w-3.5 h-3.5 mr-1" />
                          <span>{inv.serviceRequestReference || `SR-${String(inv.serviceRequestId).padStart(4, '0')}`}</span>
                        </Link>
                      </div>
                    )}

                    {/* Customer & Company */}
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{inv.customerName}</div>
                      {inv.companyName && (
                        <div className="text-xs text-slate-500 flex items-center mt-0.5">
                          <Building className="h-3 w-3 mr-1 text-slate-400" />
                          <span>{inv.companyName}</span>
                        </div>
                      )}
                    </div>

                    {/* Financial Breakdown Box (Grand Total + Settlement) */}
                    <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Grand Total</span>
                        <span className="font-mono font-black text-slate-900 text-base">
                          {inv.totalAmountAed.toLocaleString('en-US', { minimumFractionDigits: 2 })} AED
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-mono">
                        <span className="text-emerald-700 font-bold">
                          Paid: {(inv.amountPaidAed ?? 0).toFixed(2)} AED
                        </span>
                        <span className={(inv.balanceDueAed ?? inv.totalAmountAed) > 0 ? 'text-rose-700 font-extrabold' : 'text-slate-400'}>
                          Due: {(inv.balanceDueAed ?? inv.totalAmountAed).toFixed(2)} AED
                        </span>
                      </div>
                    </div>

                    {/* Status & Issued Date */}
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div>{getStatusBadge(inv.status, inv.paymentTerms)}</div>
                      <span className="text-slate-500 font-mono text-xs">
                        {formatUaeDate(inv.issuedAt)}
                      </span>
                    </div>

                    {/* Actions Grid: Touch-Friendly 2-Column Responsive Layout */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
                      <Link to={`/admin/invoices/${inv.id}`} className="w-full">
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full h-9 px-2 text-slate-700 bg-slate-50 hover:bg-slate-100 border-slate-200 text-xs font-semibold flex items-center justify-center space-x-1.5"
                          title="View Invoice"
                        >
                          <Eye className="h-3.5 w-3.5 text-slate-500" />
                          <span>View Invoice</span>
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownloadPdf(inv)}
                        className="h-9 px-2 text-blue-700 bg-blue-50/50 hover:bg-blue-100 border-blue-200 text-xs font-semibold flex items-center justify-center space-x-1.5"
                        title="Download PDF"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>PDF</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEmailTarget(inv)}
                        className="h-9 px-2 text-purple-700 bg-purple-50/50 hover:bg-purple-100 border-purple-200 text-xs font-semibold flex items-center justify-center space-x-1.5"
                        title="Email Invoice"
                      >
                        <Mail className="h-3.5 w-3.5 text-purple-500" />
                        <span>Email</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleWhatsApp(inv)}
                        className="h-9 px-2 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-100 border-emerald-200 text-xs font-semibold flex items-center justify-center space-x-1.5"
                        title="WhatsApp"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setStatusTarget(inv);
                          let currentVal = 1;
                          const st = typeof inv.status === 'string' ? inv.status.toLowerCase() : String(inv.status);
                          if (st === 'draft' || st === '0') currentVal = 0;
                          else if (st === 'issued' || st === 'unpaid' || st === '1') currentVal = 1;
                          else if (st === 'partiallypaid' || st === '2') currentVal = 2;
                          else if (st === 'paid' || st === '3') currentVal = 3;
                          else if (st === 'overdue' || st === '4') currentVal = 4;
                          else if (st === 'cancelled' || st === '5') currentVal = 5;
                          setNewStatusValue(currentVal);
                        }}
                        className="col-span-2 sm:col-span-4 h-9 px-2 text-amber-700 bg-amber-50/50 hover:bg-amber-100 border-amber-200 text-xs font-bold flex items-center justify-center space-x-1.5"
                        title="Update Payment Status"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Update Payment Status</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <Receipt className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700">No Billing Invoices Issued</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal 1: Update Payment Status */}
      <Dialog isOpen={!!statusTarget} onClose={() => setStatusTarget(null)} title={`Update Payment Status — ${statusTarget?.invoiceNumber || ''}`}>
        <form onSubmit={handleStatusSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Payment Status</label>
            <select
              value={newStatusValue}
              onChange={(e) => setNewStatusValue(Number(e.target.value))}
              className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            >
              <option value={1}>Issued (Unpaid)</option>
              <option value={2}>Partially Paid</option>
              <option value={3}>Paid (Settled)</option>
              <option value={4}>Overdue</option>
              <option value={5}>Cancelled</option>
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setStatusTarget(null)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={updateStatusMutation.isPending}>
              Update Payment Status
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Send Email */}
      <Dialog isOpen={!!emailTarget} onClose={() => setEmailTarget(null)} title={`Send Email — ${emailTarget?.invoiceNumber || ''}`}>
        <form onSubmit={handleSendEmailSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Override Recipient Email (Optional)</label>
            <Input
              type="email"
              placeholder="e.g. finance@customer.ae"
              value={overrideEmail}
              onChange={(e) => setOverrideEmail(e.target.value)}
              className="h-9 text-xs"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEmailTarget(null)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={sendEmailMutation.isPending}>
              Dispatch Invoice Email
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
