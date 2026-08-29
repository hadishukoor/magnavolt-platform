import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Receipt, Download } from 'lucide-react';

export interface FinalizedSummaryInvoice {
  id: number;
  invoiceNumber: string;
  totalAmountAed?: number;
  amountPaidAed?: number;
  balanceDueAed?: number;
}

export interface FinalizedSummaryCardProps {
  invoice: FinalizedSummaryInvoice;
  onDownloadPdf?: (invoiceId: number, invoiceNumber: string) => void;
  className?: string;
}

export const FinalizedSummaryCard: React.FC<FinalizedSummaryCardProps> = ({
  invoice,
  onDownloadPdf,
  className = '',
}) => {
  const totalAmount = invoice.totalAmountAed ?? 0;
  const amountPaid = invoice.amountPaidAed ?? 0;
  const balanceDue = invoice.balanceDueAed ?? 0;

  return (
    <div className={`bg-green-50 border border-green-200 rounded-xl p-5 shadow-sm space-y-4 ${className}`}>
      {/* Header */}
      <div>
        <div className="text-green-800 font-bold flex items-center tracking-wide text-sm">
          <CheckCircle2 className="w-5 h-5 text-green-600 mr-2 shrink-0" />
          <span>WORK ORDER FINALIZED</span>
        </div>
        <div className="text-xs font-mono font-semibold text-green-900 ml-7 mt-0.5">
          {invoice.invoiceNumber}
        </div>
      </div>

      {/* Financial Rows */}
      <div className="bg-white/80 border border-green-100 rounded-lg p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-slate-500 text-sm">Grand Total:</span>
          <span className="text-slate-900 font-semibold text-sm font-mono">
            {totalAmount.toFixed(2)} AED
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-500 text-sm">Amount Settled:</span>
          <span className="text-slate-900 font-semibold text-sm font-mono">
            {amountPaid.toFixed(2)} AED
          </span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-green-100/70">
          <span className="text-slate-500 text-sm">Balance Due:</span>
          <span className="text-slate-900 font-semibold text-sm font-mono">
            {balanceDue.toFixed(2)} AED
          </span>
        </div>
      </div>

      {/* Standardized Secondary Action Buttons */}
      <div className="space-y-2.5 pt-1">
        <Link
          to={`/tech/invoices/${invoice.id}`}
          className="w-full bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium py-2 px-4 rounded-md transition-colors flex items-center justify-center space-x-2 text-sm shadow-2xs"
        >
          <Receipt className="h-4 w-4 text-slate-500 shrink-0" />
          <span>Open Invoice Workspace</span>
        </Link>

        {onDownloadPdf && (
          <button
            type="button"
            onClick={() => onDownloadPdf(invoice.id, invoice.invoiceNumber)}
            className="w-full bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium py-2 px-4 rounded-md transition-colors flex items-center justify-center space-x-2 text-sm shadow-2xs cursor-pointer"
          >
            <Download className="h-4 w-4 text-slate-500 shrink-0" />
            <span>Download Invoice PDF</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default FinalizedSummaryCard;
