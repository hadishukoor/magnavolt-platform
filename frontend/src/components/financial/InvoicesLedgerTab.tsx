import { OutstandingInvoiceReportItem } from '../../types/financial.types';
import { Link } from 'react-router-dom';
import { Download, AlertTriangle, ShieldCheck, ExternalLink } from 'lucide-react';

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
        <div className="flex items-center space-x-2">
          <button
            onClick={onDownloadReport}
            className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex items-center space-x-1.5 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Download Invoices Report (PDF)</span>
          </button>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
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
