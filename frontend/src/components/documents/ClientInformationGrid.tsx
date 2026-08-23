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
  paymentTerms = 'Net 30 Days',
  dueDate,
  validUntil,
  isInvoice = false,
  rolePrefix = 'admin',
}) => {
  const srPath = serviceRequestId ? `/${rolePrefix}/${rolePrefix === 'admin' ? 'servicerequests' : 'jobs'}/${serviceRequestId}` : null;
  const quotePath = quotationId ? `/${rolePrefix}/quotations/${quotationId}` : null;

  return (
    <div className="grid grid-cols-2 gap-4 print:grid-cols-2">
      {/* Left Column: Customer Bill-To Details */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5 print:bg-slate-50 print:border-slate-300">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
          CLIENT / CUSTOMER INFORMATION
        </span>
        <div>
          <p className="font-bold text-slate-900 text-sm">
            {companyName || customerName || 'Valued Corporate Client'}
          </p>
          {companyName && customerName && (
            <p className="text-xs text-slate-600 font-medium">Attention: {customerName}</p>
          )}
        </div>

        <div className="space-y-1 text-xs text-slate-600">
          {customerPhone && (
            <p className="flex items-center">
              <span className="text-slate-400 w-16 shrink-0">Phone:</span>
              <span className="font-mono text-slate-800">{customerPhone}</span>
            </p>
          )}
          {customerEmail && (
            <p className="flex items-center">
              <span className="text-slate-400 w-16 shrink-0">Email:</span>
              <span className="text-slate-800">{customerEmail}</span>
            </p>
          )}
          {serviceAddress && (
            <p className="flex items-start">
              <span className="text-slate-400 w-16 shrink-0">Site:</span>
              <span className="text-slate-800">{serviceAddress}</span>
            </p>
          )}
          <p className="flex items-center pt-0.5">
            <span className="text-slate-400 w-16 shrink-0">Client TRN:</span>
            <span className="font-mono font-medium text-slate-800">
              {customerTrn ? `${customerTrn} (Registered Corporate Account)` : 'Not provided'}
            </span>
          </p>
        </div>
      </div>

      {/* Right Column: Workflow Traceability & Document Metadata */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5 print:bg-slate-50 print:border-slate-300">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
          DOCUMENT & WORKFLOW TRACEABILITY
        </span>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Linked Service Ticket:</span>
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

          {isInvoice && (
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Source Quotation Ref:</span>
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
            <span className="text-slate-500">Assigned Specialist:</span>
            <span className="font-semibold text-slate-900">
              {assignedSpecialist || 'Ahmed Rahman (Senior Engineering Specialist)'}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-500">Payment Terms:</span>
            <span className="font-semibold text-slate-900">{paymentTerms || 'Net 30 Days'}</span>
          </div>

          {(dueDate || validUntil) && (
            <div className="flex justify-between items-center">
              <span className="text-slate-500">{isInvoice ? 'Payment Due Date:' : 'Valid Until / Expiry:'}</span>
              <span className="font-semibold text-slate-900 font-mono">
                {formatUaeDate(dueDate || validUntil)}
              </span>
            </div>
          )}

          <div className="flex justify-between items-center">
            <span className="text-slate-500">Transaction Currency:</span>
            <span className="font-bold text-slate-900 font-mono">AED (United Arab Emirates Dirham)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientInformationGrid;
