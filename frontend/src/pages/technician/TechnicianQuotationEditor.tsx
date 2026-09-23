import { useState } from 'react';
import { useParams, useNavigate, useSearchParams, useLocation, Link } from 'react-router-dom';
import { useQuotationDetail } from '../../features/quotations/hooks/useQuotations';
import { useServiceRequestDetail } from '../../features/servicerequests/hooks/useServiceRequests';
import { useInvoices } from '../../features/invoices/hooks/useInvoices';
import { quotationService } from '../../services/quotationService';
import { useToastStore } from '../../store/useToastStore';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { CommercialTraceabilityChain } from '../../components/common/CommercialTraceabilityChain';
import { CommercialJobActionPanel } from '../../components/common/CommercialJobActionPanel';
import { CommercialDocumentTabs } from '../../components/common/CommercialDocumentTabs';
import { CompleteAndInvoiceModal } from '../../components/technician/CompleteAndInvoiceModal';
import { QuotationDocument } from '../../components/documents';
import { CommercialQuotationEditor } from '../../components/quotations/CommercialQuotationEditor';
import { ServiceRequestCompletionResultDto } from '../../types/serviceRequest.types';
import {
  isServiceRequestPendingReview,
  isServiceRequestCancelled,
  isServiceRequestInProgress,
} from '../../utils/serviceRequestStatusUtils';
import { resolveDocumentBackNavigation } from '../../utils/navigationUtils';
import {
  ChevronLeft,
  Download,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export function TechnicianQuotationEditor() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const serviceRequestIdParam = searchParams.get('serviceRequestId');
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const isNew = !id || id === 'new';
  const quotationId = Number(id);

  const { data: existingQuotation, isLoading: isLoadingQuotation } = useQuotationDetail(
    isNew ? 0 : quotationId
  );
  const { data: allInvoices } = useInvoices();

  const selectedSrId = isNew
    ? Number(serviceRequestIdParam || 0)
    : existingQuotation?.serviceRequestId || 0;

  const { data: srDetail } = useServiceRequestDetail(selectedSrId || 0);

  const backNav = resolveDocumentBackNavigation({
    role: 'tech',
    documentType: 'quotation',
    serviceRequestId: selectedSrId,
    serviceRequestReference: srDetail?.referenceCode || (existingQuotation as any)?.serviceRequestReference,
    locationState: location.state,
    searchParams,
  });

  // Cross-Module Final Invoicing State
  const [completeInvoiceOpen, setCompleteInvoiceOpen] = useState(false);
  const [completionResultModal, setCompletionResultModal] = useState<ServiceRequestCompletionResultDto | null>(null);

  // View Mode: 'preview' (official enterprise letterhead) vs 'edit' (form editor)
  const [viewMode, setViewMode] = useState<'preview' | 'edit'>(isNew ? 'edit' : 'preview');

  // Linked Invoice for Existing Quotation
  const linkedInvoice =
    !isNew && existingQuotation
      ? (allInvoices || []).find(
          (inv) =>
            inv.quotationId === existingQuotation.id ||
            (existingQuotation.serviceRequestId &&
              inv.serviceRequestId === existingQuotation.serviceRequestId)
        )
      : null;

  const isAlreadyInvoiced = Boolean(
    linkedInvoice ||
    existingQuotation?.status === 'Invoiced' ||
    String(existingQuotation?.status) === '5'
  );

  const handleDownloadPdf = async () => {
    if (!existingQuotation) return;
    try {
      addToast({ type: 'info', title: 'Generating PDF', description: 'Rendering official proposal document...' });
      const blob = await quotationService.downloadPdf(existingQuotation.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Quotation-${existingQuotation.quotationNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      addToast({ type: 'error', title: 'PDF Error', description: 'Failed to download quotation PDF.' });
    }
  };

  const handleWhatsApp = async () => {
    if (!existingQuotation) return;
    try {
      const resp = await quotationService.getWhatsAppUrl(existingQuotation.id);
      if (resp?.whatsAppUrl) {
        window.open(resp.whatsAppUrl, '_blank');
      } else {
        addToast({ type: 'warning', title: 'Phone Missing', description: 'Customer WhatsApp number is not available.' });
      }
    } catch {
      addToast({ type: 'warning', title: 'Phone Missing', description: 'Customer WhatsApp number is not available.' });
    }
  };

  if (!isNew && isLoadingQuotation) {
    return <div className="py-20 text-center text-slate-400 text-xs font-medium">Loading quotation proposal...</div>;
  }

  const backLink = returnTo === 'job' || (isNew && selectedSrId)
    ? `/tech/jobs/${selectedSrId}`
    : '/tech/quotations';

  const hasDiagnosis = Boolean(srDetail?.diagnosticFindings && srDetail.diagnosticFindings.trim().length > 0);
  const hasScope = Boolean(srDetail?.recommendedScope && srDetail.recommendedScope.trim().length > 0);
  const isJobStarted = Boolean(srDetail && isServiceRequestInProgress(srDetail.status));
  const isStarted = Boolean(srDetail && !isServiceRequestPendingReview(srDetail.status) && !isServiceRequestCancelled(srDetail.status));
  const isJobReadyForInvoice = isStarted && hasDiagnosis && hasScope;
  const isQuotationPermitted = !isNew || !selectedSrId || (isJobStarted && hasDiagnosis);

  return (
    <div className="space-y-4 sm:space-y-5 max-w-5xl mx-auto font-sans pb-12">
      <Breadcrumbs
        items={[
          { label: 'Field Operations', path: '/tech/jobs' },
          backNav.isReturnToJob
            ? { label: backNav.label, path: backNav.path }
            : { label: 'Commercial Quotations', path: '/tech/quotations' },
          { label: isNew ? 'New Proposal' : existingQuotation?.quotationNumber || `QT #${quotationId}` },
        ]}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <Link
            to={backNav.path}
            className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors"
            title={backNav.label}
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                {isNew ? 'NEW PROPOSAL' : existingQuotation?.quotationNumber}
              </span>
              {!isNew && isAlreadyInvoiced && (
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                  ✓ Invoiced
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
              {isNew ? 'Create Commercial Repair Proposal' : `Proposal Details (${existingQuotation?.status})`}
            </h1>
          </div>
        </div>

        {!isNew && (
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="flex-1 sm:flex-none justify-center px-3 py-2 sm:py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex-1 sm:flex-none justify-center px-3 py-2 sm:py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </button>
          </div>
        )}
      </div>

      {/* Commercial Traceability Chain Bar (Compact) */}
      {!isNew && existingQuotation && (
        <CommercialTraceabilityChain
          serviceRequestId={existingQuotation.serviceRequestId}
          serviceRequestReference={existingQuotation.serviceRequestReference || srDetail?.referenceCode}
          serviceRequestStatus={srDetail?.status}
          customerName={existingQuotation.customerName || srDetail?.customerName}
          companyName={existingQuotation.companyName || srDetail?.companyName}
          quotationId={existingQuotation.id}
          quotationNumber={existingQuotation.quotationNumber}
          quotationStatus={existingQuotation.status}
          quotationTotalAed={existingQuotation.totalAmountAed}
          invoiceId={linkedInvoice?.id}
          invoiceNumber={linkedInvoice?.invoiceNumber}
          invoiceStatus={linkedInvoice?.status}
          invoiceTotalAed={linkedInvoice?.totalAmountAed}
          amountPaidAed={linkedInvoice?.amountPaidAed}
          balanceDueAed={linkedInvoice?.balanceDueAed}
          rolePrefix="tech"
        />
      )}

      {/* Primary Job & Commercial Action Panel */}
      {!isNew && existingQuotation && srDetail && (
        <CommercialJobActionPanel
          serviceRequestId={existingQuotation.serviceRequestId}
          serviceRequestReference={existingQuotation.serviceRequestReference || srDetail.referenceCode}
          customerName={existingQuotation.customerName || srDetail.customerName}
          companyName={existingQuotation.companyName || srDetail.companyName}
          rolePrefix="tech"
          linkedInvoice={linkedInvoice}
          isJobReadyForInvoice={isJobReadyForInvoice}
          onCreateInvoiceClick={() => setCompleteInvoiceOpen(true)}
        />
      )}

      {/* MODE TOGGLE (Only for existing quotations) */}
      {!isNew && existingQuotation && (
        <CommercialDocumentTabs
          activeTab={viewMode}
          onChange={setViewMode}
          previewLabel="Official Letterhead Preview"
          editLabel="Edit / Revise Line Items"
        />
      )}

      {/* VIEW CONTENT */}
      {viewMode === 'preview' && existingQuotation ? (
        <div className="bg-slate-100/60 p-2 sm:p-6 rounded-2xl border border-slate-200 shadow-inner flex justify-center">
          <QuotationDocument quotation={existingQuotation} rolePrefix="tech" />
        </div>
      ) : !isQuotationPermitted && srDetail ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-sm my-6">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-base font-bold text-slate-900">
              Quotation Unavailable for Ticket #{srDetail.referenceCode}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {!isJobStarted
                ? 'Field work must be formally started ("START WORK") before a commercial proposal can be prepared.'
                : 'Diagnostic findings must be recorded before generating a service quotation.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={`/tech/jobs/${selectedSrId}`}
              className="px-4 py-2 bg-brand-orange hover:opacity-90 text-white font-bold text-xs rounded-lg shadow-xs transition-opacity"
            >
              Open Job & Record Diagnosis
            </Link>
            <Link
              to="/tech/quotations"
              className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-lg shadow-2xs transition-colors"
            >
              Back to Quotations Ledger
            </Link>
          </div>
        </div>
      ) : (
        <CommercialQuotationEditor
          quotation={existingQuotation}
          isNew={isNew}
          initialServiceRequestId={selectedSrId}
          rolePrefix="tech"
          returnTo={returnTo}
          onSuccess={(savedQuote) => {
            if (returnTo === 'job') {
              navigate(`/tech/jobs/${selectedSrId}`);
            } else {
              setViewMode('preview');
              navigate(`/tech/quotations/${savedQuote.id}`);
            }
          }}
          onCancel={isNew ? () => navigate(backLink) : () => setViewMode('preview')}
        />
      )}

      {/* Complete & Invoice Modal */}
      {srDetail && (
        <CompleteAndInvoiceModal
          isOpen={completeInvoiceOpen}
          onClose={() => setCompleteInvoiceOpen(false)}
          serviceRequest={srDetail}
          initialQuotation={existingQuotation}
          onSuccess={(result: ServiceRequestCompletionResultDto) => {
            setCompleteInvoiceOpen(false);
            setCompletionResultModal(result);
          }}
        />
      )}

      {/* Completion Result Success Modal */}
      {completionResultModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-emerald-200">
            <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="text-center">
              <h2 className="text-lg font-black text-slate-900">Job Complete & Invoiced!</h2>
              <p className="text-xs text-slate-500 mt-1">
                Job #{srDetail?.referenceCode} has been finalized and tax invoice{' '}
                <strong className="text-slate-900">#{completionResultModal.invoice.invoiceNumber}</strong> generated.
              </p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 space-y-1.5 text-xs text-emerald-950">
              <div className="flex justify-between font-mono">
                <span>Invoice Total:</span>
                <span className="font-bold">{completionResultModal.invoice.totalAmountAed.toFixed(2)} AED</span>
              </div>
              <div className="flex justify-between font-mono text-[11px] text-emerald-700">
                <span>Payment Terms:</span>
                <span>{completionResultModal.invoice.paymentTerms}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(`/tech/invoices/${completionResultModal.invoice.id}`)}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                View Invoice
              </button>
              <button
                type="button"
                onClick={() => navigate('/tech/jobs')}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Back to Jobs
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TechnicianQuotationEditor;
