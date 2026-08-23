import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { formatUaeDate } from '../../utils/dateUtils';

export interface SettlementReceiptProps {
  amountPaid?: number | null;
  paymentMethod?: string | null;
  paymentReference?: string | null;
  settlementDate?: string | Date | null;
  isFullyPaid?: boolean;
}

export const SettlementReceipt: React.FC<SettlementReceiptProps> = ({
  amountPaid = 0,
  paymentMethod = 'Cash / Bank Settlement',
  paymentReference,
  settlementDate,
  isFullyPaid = true,
}) => {
  if (!amountPaid || amountPaid <= 0) return null;

  return (
    <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4 flex flex-row justify-between items-center gap-2 text-xs print:bg-emerald-50 print:border-emerald-300">
      <div className="flex items-center space-x-2.5">
        <div className="w-7 h-7 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700 shrink-0">
          <CheckCircle2 className="w-4 h-4" />
        </div>
        <div>
          <div className="text-emerald-900 font-extrabold uppercase tracking-wider text-[11px] flex items-center space-x-1.5">
            <span>OFFICIAL PAYMENT SETTLEMENT RECEIPT</span>
            <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-200 text-emerald-800 font-black">
              {isFullyPaid ? 'PAID' : 'PARTIAL'}
            </span>
          </div>
          <div className="text-emerald-800 font-medium mt-0.5">
            Settled Amount: <strong className="font-mono text-emerald-950">{amountPaid.toFixed(2)} AED</strong>
            {paymentMethod && ` via ${paymentMethod}`}
            {paymentReference && ` (Ref: ${paymentReference})`}
          </div>
        </div>
      </div>

      {settlementDate && (
        <div className="text-emerald-800 font-medium text-right font-sans">
          Settlement Date: <strong className="font-mono text-emerald-950">{formatUaeDate(settlementDate)}</strong>
        </div>
      )}
    </div>
  );
};

export default SettlementReceipt;
