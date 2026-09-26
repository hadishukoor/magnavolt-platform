import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, CheckCircle2, Receipt, ExternalLink, FileText } from 'lucide-react';

export interface CommercialJobActionPanelProps {
  serviceRequestId?: number | null;
  serviceRequestReference?: string;
  customerName?: string;
  companyName?: string;
  rolePrefix?: 'admin' | 'tech';
  linkedInvoice?: {
    id: number;
    invoiceNumber: string;
    status?: string | number;
    isPaid?: boolean;
    isDraft?: boolean;
  } | null;
  isJobReadyForInvoice?: boolean;
  onCreateInvoiceClick?: () => void;
  className?: string;
}

export const CommercialJobActionPanel: React.FC<CommercialJobActionPanelProps> = ({
  serviceRequestId,
  serviceRequestReference = 'SR-2026-XXXX',
  customerName,
  companyName,
  rolePrefix = 'admin',
  linkedInvoice,
  isJobReadyForInvoice = true,
  onCreateInvoiceClick,
  className = '',
}) => {
  const jobLink = serviceRequestId
    ? rolePrefix === 'admin'
      ? `/admin/servicerequests/${serviceRequestId}`
      : `/tech/jobs/${serviceRequestId}`
    : null;

  const invoiceLink = linkedInvoice
    ? rolePrefix === 'admin'
      ? `/admin/invoices/${linkedInvoice.id}`
      : `/tech/invoices/${linkedInvoice.id}`
    : null;

  const isDraftInvoice = Boolean(
    linkedInvoice &&
      (String(linkedInvoice.status).toLowerCase() === 'draft' ||
        String(linkedInvoice.status) === '0' ||
        linkedInvoice.isDraft)
  );

  const isFinalInvoice = Boolean(
    linkedInvoice && !isDraftInvoice
  );

  // SCENARIO C: Finalized / Paid Invoice Exists
  if (isFinalInvoice && linkedInvoice && invoiceLink) {
    return (
      <div
        className={`p-3.5 sm:p-4 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs ${className}`}
      >
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded-lg bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-bold text-emerald-900">{serviceRequestReference}</span>
              <span className="text-emerald-700 font-medium">
                • {companyName || customerName || 'Commercial Client'}
              </span>
            </div>
            <p className="text-[11px] text-emerald-800 mt-0.5">
              Final Tax Invoice issued <strong className="font-mono">#{linkedInvoice.invoiceNumber}</strong>. Work order completed and ledger updated.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto shrink-0">
          {jobLink && (
            <Link
              to={jobLink}
              className="w-full sm:w-auto px-3 py-1.5 rounded-lg font-bold text-xs inline-flex items-center justify-center space-x-1.5 bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 transition-colors shadow-2xs"
            >
              <span>Open Job</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          )}
          <Link
            to={invoiceLink}
            className="w-full sm:w-auto px-3.5 py-1.5 rounded-lg font-bold text-xs inline-flex items-center justify-center space-x-1.5 bg-emerald-700 hover:bg-emerald-800 text-white transition-colors shadow-xs"
          >
            <Receipt className="h-3.5 w-3.5" />
            <span>View Invoice {linkedInvoice.invoiceNumber}</span>
          </Link>
        </div>
      </div>
    );
  }

  // SCENARIO B: Draft Invoice Exists
  if (isDraftInvoice && linkedInvoice && invoiceLink) {
    return (
      <div
        className={`p-3.5 sm:p-4 rounded-xl border bg-slate-50 border-slate-200 text-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs ${className}`}
      >
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center font-bold shrink-0">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-bold text-slate-900">{serviceRequestReference}</span>
              <span className="text-slate-600 font-medium">
                • {companyName || customerName || 'Commercial Client'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Draft Tax Invoice <strong className="font-mono">#{linkedInvoice.invoiceNumber}</strong> is currently active and synced with latest quote.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto shrink-0">
          {jobLink && (
            <Link
              to={jobLink}
              className="w-full sm:w-auto px-3 py-1.5 rounded-lg font-bold text-xs inline-flex items-center justify-center space-x-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <span>Open Job</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          )}
          <Link
            to={invoiceLink}
            className="w-full sm:w-auto px-3.5 py-1.5 rounded-lg font-bold text-xs inline-flex items-center justify-center space-x-1.5 bg-brand-orange hover:bg-[#CD832A] text-white transition-colors shadow-xs"
          >
            <Receipt className="h-3.5 w-3.5" />
            <span>Open Draft Invoice</span>
          </Link>
        </div>
      </div>
    );
  }

  // SCENARIO A: Ready to Create Invoice
  return (
    <div
      className={`p-3.5 sm:p-4 rounded-xl border bg-slate-900 text-white border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-md ${className}`}
    >
      <div className="flex items-center space-x-3">
        <div className="h-8 w-8 rounded-lg bg-slate-800 text-brand-orange flex items-center justify-center font-bold shrink-0 border border-slate-700">
          <Wrench className="h-4 w-4 text-brand-orange" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-mono font-bold text-white tracking-wide">{serviceRequestReference}</span>
            <span className="text-slate-400 font-medium">
              • {companyName || customerName || 'Commercial Client'}
            </span>
          </div>
          <p className="text-[11px] text-slate-300 mt-0.5">
            Ready to convert this commercial proposal into final tax invoice and complete service order.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto shrink-0">
        {jobLink && (
          <Link
            to={jobLink}
            className="w-full sm:w-auto px-3 py-1.5 rounded-lg font-bold text-xs inline-flex items-center justify-center space-x-1.5 bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors shadow-2xs"
          >
            <span>Open Job</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        )}

        {isJobReadyForInvoice && onCreateInvoiceClick && (
          <button
            type="button"
            onClick={onCreateInvoiceClick}
            className="w-full sm:w-auto px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow-sm active:scale-98 transition-all cursor-pointer"
          >
            <Receipt className="h-3.5 w-3.5" />
            <span>CREATE FINAL INVOICE & COMPLETE JOB</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default CommercialJobActionPanel;
