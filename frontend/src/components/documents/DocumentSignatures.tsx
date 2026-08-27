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
  approvedByName,
  approvedByRole,
}) => {
  const effectiveCreator = preparedByName || 'Authorized Specialist';
  const effectiveCreatorRole = preparedByRole || null;
  const effectiveApprover = (approvedByName && approvedByName.trim() && !['authorized representative', 'mohammed al-amri', 'hadi shukoor'].includes(approvedByName.toLowerCase().trim()))
    ? approvedByName
    : 'BASHEER MUKKUVACHERI';
  const effectiveApproverRole = (approvedByRole && approvedByRole.trim() && !['management'].includes(approvedByRole.toLowerCase().trim()))
    ? approvedByRole
    : 'Managing Director';

  return (
    <div className="grid grid-cols-2 gap-4 text-center pt-4 border-t border-slate-200/80">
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
        <div className="pt-8">
          <div className="border-t border-dashed border-slate-300 pt-1.5">
            <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
              Authorized Signature
            </p>
          </div>
        </div>
      </div>

      {/* 2. APPROVED BY */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between print:bg-slate-50 print:border-slate-300">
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
        <div className="pt-8">
          <div className="border-t border-dashed border-slate-300 pt-1.5">
            <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
              Signature & Company Stamp
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentSignatures;
