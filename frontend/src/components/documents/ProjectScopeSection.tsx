import React from 'react';

export interface ProjectScopeSectionProps {
  leadEngineerName?: string | null;
  diagnosticFindings?: string | null;
  scopeSummary?: string | null;
  recommendedScope?: string | null;
  warrantyDuration?: number | null;
  warrantyUnit?: string | null;
  warrantyDescription?: string | null;
}

export const ProjectScopeSection: React.FC<ProjectScopeSectionProps> = ({
  leadEngineerName,
  diagnosticFindings,
  scopeSummary,
  recommendedScope,
  warrantyDuration,
  warrantyUnit = 'Days',
  warrantyDescription,
}) => {
  const hasWarranty = (warrantyDuration ?? 0) > 0 || Boolean(warrantyDescription && warrantyDescription.trim().length > 0);
  const effectiveScope = scopeSummary || recommendedScope;

  if (!diagnosticFindings && !effectiveScope && !hasWarranty) {
    return null;
  }

  return (
    <div className="border-t border-b border-slate-200/80 py-4 space-y-2 text-xs">
      <div className="flex flex-row items-center justify-between gap-1">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          PROJECT SCOPE & TECHNICAL SPECIFICATIONS
        </span>
        {leadEngineerName && (
          <span className="text-xs text-slate-600 font-medium">
            Lead Engineer: <strong className="text-slate-900">{leadEngineerName}</strong>
          </span>
        )}
      </div>

      {diagnosticFindings && (
        <p className="text-slate-700 leading-relaxed">
          <strong className="text-slate-900 font-semibold">Diagnostic Findings:</strong>{' '}
          {diagnosticFindings}
        </p>
      )}

      {effectiveScope && (
        <p className="text-slate-700 leading-relaxed">
          <strong className="text-slate-900 font-semibold">
            {scopeSummary ? 'Scope Summary:' : 'Scope of Work:'}
          </strong>{' '}
          {effectiveScope}
        </p>
      )}

      {hasWarranty && (
        <p className="text-amber-800 font-medium">
          <strong className="text-amber-900 font-semibold">Warranty Terms:</strong>{' '}
          {warrantyDuration && warrantyDuration > 0 ? `${warrantyDuration} ${warrantyUnit} ` : ''}
          {warrantyDescription ? (warrantyDuration && warrantyDuration > 0 ? `— ${warrantyDescription}` : warrantyDescription) : ''}
        </p>
      )}
    </div>
  );
};

export default ProjectScopeSection;
