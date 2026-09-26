import { PaymentHistoryReportItem } from '../../types/financial.types';
import { Download, CheckCircle2, Calendar, CreditCard, FileText } from 'lucide-react';

interface PaymentsTabProps {
  payments: PaymentHistoryReportItem[];
  onDownloadReport: () => void;
}

export function PaymentsTab({ payments, onDownloadReport }: PaymentsTabProps) {
  const totalPaid = payments.reduce((s, p) => s + p.amountAed, 0);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h4 className="text-sm font-bold text-slate-900">Cleared Payments & Remittance History</h4>
          <p className="text-xs text-slate-500">
            Total Cleared Receipts: <span className="font-bold font-mono text-slate-900">AED {totalPaid.toFixed(2)}</span> across {payments.length} transactions
          </p>
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <button
            onClick={onDownloadReport}
            className="w-full sm:w-auto justify-center px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex items-center space-x-1.5 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Download Payment History (PDF)</span>
          </button>
        </div>
      </div>

      {/* Mobile Payments Cards View (md:hidden) */}
      <div className="md:hidden space-y-3">
        {payments.length === 0 ? (
          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm text-center text-slate-400 text-xs">
            No payment receipts recorded for this account yet.
          </div>
        ) : (
          payments.map((pmt) => (
            <div key={pmt.paymentId} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-2.5">
              {/* Header: Receipt # and Status */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-xs text-slate-900 flex items-center space-x-1">
                  <CreditCard className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                  <span>{pmt.receiptOrReference}</span>
                </span>
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Cleared</span>
                </span>
              </div>

              {/* Date & Payment Method */}
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  <span>{pmt.paymentDate ? pmt.paymentDate.slice(0, 10) : '-'}</span>
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                  {pmt.paymentMethod}
                </span>
              </div>

              {/* Linked Invoices & Reference details */}
              {(pmt.invoiceNumber || pmt.jobReference) && (
                <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50 p-2 rounded-lg border border-slate-150">
                  {pmt.invoiceNumber && (
                    <span className="flex items-center space-x-1 text-slate-700">
                      <FileText className="w-3 h-3 text-slate-400" />
                      <span>Invoice: <strong className="font-mono">{pmt.invoiceNumber}</strong></span>
                    </span>
                  )}
                  {pmt.jobReference && (
                    <span className="text-slate-500">
                      • Job: <strong className="font-mono text-slate-700">{pmt.jobReference}</strong>
                    </span>
                  )}
                </div>
              )}

              {/* Bank Ref / Notes if present */}
              {(pmt.paymentReference || pmt.notes) && (
                <div className="text-[11px] text-slate-600 bg-slate-50/70 px-2 py-1 rounded border border-slate-150 break-words">
                  <span className="text-slate-400 font-medium">Notes/Ref: </span>
                  {pmt.paymentReference || pmt.notes}
                </div>
              )}

              {/* Amount Settled */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Amount Remitted</span>
                <span className="text-sm font-mono font-black text-emerald-600">
                  AED {pmt.amountAed.toFixed(2)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table (hidden md:block) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Receipt / Ref #</th>
                <th className="py-3 px-3">Method</th>
                <th className="py-3 px-3">Linked Invoice</th>
                <th className="py-3 px-3">Job Reference</th>
                <th className="py-3 px-4">Bank Ref / Notes</th>
                <th className="py-3 px-3 text-right">Amount (AED)</th>
                <th className="py-3 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No payment receipts recorded for this account yet.
                  </td>
                </tr>
              ) : (
                payments.map((pmt) => (
                  <tr key={pmt.paymentId} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {pmt.paymentDate ? pmt.paymentDate.slice(0, 10) : '-'}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {pmt.receiptOrReference}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {pmt.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {pmt.invoiceNumber || '-'}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600 whitespace-nowrap">
                      {pmt.jobReference || '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                      {pmt.paymentReference || pmt.notes || '-'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      AED {pmt.amountAed.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Cleared</span>
                      </span>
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
