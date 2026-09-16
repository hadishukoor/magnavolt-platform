import React from 'react';

export interface PaymentRemittanceProps {
  bankName?: string | null;
  accountName?: string | null;
  accountNumber?: string | null;
  iban?: string | null;
  currency?: string | null;
  branch?: string | null;
  swiftCode?: string | null;
  className?: string;
}

export const PaymentRemittance: React.FC<PaymentRemittanceProps> = ({
  bankName = 'RAK Bank',
  accountName = 'Magnavolt Technical Services LLC - S.P.C',
  accountNumber = '0393735724001',
  iban = 'AE100400000039375724001',
  currency = 'AED',
  branch = 'Mussaffah, Abu Dhabi',
  swiftCode = '',
  className = '',
}) => {
  if (!iban) return null;

  return (
    <div
      className={`rounded-xl bg-slate-900 text-white p-4 border border-slate-800 shadow-xs print:bg-slate-900 print:text-white ${className}`}
    >
      <div className="flex justify-between items-center pb-2 mb-2.5 border-b border-slate-800">
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#E09C47]">
          BANK PAYMENT REMITTANCE DETAILS (UAE)
        </span>
        <span className="text-[10px] text-slate-400 font-medium">
          Official Corporate Settlement Account
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 text-xs">
        <div>
          {accountName && (
            <div>
              <span className="text-[10px] text-slate-400 block font-medium">Beneficiary Name:</span>
              <span className="font-bold text-white text-xs">{accountName}</span>
            </div>
          )}
          {bankName && (
            <div className="mt-2">
              <span className="text-[10px] text-slate-400 block font-medium">Bank Name:</span>
              <span className="text-slate-200 text-xs font-medium">{bankName}</span>
            </div>
          )}
          {branch && (
            <div className="mt-2">
              <span className="text-[10px] text-slate-400 block font-medium">Branch:</span>
              <span className="text-slate-200 text-xs font-medium">{branch}</span>
            </div>
          )}
        </div>

        <div>
          {accountNumber && (
            <div>
              <span className="text-[10px] text-slate-400 block font-medium">Account Number:</span>
              <span className="font-mono font-semibold text-slate-200 text-xs">{accountNumber}</span>
            </div>
          )}
          <div className={accountNumber ? 'mt-2' : ''}>
            <span className="text-[10px] text-slate-400 block font-medium">IBAN ({currency || 'AED'}):</span>
            <span className="font-mono font-bold text-[#E09C47] text-xs tracking-wider">{iban}</span>
          </div>
          {currency && (
            <div className="mt-2">
              <span className="text-[10px] text-slate-400 block font-medium">Currency:</span>
              <span className="text-slate-200 text-xs font-medium">{currency}</span>
            </div>
          )}
          {swiftCode && (
            <div className="mt-2">
              <span className="text-[10px] text-slate-400 block font-medium">SWIFT / BIC:</span>
              <span className="font-mono text-slate-200 text-xs">{swiftCode}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentRemittance;
