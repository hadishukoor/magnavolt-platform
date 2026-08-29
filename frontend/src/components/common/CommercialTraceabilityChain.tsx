import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrench, FileText, Receipt, CheckCircle2, ChevronRight, Info, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import { isServiceRequestCompleted } from '../../utils/serviceRequestStatusUtils';

export interface CommercialTraceabilityProps {
  serviceRequestId?: number | null;
  serviceRequestReference?: string | null;
  serviceRequestStatus?: string | number | null;
  customerName?: string | null;
  companyName?: string | null;

  quotationId?: number | null;
  quotationNumber?: string | null;
  quotationStatus?: string | number | null;
  quotationTotalAed?: number | null;

  invoiceId?: number | null;
  invoiceNumber?: string | null;
  invoiceStatus?: string | number | null;
  invoiceTotalAed?: number | null;
  amountPaidAed?: number | null;
  balanceDueAed?: number | null;

  isQuickFix?: boolean;
  rolePrefix?: 'tech' | 'admin';
  className?: string;
  defaultExpanded?: boolean;
}

export function CommercialTraceabilityChain({
  serviceRequestId,
  serviceRequestReference,
  serviceRequestStatus,
  customerName,
  companyName,
  quotationId,
  quotationNumber,
  quotationStatus: _quotationStatus,
  quotationTotalAed,
  invoiceId,
  invoiceNumber,
  invoiceStatus,
  invoiceTotalAed,
  amountPaidAed = 0,
  balanceDueAed = 0,
  isQuickFix = false,
  rolePrefix = 'tech',
  className = '',
  defaultExpanded = false,
}: CommercialTraceabilityProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const baseJobPath = rolePrefix === 'admin' ? '/admin/servicerequests' : '/tech/jobs';
  const baseQuotePath = rolePrefix === 'admin' ? '/admin/quotations' : '/tech/quotations';
  const baseInvPath = rolePrefix === 'admin' ? '/admin/invoices' : '/tech/invoices';

  // Authoritative SR Status check
  const isJobCompleted = isServiceRequestCompleted(serviceRequestStatus);

  // Settlement Status helpers
  const isSettledPaid =
    String(invoiceStatus).toLowerCase() === 'paid' ||
    String(invoiceStatus) === '3' ||
    (Boolean(invoiceTotalAed) && invoiceTotalAed! > 0 && (balanceDueAed ?? 0) === 0 && (amountPaidAed ?? 0) >= invoiceTotalAed!);

  const isPartiallyPaid =
    String(invoiceStatus).toLowerCase() === 'partiallypaid' ||
    String(invoiceStatus).toLowerCase() === 'partially paid' ||
    String(invoiceStatus) === '2' ||
    ((amountPaidAed ?? 0) > 0 && (balanceDueAed ?? 0) > 0);

  const jobOriginState = {
    from: serviceRequestId ? `${baseJobPath}/${serviceRequestId}` : undefined,
    serviceRequestId,
    serviceRequestReference,
    originLabel: rolePrefix === 'admin' ? 'Back to Service Request' : 'Back to Job Details',
  };

  const jobOriginSearch = serviceRequestId
    ? `?returnTo=${rolePrefix === 'admin' ? 'serviceRequest' : 'job'}&serviceRequestId=${serviceRequestId}`
    : '';

  return (
    <div className={`bg-white border border-slate-200 rounded-xl p-3 sm:p-3.5 shadow-2xs font-sans ${className}`}>
      {/* Sleek Responsive Traceability Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        
        {/* Chain Nodes (Naturally wrapped on mobile, single row on desktop) */}
        <div className="flex items-center flex-wrap gap-y-2 gap-x-1.5 sm:gap-x-2 text-xs">
          
          {/* Node 1: Service Job */}
          <div className="inline-flex items-center gap-1.5 shrink-0">
            {serviceRequestId ? (
              <Link
                to={`${baseJobPath}/${serviceRequestId}`}
                className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 font-mono font-bold transition-colors border border-slate-200/80"
                title={`Service Job: ${companyName || customerName || ''}`}
              >
                <Wrench className="h-3 w-3 text-slate-600 shrink-0" />
                <span>{serviceRequestReference || `SR-${serviceRequestId}`}</span>
                <span className={`px-1 py-0.2 rounded text-[9px] font-sans font-bold ${
                  isJobCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-orange-100 text-orange-800'
                }`}>
                  {isJobCompleted ? 'Done' : 'Active'}
                </span>
              </Link>
            ) : (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-50 text-slate-400 font-mono font-bold text-xs border border-dashed border-slate-200">
                Direct Job
              </span>
            )}
            <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
          </div>

          {/* Node 2: Quotation / Pre-Bill */}
          <div className="inline-flex items-center gap-1.5 shrink-0">
            {quotationId ? (
              <Link
                to={{
                  pathname: `${baseQuotePath}/${quotationId}`,
                  search: jobOriginSearch,
                }}
                state={jobOriginState}
                className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 font-mono font-bold transition-colors border border-slate-200"
                title="Commercial Proposal (Pre-Bill)"
              >
                <FileText className="h-3 w-3 text-slate-500 shrink-0" />
                <span>{quotationNumber || `QT-${quotationId}`}</span>
                {quotationTotalAed && (
                  <span className="text-[10px] font-mono font-bold text-slate-600 hidden sm:inline">
                    ({quotationTotalAed.toFixed(0)} AED)
                  </span>
                )}
              </Link>
            ) : isQuickFix ? (
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-50 text-slate-700 font-bold text-[11px] border border-slate-200">
                <Zap className="w-3 h-3 text-brand-orange fill-current shrink-0" />
                <span>Quick Fix Direct</span>
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-50 text-slate-500 font-medium text-[11px] border border-slate-200/60">
                Direct Scope
              </span>
            )}
            <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
          </div>

          {/* Node 3: Final Tax Invoice */}
          <div className="inline-flex items-center gap-1.5 shrink-0">
            {invoiceId ? (
              <Link
                to={{
                  pathname: `${baseInvPath}/${invoiceId}`,
                  search: jobOriginSearch,
                }}
                state={jobOriginState}
                className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-mono font-bold transition-colors border border-emerald-200"
                title="Authoritative Final Tax Invoice"
              >
                <Receipt className="h-3 w-3 text-emerald-600 shrink-0" />
                <span>{invoiceNumber || `INV-${invoiceId}`}</span>
                {invoiceTotalAed && (
                  <span className="text-[10px] font-sans font-black text-emerald-900 hidden sm:inline">
                    {invoiceTotalAed.toFixed(0)} AED
                  </span>
                )}
              </Link>
            ) : (
              <span className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-50 text-slate-400 font-medium text-[11px] border border-dashed border-slate-200">
                Awaiting Invoice
              </span>
            )}
            {invoiceId && (
              <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
            )}
          </div>

          {/* Node 4: Settlement Badge (if invoiced) */}
          {invoiceId && (
            <div className="inline-flex items-center shrink-0">
              <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                isSettledPaid
                  ? 'bg-emerald-600 text-white'
                  : isPartiallyPaid
                  ? 'bg-brand-orange text-white'
                  : 'bg-rose-600 text-white'
              }`}>
                <CheckCircle2 className="h-2.5 w-2.5 shrink-0" />
                <span>{isSettledPaid ? 'PAID' : isPartiallyPaid ? 'PARTIAL' : 'UNPAID'}</span>
              </span>
            </div>
          )}
        </div>

        {/* Right: Info Expand / Customer summary */}
        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 sm:ml-auto border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
          {(companyName || customerName) && (
            <span className="text-[11px] font-bold text-slate-600 truncate max-w-[200px]">
              {companyName || customerName}
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-slate-400 hover:text-slate-700 text-xs font-bold flex items-center space-x-1 py-1 px-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer ml-auto"
            title="Toggle Detailed Audit Chain"
          >
            <Info className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="text-[10px] font-medium">Audit Trail</span>
            {isExpanded ? <ChevronUp className="h-3 w-3 shrink-0" /> : <ChevronDown className="h-3 w-3 shrink-0" />}
          </button>
        </div>
      </div>

      {/* Expandable Detailed Audit Breakdown */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs animate-in fade-in duration-150">
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">1. Field Ticket</span>
            <div className="font-mono font-bold text-slate-900">{serviceRequestReference || '—'}</div>
            <div className="text-[10px] text-slate-500 truncate">{companyName || customerName || 'Client Site'}</div>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">2. Commercial Proposal</span>
            <div className="font-mono font-bold text-slate-900">{quotationNumber || 'Direct Job'}</div>
            <div className="text-[10px] text-slate-500">
              {quotationTotalAed ? `${quotationTotalAed.toFixed(2)} AED` : 'No pre-bill'}
            </div>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">3. Final Tax Invoice</span>
            <div className="font-mono font-bold text-slate-900">{invoiceNumber || 'Pending'}</div>
            <div className="text-[10px] text-slate-500">
              {invoiceTotalAed ? `${invoiceTotalAed.toFixed(2)} AED` : 'Awaiting completion'}
            </div>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">4. Financial Settlement</span>
            <div className="font-mono font-bold text-emerald-700">
              {invoiceId ? `${amountPaidAed?.toFixed(2) || '0.00'} AED Paid` : '—'}
            </div>
            <div className="text-[10px] text-slate-500">
              {invoiceId ? `Balance: ${balanceDueAed?.toFixed(2) || '0.00'} AED` : 'Not settled'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
