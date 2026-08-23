import React from 'react';

export interface DocumentSignaturesProps {
  preparedByName?: string | null;
  preparedByRole?: string | null;
  reviewedByName?: string | null;
  reviewedByRole?: string | null;
  approvedByName?: string | null;
  approvedByRole?: string | null;
  isInvoice?: boolean;
}

export const DocumentSignatures: React.FC<DocumentSignaturesProps> = ({
  preparedByName,
  preparedByRole,
  reviewedByName,
  reviewedByRole,
  approvedByName,
  approvedByRole,
  isInvoice = false,
}) => {
  return (
    <div className="grid grid-cols-4 gap-3 text-center pt-4 border-t border-slate-200/80">
      {/* Prepared By */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 flex flex-col justify-between print:bg-slate-50 print:border-slate-300">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
            Prepared By
          </span>
          <p className="font-bold text-slate-900 text-xs">
            {preparedByName || 'Ahmed Rahman'}
          </p>
        </div>
        <div className="pt-8">
          <div className="border-t border-dashed border-slate-300 pt-1.5">
            <p className="text-[10px] text-slate-500 font-medium">
              {preparedByRole || 'Senior Technician — Steam Systems'}
            </p>
          </div>
        </div>
      </div>

      {/* Reviewed By */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 flex flex-col justify-between print:bg-slate-50 print:border-slate-300">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
            Reviewed By
          </span>
          <p className="font-bold text-slate-900 text-xs">
            {reviewedByName || (isInvoice ? 'Finance Controller' : 'Lead Operations Engineer')}
          </p>
        </div>
        <div className="pt-8">
          <div className="border-t border-dashed border-slate-300 pt-1.5">
            <p className="text-[10px] text-slate-500 font-medium">
              {reviewedByRole || (isInvoice ? 'Finance Controller' : 'Operations Engineer')}
            </p>
          </div>
        </div>
      </div>

      {/* Approved By */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 flex flex-col justify-between print:bg-slate-50 print:border-slate-300">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
            Approved By
          </span>
          <p className="font-bold text-slate-900 text-xs">
            {approvedByName || 'Authorized Signatory'}
          </p>
        </div>
        <div className="pt-8">
          <div className="border-t border-dashed border-slate-300 pt-1.5">
            <p className="text-[10px] text-slate-500 font-medium">
              {approvedByRole || 'Managing Director / Owner'}
            </p>
          </div>
        </div>
      </div>

      {/* Client / Customer Acceptance */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 flex flex-col justify-between print:bg-slate-50 print:border-slate-300">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
            {isInvoice ? 'Customer Acceptance' : 'Client Acceptance & Stamp'}
          </span>
          <p className="font-bold text-slate-900 text-xs">
            {isInvoice ? 'Authorized Client Representative' : 'Authorized Signature & Date'}
          </p>
        </div>
        <div className="pt-8">
          <div className="border-t border-dashed border-slate-300 pt-1.5">
            <p className="text-[10px] text-slate-500 font-medium">
              {isInvoice ? 'Signature & Official Stamp' : 'Stamp & Date'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentSignatures;
