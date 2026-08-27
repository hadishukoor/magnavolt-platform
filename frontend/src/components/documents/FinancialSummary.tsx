import React from 'react';

export interface FinancialSummaryProps {
  isInvoice?: boolean;
  hideVat?: boolean;
  partsSubtotal?: number | null;
  laborSubtotal?: number | null;
  grossSubtotal?: number | null;
  discountAmount?: number | null;
  taxableSubtotal?: number | null;
  isVatApplied?: boolean | null;
  vatRate?: number | null;
  vatAmount?: number | null;
  grandTotal?: number | null;
  amountPaid?: number | null;
  balanceDue?: number | null;
}

export const FinancialSummary: React.FC<FinancialSummaryProps> = ({
  isInvoice = false,
  hideVat = false,
  partsSubtotal,
  laborSubtotal,
  grossSubtotal = 0,
  discountAmount = 0,
  taxableSubtotal,
  isVatApplied = false,
  vatRate = 5,
  vatAmount = 0,
  grandTotal = 0,
  amountPaid = 0,
  balanceDue = 0,
}) => {
  const safeParts = partsSubtotal ?? 0;
  const safeLabor = laborSubtotal ?? 0;
  const safeGross = grossSubtotal ?? 0;
  const safeDiscount = discountAmount ?? 0;
  const safeVatRate = vatRate ?? 5;
  const safeVatAmount = vatAmount ?? 0;
  const safeGrandTotal = grandTotal ?? 0;
  const safePaid = amountPaid ?? 0;
  const safeBalance = balanceDue ?? (safeGrandTotal - safePaid);
  const effectiveTaxable = taxableSubtotal ?? (safeGross - safeDiscount);

  return (
    <div className="w-full max-w-sm ml-auto space-y-2 font-mono text-xs">
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4 space-y-2 print:bg-slate-50 print:border-slate-300">
        {!hideVat && safeParts > 0 && (
          <div className="flex justify-between text-slate-600 font-sans">
            <span>Spare Parts Subtotal:</span>
            <span className="font-bold text-slate-900 font-mono">{safeParts.toFixed(2)} AED</span>
          </div>
        )}

        {!hideVat && safeLabor > 0 && (
          <div className="flex justify-between text-slate-600 font-sans">
            <span>{isInvoice ? 'Services Subtotal:' : 'Labor / Service Charges:'}</span>
            <span className="font-bold text-slate-900 font-mono">{safeLabor.toFixed(2)} AED</span>
          </div>
        )}

        <div className={`flex justify-between text-slate-700 font-sans ${!hideVat && (safeParts > 0 || safeLabor > 0) ? 'pt-1 border-t border-slate-200/60' : ''}`}>
          <span>{!hideVat && (safeParts > 0 || safeLabor > 0) ? 'Gross Subtotal:' : 'Subtotal:'}</span>
          <span className="font-bold text-slate-900 font-mono">{safeGross.toFixed(2)} AED</span>
        </div>

        {safeDiscount > 0 && (
          <>
            <div className="flex justify-between text-rose-600 font-sans">
              <span>Discount:</span>
              <span className="font-bold font-mono">-{safeDiscount.toFixed(2)} AED</span>
            </div>
            {!hideVat && (
              <div className="flex justify-between text-slate-700 font-sans">
                <span>Taxable Subtotal:</span>
                <span className="font-bold text-slate-900 font-mono">{effectiveTaxable.toFixed(2)} AED</span>
              </div>
            )}
          </>
        )}

        {!hideVat && (
          <div className="flex justify-between text-slate-700 font-sans items-center">
            <div className="flex items-center space-x-1.5">
              <span>UAE VAT ({isVatApplied && safeVatRate > 0 ? `${safeVatRate}%` : '5%'}):</span>
              {isVatApplied && safeVatAmount > 0 ? (
                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                  5% APPLIED
                </span>
              ) : (
                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-slate-200 text-slate-700">
                  EXEMPT
                </span>
              )}
            </div>
            <span className="font-bold text-slate-900 font-mono">
              {isVatApplied && safeVatAmount > 0 ? `+${safeVatAmount.toFixed(2)}` : '0.00'} AED
            </span>
          </div>
        )}

        {/* Highlighted Total Banner */}
        <div className="bg-slate-900 text-white rounded-lg p-3.5 flex justify-between items-center shadow-inner mt-2 print:bg-slate-900 print:text-white">
          <span className="text-xs font-bold uppercase tracking-wider font-sans">
            {isInvoice ? 'TOTAL AMOUNT PAYABLE:' : 'GRAND TOTAL:'}
          </span>
          <span className="text-base font-black text-brand-orange font-mono">
            {safeGrandTotal.toFixed(2)} AED
          </span>
        </div>

        {/* Invoice Payment & Outstanding Balance Breakdown */}
        {isInvoice && (
          <div className="pt-2 space-y-1.5 border-t border-slate-200/80 font-sans text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-600 font-medium">Amount Settled / Paid:</span>
              <span className="font-bold text-emerald-700 font-mono">{safePaid.toFixed(2)} AED</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-700 font-bold">Outstanding Balance:</span>
              <span
                className={`font-black font-mono ${
                  safeBalance > 0 ? 'text-rose-600' : 'text-slate-900'
                }`}
              >
                {safeBalance.toFixed(2)} AED
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinancialSummary;
