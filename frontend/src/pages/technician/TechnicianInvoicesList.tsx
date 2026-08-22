import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useInvoices } from '../../features/invoices/hooks/useInvoices';
import { invoiceService } from '../../services/invoiceService';
import { useToastStore } from '../../store/useToastStore';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import {
  Receipt,
  Search,
  Download,
  ChevronRight,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { formatPersistedTimestamp } from '../../utils/dateUtils';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';

export function TechnicianInvoicesList() {
  const { data: invoices, isLoading, isError, refetch } = useInvoices();
  const { addToast } = useToastStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredInvoices = useMemo(() => {
    if (!invoices) return [];
    return invoices.filter((inv) => {
      // Filter by status
      if (statusFilter !== 'ALL') {
        const s = String(inv.status).toLowerCase();
        if (statusFilter === 'Draft' && s !== 'draft' && s !== '0') return false;
        if (statusFilter === 'Issued' && s !== 'issued' && s !== '1') return false;
        if (statusFilter === 'PartiallyPaid' && s !== 'partiallypaid' && s !== 'partially paid' && s !== '2') return false;
        if (statusFilter === 'Paid' && s !== 'paid' && s !== '3') return false;
      }

      // Filter by search
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      const num = (inv.invoiceNumber || '').toLowerCase();
      const srRef = (inv.serviceRequestReference || (inv.serviceRequestId ? `sr-${inv.serviceRequestId}` : '')).toLowerCase();
      const quoteNum = (inv.quotationNumber || (inv.quotationId ? `qt-${inv.quotationId}` : '')).toLowerCase();
      const cust = (inv.customerName || '').toLowerCase();
      const comp = (inv.companyName || '').toLowerCase();

      return num.includes(term) || srRef.includes(term) || quoteNum.includes(term) || cust.includes(term) || comp.includes(term);
    });
  }, [invoices, statusFilter, searchTerm]);

  const handleDownloadPdf = async (e: React.MouseEvent, id: number, num: string) => {
    e.stopPropagation();
    try {
      const blob = await invoiceService.downloadPdf(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice-${num}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      addToast({
        type: 'error',
        title: 'Download Failed',
        description: 'Could not generate invoice PDF.',
      });
    }
  };

  const getStatusBadge = (status: any) => {
    switch (String(status).toLowerCase()) {
      case 'paid':
      case '3':
        return <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">PAID</span>;
      case 'partiallypaid':
      case 'partially paid':
      case '2':
        return <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-sky-50 text-sky-700 border border-sky-200">PARTIALLY PAID</span>;
      case 'issued':
      case '1':
        return <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200">ISSUED (DUE)</span>;
      case 'draft':
      case '0':
        return <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-100 text-slate-700 border border-slate-200">DRAFT</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-100 text-slate-600">{String(status)}</span>;
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs items={[{ label: 'Field Operations', path: '/tech/jobs' }, { label: 'Invoices & Payments' }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2.5 mb-1">
            <Receipt className="h-6 w-6 text-emerald-600 flex-shrink-0" />
            <span>Field Invoices & Settlements</span>
          </h1>
          <p className="text-xs text-slate-500">
            Authoritative commercial tax invoices, immediate field payments, and accounts receivable settlements.
          </p>
        </div>
      </div>

      {/* Search Bar & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search invoice #, SR-XXXX, QT-XXXX, customer..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 shadow-2xs font-medium"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { label: 'All Invoices', value: 'ALL' },
            { label: 'Draft', value: 'Draft' },
            { label: 'Issued', value: 'Issued' },
            { label: 'Partially Paid', value: 'PartiallyPaid' },
            { label: 'Paid', value: 'Paid' },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                statusFilter === f.value
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Invoices Feed */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center text-slate-500 text-sm font-medium">
          Loading field invoices...
        </div>
      ) : isError ? (
        <div className="bg-white rounded-xl border border-rose-200 shadow-sm p-8 text-center bg-rose-50/50">
          <p className="text-sm text-rose-700 font-bold">Failed to fetch invoices.</p>
          <button
            onClick={() => refetch()}
            className="mt-3 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs text-white font-bold"
          >
            Retry Connection
          </button>
        </div>
      ) : filteredInvoices.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <CheckCircle2 className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Invoices Found</h3>
          <p className="text-sm text-slate-500 mt-1">
            {searchTerm ? 'No invoices match your search.' : 'You have no assigned invoices logged yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredInvoices.map((inv) => (
            <div
              key={inv.id}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 flex flex-col justify-between transition-all shadow-sm hover:shadow-md group"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono font-black text-sm text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {inv.invoiceNumber}
                    </span>
                    {inv.serviceRequestId && (
                      <Link
                        to={`/tech/jobs/${inv.serviceRequestId}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-mono font-bold text-[10px] text-purple-900 bg-purple-50 hover:bg-purple-100 px-2 py-0.5 rounded border border-purple-200 transition-colors"
                        title="View linked service job"
                      >
                        {inv.serviceRequestReference || `SR-${String(inv.serviceRequestId).padStart(4, '0')}`}
                      </Link>
                    )}
                    {inv.quotationId ? (
                      <Link
                        to={`/tech/quotations/${inv.quotationId}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-mono font-bold text-[10px] text-amber-900 bg-amber-50 hover:bg-amber-100 px-2 py-0.5 rounded border border-amber-200 transition-colors"
                        title="View source commercial quotation"
                      >
                        {inv.quotationNumber || `QT-${inv.quotationId}`}
                      </Link>
                    ) : (inv.invoiceType === 'QuickFix' || inv.invoiceType === 2 || inv.invoiceType === 1) ? (
                      <QuickFixBadge size="xs" />
                    ) : (
                      <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                        Direct Completion
                      </span>
                    )}
                  </div>
                  <div>{getStatusBadge(inv.status)}</div>
                </div>

                <div className="space-y-0.5 mb-3">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">
                    {inv.companyName || inv.customerName}
                  </h3>
                  {inv.companyName && (
                    <p className="text-xs text-slate-500 font-medium">Contact: {inv.customerName}</p>
                  )}
                </div>

                {/* Financial Totals */}
                <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 mb-3 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Grand Total:</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {inv.totalAmountAed?.toFixed(2)} AED
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Amount Settled:</span>
                    <span className="font-bold text-emerald-700 font-mono">
                      {inv.amountPaidAed?.toFixed(2) || '0.00'} AED
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200">
                    <span className="font-bold text-slate-700">Balance Due:</span>
                    <span className="font-black text-[#E09C47] font-mono">
                      {inv.balanceDueAed?.toFixed(2)} AED
                    </span>
                  </div>
                </div>

                <div className="flex items-center text-[11px] text-slate-500 space-x-2 mb-3 font-medium">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>Issued: {formatPersistedTimestamp(inv.issuedAt || inv.createdAt, false)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={(e) => handleDownloadPdf(e, inv.id, inv.invoiceNumber)}
                  className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
                  title="Download Invoice PDF"
                >
                  <Download className="h-4 w-4" />
                </button>

                <Link
                  to={`/tech/invoices/${inv.id}`}
                  className="flex-1 py-2.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-xs"
                >
                  <span>Open Invoice Workspace</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

