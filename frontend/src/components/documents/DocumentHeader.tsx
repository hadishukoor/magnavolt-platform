import React from 'react';
import { MagnavoltLogo } from '../common/MagnavoltLogo';
import { formatUaeDate } from '../../utils/dateUtils';

export interface DocumentHeaderProps {
  documentType: 'Quotation' | 'Invoice';
  documentNumber: string;
  issueDate?: string | Date | null;
  dateOfSupply?: string | Date | null;
  revisionNumber?: number | null;
  companyName?: string | null;
  companyAddress?: string | null;
  companyTrn?: string | null;
  tradeLicenseNumber?: string | null;
}

export const DocumentHeader: React.FC<DocumentHeaderProps> = ({
  documentType,
  documentNumber,
  issueDate,
  dateOfSupply,
  revisionNumber,
  companyName = 'MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C',
  companyAddress = 'P.O. Box 94821, Dubai & Abu Dhabi, United Arab Emirates',
  companyTrn = '100492817200003',
  tradeLicenseNumber = 'CN-1092834',
}) => {
  const isInvoice = documentType === 'Invoice';

  return (
    <div className="bg-slate-900 text-white p-6 border-b-2 border-amber-500 print:bg-slate-900 print:text-white">
      <div className="flex flex-row justify-between items-start gap-4">
        {/* Left: Brand Identity & Legal Registration */}
        <div className="flex flex-row items-start gap-3.5 max-w-[65%]">
          <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-800 shadow-inner flex items-center justify-center shrink-0">
            <MagnavoltLogo variant="reverse" height={36} />
          </div>
          <div className="space-y-0.5 min-w-0">
            <h1 className="text-base font-black tracking-tight text-white uppercase leading-tight">
              {companyName}
            </h1>
            <p className="text-xs font-semibold text-amber-400 tracking-wide">
              Commercial & Industrial Machinery Engineering Services
            </p>
            <p className="text-[11px] text-slate-400">
              {companyAddress}
            </p>
            <p className="text-[11px] text-slate-300 font-mono font-medium">
              TRN: {companyTrn} &nbsp;|&nbsp; Trade License: {tradeLicenseNumber}
            </p>
          </div>
        </div>

        {/* Right: Document Type Badge & Identification Number */}
        <div className="text-right space-y-1.5 shrink-0">
          <div
            className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${
              isInvoice
                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                : 'bg-amber-500/15 border border-amber-500/30 text-amber-300'
            }`}
          >
            {isInvoice ? 'TAX INVOICE' : 'COMMERCIAL QUOTATION'}
          </div>
          <p className="text-xl font-black text-white font-mono tracking-tight">
            {documentNumber}
          </p>
          <div className="flex flex-row justify-end items-center gap-x-2 text-xs text-slate-300">
            {revisionNumber !== undefined && (
              <>
                <span>
                  Revision: <strong className="text-amber-400 font-mono">v{revisionNumber}</strong>
                </span>
                <span>•</span>
              </>
            )}
            <span>
              Issue Date: <strong className="text-slate-200">{formatUaeDate(issueDate)}</strong>
            </span>
            {isInvoice && dateOfSupply && (
              <>
                <span>•</span>
                <span>
                  Date of Supply: <strong className="text-amber-400">{formatUaeDate(dateOfSupply)}</strong>
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentHeader;
