import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, FileText, Receipt, CheckCircle2, ChevronRight } from 'lucide-react';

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
}

export function CommercialTraceabilityChain({
  serviceRequestId,
  serviceRequestReference,
  serviceRequestStatus,
  customerName,
  companyName,
  quotationId,
  quotationNumber,
  quotationStatus,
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
}: CommercialTraceabilityProps) {
  const baseJobPath = rolePrefix === 'admin' ? '/admin/service-requests' : '/tech/jobs';
  const baseQuotePath = rolePrefix === 'admin' ? '/admin/quotations' : '/tech/quotations';
  const baseInvPath = rolePrefix === 'admin' ? '/admin/invoices' : '/tech/invoices';

  // SR Status helpers
  const isJobCompleted =
    String(serviceRequestStatus).toLowerCase() === 'completed' ||
    String(serviceRequestStatus) === '4' ||
    Boolean(invoiceId);

  // Settlement Status helpers
  const isSettledPaid =
    String(invoiceStatus).toLowerCase() === 'paid' ||
    String(invoiceStatus) === '3' ||
    (Boolean(invoiceTotalAed) && invoiceTotalAed! > 0 && balanceDueAed === 0 && (amountPaidAed ?? 0) >= invoiceTotalAed!);

  const isPartiallyPaid =
    String(invoiceStatus).toLowerCase() === 'partiallypaid' ||
    String(invoiceStatus).toLowerCase() === 'partially paid' ||
    String(invoiceStatus) === '2' ||
    ((amountPaidAed ?? 0) > 0 && (balanceDueAed ?? 0) > 0);

  return (
    <div className={`bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs font-sans ${className}`}>
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="h-6 w-6 rounded-md bg-slate-900 text-white flex items-center justify-center font-black text-xs">
            ⛓
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
              Commercial Lifecycle & Document Traceability Chain
            </h4>
            <p className="text-[10px] text-slate-400 font-medium">
              End-to-end operational and financial audit trail linking Field Job, Pre-Bill, and Tax Invoice.
            </p>
          </div>
        </div>
        {(companyName || customerName) && (
          <div className="hidden sm:block text-right">
            <span className="text-[11px] font-bold text-slate-900">{companyName || customerName}</span>
            {companyName && customerName && (
              <span className="text-[10px] text-slate-500 block">Contact: {customerName}</span>
            )}
          </div>
        )}
      </div>

      {/* Responsive Horizontal Multi-Step Chain */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 relative">
        
        {/* Step 1: Service Job */}
        <div className={`rounded-xl p-3.5 border transition-all ${
          serviceRequestId ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-50/40 border-dashed border-slate-200 opacity-60'
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center space-x-1">
              <Wrench className="h-3 w-3 text-slate-600" />
              <span>1. Service Job</span>
            </span>
            {isJobCompleted ? (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">Completed</span>
            ) : serviceRequestId ? (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-100 text-purple-800">In Progress</span>
            ) : (
              <span className="text-[9px] text-slate-400 font-bold">Unassigned</span>
            )}
          </div>

          <div className="space-y-0.5">
            {serviceRequestId ? (
              <Link
                to={`${baseJobPath}/${serviceRequestId}`}
                className="font-mono font-black text-xs text-slate-900 hover:text-[#df9f4b] flex items-center space-x-1 group"
              >
                <span>{serviceRequestReference || `SR-${String(serviceRequestId).padStart(4, '0')}`}</span>
                <ChevronRight className="h-3 w-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ) : (
              <span className="font-mono font-bold text-xs text-slate-400">Direct Entry</span>
            )}
            <p className="text-[11px] text-slate-600 truncate font-medium">
              {companyName || customerName || 'Commercial Client'}
            </p>
          </div>
        </div>

        {/* Step 2: Commercial Quotation / Pre-Bill */}
        <div className={`rounded-xl p-3.5 border transition-all ${
          quotationId ? 'bg-amber-50/40 border-amber-200' : isQuickFix ? 'bg-amber-50/20 border-slate-200' : 'bg-slate-50/50 border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center space-x-1">
              <FileText className="h-3 w-3 text-amber-600" />
              <span>2. Pre-Bill / Proposal</span>
            </span>
            {quotationId ? (
              String(quotationStatus).toLowerCase() === 'invoiced' || String(quotationStatus) === '6' || Boolean(invoiceId) ? (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">Invoiced</span>
              ) : (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800">
                  {String(quotationStatus || 'Draft')}
                </span>
              )
            ) : isQuickFix ? (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800">Quick Fix</span>
            ) : (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-medium text-slate-400 bg-slate-100">Direct Scope</span>
            )}
          </div>

          <div className="space-y-0.5">
            {quotationId ? (
              <Link
                to={`${baseQuotePath}/${quotationId}`}
                className="font-mono font-black text-xs text-amber-900 hover:text-[#df9f4b] flex items-center space-x-1 group"
              >
                <span>{quotationNumber || `QT-${quotationId}`}</span>
                <ChevronRight className="h-3 w-3 text-amber-500 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ) : isQuickFix ? (
              <span className="text-xs font-bold text-slate-700">Quick Fix Direct</span>
            ) : (
              <span className="text-xs font-medium text-slate-500">Direct Job Completion</span>
            )}
            <p className="text-[11px] font-mono text-slate-600">
              {quotationTotalAed ? `${quotationTotalAed.toFixed(2)} AED (Estimate)` : isQuickFix ? 'Immediate Repair' : 'No pre-bill issued'}
            </p>
          </div>
        </div>

        {/* Step 3: Final Tax Invoice */}
        <div className={`rounded-xl p-3.5 border transition-all ${
          invoiceId ? 'bg-emerald-50/40 border-emerald-200' : 'bg-slate-50/50 border-dashed border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center space-x-1">
              <Receipt className="h-3 w-3 text-emerald-600" />
              <span>3. Final Tax Invoice</span>
            </span>
            {invoiceId ? (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                Authoritative
              </span>
            ) : (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-medium text-slate-400 bg-slate-100">Pending</span>
            )}
          </div>

          <div className="space-y-0.5">
            {invoiceId ? (
              <Link
                to={`${baseInvPath}/${invoiceId}`}
                className="font-mono font-black text-xs text-emerald-900 hover:text-[#df9f4b] flex items-center space-x-1 group"
              >
                <span>{invoiceNumber || `INV-${invoiceId}`}</span>
                <ChevronRight className="h-3 w-3 text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ) : (
              <span className="text-xs font-bold text-slate-400">Awaiting Invoicing</span>
            )}
            <p className="text-[11px] font-mono font-bold text-slate-900">
              {invoiceTotalAed !== undefined && invoiceTotalAed !== null ? `${invoiceTotalAed.toFixed(2)} AED` : '—'}
            </p>
          </div>
        </div>

        {/* Step 4: Settlement Status */}
        <div className={`rounded-xl p-3.5 border transition-all ${
          isSettledPaid
            ? 'bg-emerald-100/50 border-emerald-300'
            : isPartiallyPaid
            ? 'bg-amber-100/50 border-amber-300'
            : invoiceId
            ? 'bg-rose-50/50 border-rose-200'
            : 'bg-slate-50/50 border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center space-x-1">
              <CheckCircle2 className="h-3 w-3 text-slate-600" />
              <span>4. Field Settlement</span>
            </span>
            {isSettledPaid ? (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-emerald-600 text-white">PAID</span>
            ) : isPartiallyPaid ? (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-500 text-white">PARTIAL</span>
            ) : invoiceId ? (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-rose-600 text-white">UNPAID</span>
            ) : (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-medium text-slate-400 bg-slate-100">Pending</span>
            )}
          </div>

          <div className="space-y-0.5 text-xs font-mono">
            {invoiceId ? (
              <>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Collected:</span>
                  <span className="font-bold text-emerald-700">{amountPaidAed?.toFixed(2) || '0.00'} AED</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Balance:</span>
                  <span className={`font-bold ${(balanceDueAed ?? 0) > 0 ? 'text-rose-600' : 'text-slate-600'}`}>
                    {balanceDueAed?.toFixed(2) || '0.00'} AED
                  </span>
                </div>
              </>
            ) : (
              <span className="text-xs font-medium text-slate-400">Not settled yet</span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
