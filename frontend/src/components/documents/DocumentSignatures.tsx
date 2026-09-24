import React from 'react';

export interface DocumentSignaturesProps {
  preparedByName?: string | null;
  preparedByRole?: string | null;
  approvedByName?: string | null;
  approvedByRole?: string | null;
  isInvoice?: boolean;
}

export const DocumentSignatures: React.FC<DocumentSignaturesProps> = ({
  preparedByName,
  preparedByRole,
  approvedByName = 'Admin',
  approvedByRole = 'Operations & Technical Authority',
}) => {
  const effectiveCreator = preparedByName || 'Authorized Specialist';
  const effectiveCreatorRole = preparedByRole || null;
  const effectiveApprover = approvedByName || 'Admin';
  const effectiveApproverRole = approvedByRole || 'Operations & Technical Authority';

  return (
    <div className="grid grid-cols-2 gap-4 text-left pt-4 border-t border-slate-200/80">
      {/* 1. CREATED BY */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between print:bg-slate-50 print:border-slate-300">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
            CREATED BY
          </span>
          <p className="font-bold text-slate-900 text-xs">
            {effectiveCreator}
          </p>
          {effectiveCreatorRole && (
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">
              {effectiveCreatorRole}
            </p>
          )}
        </div>
        <div className="pt-6">
          <div className="border-t border-dashed border-slate-300 pt-1.5">
            <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
              Authorized Signature
            </p>
          </div>
        </div>
      </div>

      {/* 2. APPROVED BY (with Official Digital Seal) */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between print:bg-slate-50 print:border-slate-300">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
              APPROVED BY
            </span>
            <p className="font-bold text-slate-900 text-xs">
              {effectiveApprover}
            </p>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">
              {effectiveApproverRole}
            </p>
          </div>
          {/* Official Company Seal - displayed directly with NO border box */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 flex items-center justify-center">
            <img
              src="/assets/branding/logos/maganvoltSeal.svg"
              alt="Official Digital Seal"
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain max-w-full max-h-full select-none pointer-events-none"
            />
          </div>
        </div>
        <div className="pt-2">
          <div className="border-t border-dashed border-slate-300 pt-1.5 flex items-center justify-between">
            <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
              Official Digital Seal & Company Approval
            </p>
            <span className="inline-flex items-center text-[9px] font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded px-1.5 py-0.2">
              VERIFIED
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentSignatures;

