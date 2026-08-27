import React from 'react';
import { Link } from 'react-router-dom';
import { formatUaeDate } from '../../utils/dateUtils';
import { QuickFixBadge } from '../common/QuickFixBadge';

export interface ClientInformationGridProps {
  customerName?: string | null;
  companyName?: string | null;
  customerPhone?: string | null;
  customerEmail?: string | null;
  customerTrn?: string | null;
  serviceAddress?: string | null;
  serviceRequestId?: number | null;
  serviceRequestReference?: string | null;
  quotationId?: number | null;
  quotationNumber?: string | null;
  assignedSpecialist?: string | null;
  paymentTerms?: string | null;
  dueDate?: string | Date | null;
  validUntil?: string | Date | null;
  isInvoice?: boolean;
  rolePrefix?: 'admin' | 'tech';
}

export const ClientInformationGrid: React.FC<ClientInformationGridProps> = ({
  customerName,
  companyName,
  customerPhone,
  customerEmail,
  customerTrn,
  serviceAddress,
  serviceRequestId,
  serviceRequestReference,
  quotationId,
  quotationNumber,
  assignedSpecialist,
  paymentTerms,
  dueDate,
  validUntil,
  isInvoice = false,
  rolePrefix = 'admin',
}) => {
  const srPath = serviceRequestId ? `/${rolePrefix}/${rolePrefix === 'admin' ? 'servicerequests' : 'jobs'}/${serviceRequestId}` : null;
  const quotePath = quotationId ? `/${rolePrefix}/quotations/${quotationId}` : null;

  return (
    <div className="grid grid-cols-2 gap-5 print:grid-cols-2">
      {/* Left Column: Customer Bill-To Details */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-5 space-y-3.5 print:bg-slate-50 print:border-slate-300 flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">
            CLIENT / CUSTOMER INFORMATION
          </span>
          <div className="space-y-0.5">
            <p className="font-bold text-slate-900 text-sm leading-snug">
              {companyName || customerName || 'Valued Corporate Client'}
            </p>
            {companyName && customerName && (
              <p className="text-xs text-slate-600 font-medium">Attention: {customerName}</p>
            )}
          </div>
        </div>

        <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-200/70">
          {customerPhone && (
            <div className="grid grid-cols-[72px_1fr] gap-2 items-center">
              <span className="text-slate-400 font-medium">Phone:</span>
              <span className="font-mono text-slate-800">{customerPhone}</span>
            </div>
          )}
          {customerEmail && (
            <div className="grid grid-cols-[72px_1fr] gap-2 items-center">
              <span className="text-slate-400 font-medium">Email:</span>
              <span className="text-slate-800 truncate">{customerEmail}</span>
            </div>
          )}
          {serviceAddress && (
            <div className="grid grid-cols-[72px_1fr] gap-2 items-start">
              <span className="text-slate-400 font-medium">Site:</span>
              <span className="text-slate-800">{serviceAddress}</span>
            </div>
          )}
          <div className="grid grid-cols-[72px_1fr] gap-2 items-center">
            <span className="text-slate-400 font-medium">Client TRN:</span>
            <span className="font-mono font-medium text-slate-800">
              {customerTrn ? `${customerTrn} (Registered Corporate Account)` : 'Not provided'}
            </span>
          </div>
        </div>
      </div>

      {/* Right Column: Workflow Traceability & Document Metadata */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-5 space-y-3.5 print:bg-slate-50 print:border-slate-300 flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">
            DOCUMENT & WORKFLOW TRACEABILITY
          </span>
          <div className="space-y-0.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Linked Service Ticket:</span>
              {serviceRequestId ? (
                srPath ? (
                  <Link
                    to={srPath}
                    className="font-bold text-blue-700 hover:underline font-mono print:text-slate-900 print:no-underline"
                  >
                    {serviceRequestReference || `SR-${serviceRequestId}`} (Job Ticket #{serviceRequestId})
                  </Link>
                ) : (
                  <span className="font-bold text-slate-900 font-mono">
                    {serviceRequestReference || `SR-${serviceRequestId}`} (Job Ticket #{serviceRequestId})
                  </span>
                )
              ) : (
                <span className="font-bold text-slate-900 font-mono">Direct Service Record</span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-200/70">
          {isInvoice && (
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Source Quotation Ref:</span>
              {quotationNumber ? (
                quotePath ? (
                  <Link
                    to={quotePath}
                    className="font-bold text-blue-700 hover:underline font-mono print:text-slate-900 print:no-underline"
                  >
                    {quotationNumber}
                  </Link>
                ) : (
                  <span className="font-bold text-slate-900 font-mono">{quotationNumber}</span>
                )
              ) : (
                <QuickFixBadge size="xs" />
              )}
            </div>
          )}

          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-medium">Assigned Specialist:</span>
            <span className="font-semibold text-slate-900">
              {assignedSpecialist || 'Unassigned'}
            </span>
          </div>

          {paymentTerms && (
            <div className="flex justify-between items-start gap-2">
              <span className="text-slate-500 font-medium shrink-0">Payment Terms:</span>
              <span className="font-semibold text-slate-900 text-right">{paymentTerms}</span>
            </div>
          )}

          {(dueDate || validUntil) && (
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">{isInvoice ? 'Payment Due Date:' : 'Valid Until / Expiry:'}</span>
              <span className="font-semibold text-slate-900 font-mono">
                {formatUaeDate(dueDate || validUntil)}
              </span>
            </div>
          )}

          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-medium">Transaction Currency:</span>
            <span className="font-bold text-slate-900 font-mono">AED (United Arab Emirates Dirham)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientInformationGrid;
