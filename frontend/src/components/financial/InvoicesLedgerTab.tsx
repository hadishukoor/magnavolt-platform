import { OutstandingInvoiceReportItem } from '../../types/financial.types';
import { Link } from 'react-router-dom';
import { Download, AlertTriangle, ShieldCheck, ExternalLink, Calendar, FileText } from 'lucide-react';

export function InvoicesLedgerTab({ invoices, onDownloadReport }: {
  invoices: OutstandingInvoiceReportItem[];
  onDownloadReport: () => void;
}) {
  const totalOutstanding = invoices.reduce((s, i) => s + i.balanceDueAed, 0);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h4 className="text-sm font-bold text-slate-900">Active Invoices & Accounts Receivable</h4>
          <p className="text-xs text-slate-500">
            Total Outstanding Balance: <span className="font-bold font-mono text-slate-900">AED {totalOutstanding.toFixed(2)}</span> across {invoices.length} open invoices
          </p>
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <button
            onClick={onDownloadReport}
            className="w-full sm:w-auto justify-center px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex items-center space-x-1.5 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Download Invoices Report (PDF)</span>
          </button>
        </div>
      </div>

      {/* Invoices Mobile Cards View (md:hidden) */}
      <div className="md:hidden space-y-3">
        {invoices.length === 0 ? (
          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm text-center">
            <div className="flex flex-col items-center justify-center space-y-2">
              <ShieldCheck className="w-10 h-10 text-emerald-500" />
              <span className="font-bold text-slate-800 text-sm">All invoices are settled!</span>
              <span className="text-slate-500 text-xs">No outstanding receivables for this account.</span>
            </div>
          </div>
        ) : (
          invoices.map((inv) => (
            <div key={inv.invoiceId} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-2.5">
              {/* Card Header: Invoice # & Aging Badge */}
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={`/admin/invoices/${inv.invoiceId}`}
                  className="font-mono font-black text-sm text-slate-900 hover:text-brand-orange hover:underline flex items-center space-x-1"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{inv.invoiceNumber}</span>
                </Link>

                {inv.daysOverdue > 0 ? (
                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                    <AlertTriangle className="w-3 h-3 text-rose-600" />
                    <span>{inv.daysOverdue}d Overdue</span>
                  </span>
                ) : (
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    Current
                  </span>
                )}
              </div>

              {/* Dates & Scope */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  <span>Issued: <strong className="text-slate-700 font-semibold">{inv.issuedAt ? inv.issuedAt.slice(0, 10) : '-'}</strong></span>
                </span>
                <span>•</span>
                <span>Due: <strong className="text-slate-700 font-semibold">{inv.dueDate ? inv.dueDate.slice(0, 10) : '-'}</strong></span>
              </div>

              {/* Scope & Job Ref */}
              <div className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-150">
                {inv.jobReference && (
                  <span className="mr-1.5 font-mono text-[10px] font-bold bg-white text-slate-800 px-1.5 py-0.5 rounded border border-slate-200">
                    {inv.jobReference}
                  </span>
                )}
                <span>{inv.scopeSummary || 'General Technical Service'}</span>
              </div>

              {/* 3-Column Financial Breakdown */}
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-150 text-center">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Total</div>
                  <div className="text-xs font-mono font-bold text-slate-800 mt-0.5">AED {inv.grandTotalAed.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Paid</div>
                  <div className="text-xs font-mono font-bold text-emerald-600 mt-0.5">AED {inv.amountPaidAed.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Balance Due</div>
                  <div className={`text-xs font-mono font-black mt-0.5 ${inv.balanceDueAed > 0 ? 'text-rose-600' : 'text-slate-800'}`}>
                    AED {inv.balanceDueAed.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Card Action Link */}
              <Link
                to={`/admin/invoices/${inv.invoiceId}`}
                className="w-full py-2 px-3 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center space-x-1.5 shadow-sm"
              >
                <span>View / Record Payment</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            </div>
          ))
        )}
      </div>

      {/* Invoices Desktop Table (hidden md:block) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-3">Invoice #</th>
                <th className="py-3 px-3">Issue Date</th>
                <th className="py-3 px-3">Due Date</th>
                <th className="py-3 px-3">Aging Status</th>
                <th className="py-3 px-4">Job / Scope</th>
                <th className="py-3 px-3 text-right">Grand Total (AED)</th>
                <th className="py-3 px-3 text-right">Amount Paid (AED)</th>
                <th className="py-3 px-3 text-right">Balance Due (AED)</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-1">
                      <ShieldCheck className="w-8 h-8 text-slate-400" />
                      <span className="font-semibold text-slate-700">All invoices are settled!</span>
                      <span className="text-slate-400 text-[11px]">No outstanding receivables for this account.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.invoiceId} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      <Link to={`/admin/invoices/${inv.invoiceId}`} className="hover:text-brand-orange hover:underline">
                        {inv.invoiceNumber}
                      </Link>
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {inv.issuedAt ? inv.issuedAt.slice(0, 10) : '-'}
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {inv.dueDate ? inv.dueDate.slice(0, 10) : '-'}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {inv.daysOverdue > 0 ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                          <AlertTriangle className="w-3 h-3 text-red-600" />
                          <span>{inv.daysOverdue}d Overdue</span>
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          Current
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-700 max-w-xs truncate">
                      {inv.jobReference && (
                        <span className="mr-1.5 font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                          {inv.jobReference}
                        </span>
                      )}
                      {inv.scopeSummary || 'General Technical Service'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                      AED {inv.grandTotalAed.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                      AED {inv.amountPaidAed.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      AED {inv.balanceDueAed.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <Link
                        to={`/admin/invoices/${inv.invoiceId}`}
                        className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded transition-colors shadow-sm inline-flex items-center space-x-1"
                        title="Open authoritative invoice page to record payment or view breakdown"
                      >
                        <span>View / Record Payment</span>
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
