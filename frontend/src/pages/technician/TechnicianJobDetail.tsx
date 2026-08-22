import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  useServiceRequestDetail,
  useServiceRequestActivities,
  useRecordDiagnosis,
  useStartWork,
} from '../../features/servicerequests/hooks/useServiceRequests';
import { useQuotations } from '../../features/quotations/hooks/useQuotations';
import { useInvoices } from '../../features/invoices/hooks/useInvoices';
import { invoiceService } from '../../services/invoiceService';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import {
  ChevronLeft,
  Building,
  CheckCircle2,
  Stethoscope,
  Plus,
  Receipt,
  Zap,
  Play,
  Download,
  Loader2,
  ShieldAlert,
  MapPin,
  Phone,
  AlertCircle,
} from 'lucide-react';
import {
  formatPersistedTimestamp,
} from '../../utils/dateUtils';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { ServiceRequestHistoryCard } from '../../components/common/ServiceRequestHistoryCard';
import { JobSparePartsSection } from '../../components/technician/JobSparePartsSection';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import { CommercialTraceabilityChain } from '../../components/common/CommercialTraceabilityChain';
import { CompleteAndInvoiceModal } from '../../components/technician/CompleteAndInvoiceModal';
import { isQuickFixJob } from '../../utils/quickFixUtils';
import { useToastStore } from '../../store/useToastStore';
import { ServiceRequestCompletionResultDto } from '../../types/serviceRequest.types';

export function TechnicianJobDetail() {
  const { id } = useParams<{ id: string }>();
  const jobId = Number(id);
  const { addToast } = useToastStore();

  const { data: job, isLoading, isError } = useServiceRequestDetail(jobId);
  const { data: activities } = useServiceRequestActivities(jobId);
  const recordDiagnosisMutation = useRecordDiagnosis();
  const startWorkMutation = useStartWork();
  const { data: allQuotations } = useQuotations();
  const { data: allInvoices } = useInvoices();

  // Diagnosis Modal State
  const [diagnosisOpen, setDiagnosisOpen] = useState(false);
  const [diagnosticFindings, setDiagnosticFindings] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [recommendedScope, setRecommendedScope] = useState('');

  // Complete & Invoice Progressive Modal State
  const [completeInvoiceOpen, setCompleteInvoiceOpen] = useState(false);

  // Success Result State for Post-Completion Popup
  const [resultData, setResultData] = useState<ServiceRequestCompletionResultDto | null>(null);

  // Memoize linked documents
  const linkedQuotations = useMemo(
    () => allQuotations?.filter((q) => q.serviceRequestId === jobId) || [],
    [allQuotations, jobId]
  );
  const linkedInvoices = useMemo(
    () => allInvoices?.filter((inv) => inv.serviceRequestId === jobId) || [],
    [allInvoices, jobId]
  );
  const primaryQuotation = linkedQuotations.length > 0 ? linkedQuotations[0] : null;
  const primaryInvoice = linkedInvoices.length > 0 ? linkedInvoices[0] : null;

  // Identify any active Admin Overrides on this job
  const overrideActivities = (activities || []).filter(
    (a) => a.isOverride || (a.action && a.action.toUpperCase().includes('ADMIN OVERRIDE'))
  );
  const latestOverride = overrideActivities.length > 0 ? overrideActivities[0] : null;

  // Prerequisites check
  const isCompleted =
    String(job?.status).toLowerCase() === 'completed' ||
    String(job?.status) === '6' ||
    String(job?.status) === '4' ||
    Boolean(primaryInvoice);

  const isInProgress =
    String(job?.status).toLowerCase() === 'inprogress' ||
    String(job?.status).toLowerCase() === 'inrepair' ||
    String(job?.status).toLowerCase() === 'indiagnosis' ||
    String(job?.status) === '2' ||
    String(job?.status) === '3' ||
    (job?.status !== 'Pending' && job?.status !== 'PendingReview' && job?.status !== 0 && job?.status !== 1);

  const hasDiagnosis = Boolean(job?.diagnosticFindings);
  const hasScope = Boolean(job?.recommendedScope);
  const canComplete = isInProgress && hasDiagnosis && hasScope;

  const handleSaveDiagnosis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosticFindings.trim() || !recommendedScope.trim()) {
      addToast({
        type: 'error',
        title: 'Required Fields Missing',
        description: 'Please provide both root cause findings and recommended scope.',
      });
      return;
    }
    try {
      await recordDiagnosisMutation.mutateAsync({
        id: jobId,
        data: {
          diagnosticFindings: diagnosticFindings.trim(),
          estimatedLaborHours: estimatedHours ? Number(estimatedHours) : 1.0,
          recommendedScope: recommendedScope.trim(),
        },
      });
      setDiagnosisOpen(false);
      addToast({
        type: 'success',
        title: 'Diagnosis Recorded',
        description: 'Diagnostic findings and recommended scope updated successfully.',
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Failed to Save',
        description: 'Could not record diagnostics.',
      });
    }
  };

  const handleDownloadPdf = async (invoiceId: number, invNumber: string) => {
    try {
      addToast({ type: 'info', title: 'Generating PDF', description: 'Rendering official tax invoice document...' });
      const blob = await invoiceService.downloadPdf(invoiceId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `TaxInvoice-${invNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast({ type: 'error', title: 'PDF Error', description: 'Failed to download tax invoice PDF.' });
    }
  };

  const handleWhatsAppCustomer = async (res: ServiceRequestCompletionResultDto) => {
    try {
      const resp = await invoiceService.getWhatsAppUrl(res.invoice.id);
      if (resp?.whatsAppUrl) {
        window.open(resp.whatsAppUrl, '_blank');
      } else {
        addToast({ type: 'warning', title: 'Phone Missing', description: 'Customer WhatsApp number is not available.' });
      }
    } catch {
      addToast({ type: 'warning', title: 'Phone Missing', description: 'Customer WhatsApp number is not available.' });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-[#df9f4b]" />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800">Job Not Found</h2>
        <p className="text-slate-500 text-xs mt-1">The requested service work order could not be loaded.</p>
        <Link
          to="/tech/jobs"
          className="inline-block mt-4 px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl"
        >
          Back to Assigned Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 max-w-5xl mx-auto font-sans pb-24 sm:pb-12">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Field Operations', path: '/tech/jobs' },
          { label: 'Assigned Jobs', path: '/tech/jobs' },
          { label: job.referenceCode || `Job #${jobId}` },
        ]}
      />

      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <Link
            to="/tech/jobs"
            className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors shrink-0"
            title="Back to Assigned Jobs"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                {job.referenceCode}
              </span>
              {isQuickFixJob(job) && <QuickFixBadge size="xs" />}
              <PriorityBadge priority={job.priority} size="xs" />

              {/* Status Badge */}
              {isCompleted ? (
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-black uppercase tracking-wide">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
                  <span>Work Completed</span>
                </span>
              ) : isInProgress ? (
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-black uppercase tracking-wide">
                  <Zap className="h-3 w-3 text-brand-orange fill-current shrink-0" />
                  <span>Work in Progress</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold uppercase tracking-wide">
                  <span>Pending Start</span>
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 mt-1 truncate">
              {job.companyName || job.customerName}
            </h1>
          </div>
        </div>

        {/* Action Controls in Header (Desktop) */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          {isCompleted ? (
            primaryInvoice && (
              <Link
                to={`/tech/invoices/${primaryInvoice.id}`}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs inline-flex items-center space-x-1.5 transition-all shadow-xs"
              >
                <Receipt className="h-3.5 w-3.5" />
                <span>View Tax Invoice ({primaryInvoice.invoiceNumber})</span>
              </Link>
            )
          ) : !isInProgress ? (
            <button
              onClick={() => startWorkMutation.mutate(jobId)}
              disabled={startWorkMutation.isPending}
              className="px-4 py-2 rounded-lg bg-brand-orange hover:bg-[#c98b3c] text-white font-black text-xs inline-flex items-center justify-center space-x-1.5 transition-colors shadow-xs active:scale-98 disabled:opacity-50 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current shrink-0" />
              <span>{startWorkMutation.isPending ? 'Starting Work...' : 'START WORK'}</span>
            </button>
          ) : (
            <>
              <button
                onClick={() => {
                  setDiagnosticFindings(job.diagnosticFindings || '');
                  setEstimatedHours(job.estimatedLaborHours?.toString() || '');
                  setRecommendedScope(job.recommendedScope || '');
                  setDiagnosisOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs inline-flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Stethoscope className="h-3.5 w-3.5 text-purple-600 shrink-0" />
                <span>{job.diagnosedAt ? 'Update Diagnosis' : 'Log Diagnosis'}</span>
              </button>

              <button
                onClick={() => setCompleteInvoiceOpen(true)}
                disabled={!canComplete}
                title={!canComplete ? "Complete on-site diagnosis and recommended scope before invoicing" : undefined}
                className={`px-4 py-2 rounded-lg font-black text-xs inline-flex items-center space-x-1.5 transition-all shadow-xs shrink-0 whitespace-nowrap ${
                  canComplete
                    ? "bg-[#00875A] hover:bg-[#007048] text-white shadow-emerald-700/20 active:scale-98 cursor-pointer"
                    : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
                }`}
              >
                <Receipt className="h-3.5 w-3.5 text-white shrink-0" />
                <span>GENERATE FINAL INVOICE & COMPLETE JOB</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Commercial Traceability Chain Bar (Compact) */}
      <CommercialTraceabilityChain
        serviceRequestId={job.id}
        serviceRequestReference={job.referenceCode}
        serviceRequestStatus={job.status}
        customerName={job.customerName || job.contactPerson}
        companyName={job.companyName || job.businessName}
        quotationId={primaryQuotation?.id}
        quotationNumber={primaryQuotation?.quotationNumber}
        quotationStatus={primaryQuotation?.status}
        quotationTotalAed={primaryQuotation?.totalAmountAed}
        invoiceId={primaryInvoice?.id}
        invoiceNumber={primaryInvoice?.invoiceNumber}
        invoiceStatus={primaryInvoice?.status}
        invoiceTotalAed={primaryInvoice?.totalAmountAed}
        amountPaidAed={primaryInvoice?.amountPaidAed}
        balanceDueAed={primaryInvoice?.balanceDueAed}
        isQuickFix={isQuickFixJob(job)}
        rolePrefix="tech"
      />

      {/* ADMIN OVERRIDE BANNER (If Admin Intervened) */}
      {latestOverride && (
        <div className="p-3.5 bg-amber-500/10 border border-amber-300 rounded-xl space-y-1 text-amber-950 text-xs">
          <div className="flex items-center space-x-2 font-bold">
            <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0" />
            <span>Administrative Workflow Update ({latestOverride.performedByUsername})</span>
            <span className="text-[10px] text-amber-800 ml-auto font-mono">
              {formatPersistedTimestamp(latestOverride.createdAt, true)}
            </span>
          </div>
          <p className="text-slate-800">{latestOverride.action}</p>
        </div>
      )}

      {/* Contextual Warning if Diagnosis is Missing (In Progress) */}
      {isInProgress && !canComplete && (
        <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs text-purple-900 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-purple-600 shrink-0" />
            <span>
              {!hasDiagnosis
                ? 'Record on-site diagnostic findings & recommended scope to unlock final invoice generation.'
                : 'Recommended scope required before final invoicing.'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setDiagnosticFindings(job.diagnosticFindings || '');
              setEstimatedHours(job.estimatedLaborHours?.toString() || '');
              setRecommendedScope(job.recommendedScope || '');
              setDiagnosisOpen(true);
            }}
            className="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-lg shrink-0 cursor-pointer"
          >
            Log Diagnosis Now
          </button>
        </div>
      )}

      {/* MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        
        {/* LEFT 2 COLS: Work Order Operational Content */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Customer & Location Card (Compact) */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Site & Contact Information
              </span>
              {job.customerPhone && (
                <div className="flex items-center space-x-2">
                  <a
                    href={`tel:${job.customerPhone}`}
                    className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center space-x-1 transition-colors"
                  >
                    <Phone className="h-3 w-3" />
                    <span>Call</span>
                  </a>
                  <a
                    href={`https://wa.me/${job.customerPhone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 px-1.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center space-x-1 transition-colors"
                  >
                    <WhatsAppIcon className="h-3 w-3" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-start space-x-2 text-slate-700">
                <Building className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 block">{job.businessName || job.companyName || 'Commercial Client'}</span>
                  <span className="text-slate-500 text-[11px]">{job.contactPerson || job.customerName}</span>
                </div>
              </div>

              <div className="flex items-start space-x-2 text-slate-700">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-slate-900 block">{job.serviceAddress || job.serviceLocation || 'Dubai, UAE'}</span>
                  {job.landmarkNotes && <span className="text-slate-500 text-[10px]">{job.landmarkNotes}</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Problem & Diagnostics Panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3.5">
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1">
                Reported Issue
              </span>
              <p className="text-xs text-slate-800 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed font-mono">
                {job.problemDescription || 'No problem description recorded.'}
              </p>
            </div>

            {/* Diagnostics Section */}
            <div className="space-y-2 pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <Stethoscope className="h-3.5 w-3.5 text-purple-600" />
                  <span>On-Site Diagnostics & Scope</span>
                </span>
                {job.diagnosedAt && (
                  <span className="text-[10px] text-purple-700 font-mono font-bold">
                    {formatPersistedTimestamp(job.diagnosedAt, true)}
                  </span>
                )}
              </div>

              {job.diagnosticFindings ? (
                <div className="p-3 bg-purple-50/50 border border-purple-100 rounded-xl space-y-2 text-xs">
                  <div>
                    <span className="font-bold text-purple-900 text-[10px] uppercase block">Findings:</span>
                    <p className="text-slate-800 bg-white p-2 rounded border border-purple-100 mt-0.5">
                      {job.diagnosticFindings}
                    </p>
                  </div>
                  <div>
                    <span className="font-bold text-purple-900 text-[10px] uppercase block">Recommended Scope:</span>
                    <p className="text-slate-800 bg-white p-2 rounded border border-purple-100 mt-0.5">
                      {job.recommendedScope}
                    </p>
                  </div>
                  {job.estimatedLaborHours && (
                    <div className="text-[11px] text-purple-900 font-medium">
                      Est. Labor: <strong className="font-bold">{job.estimatedLaborHours} Hours</strong>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400">
                  No on-site diagnosis recorded yet.
                </div>
              )}
            </div>
          </div>

          {/* Spare Parts Inventory Section */}
          <JobSparePartsSection job={job} isReadOnly={isCompleted} />

          {/* Activity Log */}
          <ServiceRequestHistoryCard serviceRequestId={jobId} />
        </div>

        {/* RIGHT COLUMN: Contextual Actions & Linked Documents */}
        <div className="space-y-4">
          
          {/* COMPLETED SUMMARY CARD (If Job Completed) */}
          {isCompleted && primaryInvoice ? (
            <div className="bg-emerald-950 text-white rounded-xl p-4 space-y-3 shadow-sm border border-emerald-800">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block">
                    Work Order Finalized
                  </span>
                  <span className="font-mono font-bold text-sm text-white">{primaryInvoice.invoiceNumber}</span>
                </div>
              </div>

              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs font-mono space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Grand Total:</span>
                  <span className="text-white font-bold">{primaryInvoice.totalAmountAed?.toFixed(2)} AED</span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>Amount Settled:</span>
                  <span className="font-bold">{primaryInvoice.amountPaidAed?.toFixed(2) || '0.00'} AED</span>
                </div>
                <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800">
                  <span>Balance Due:</span>
                  <span className={`font-bold ${(primaryInvoice.balanceDueAed ?? 0) > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
                    {(primaryInvoice.balanceDueAed ?? 0).toFixed(2)} AED
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <Link
                  to={`/tech/invoices/${primaryInvoice.id}`}
                  className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors shadow-xs"
                >
                  <Receipt className="h-4 w-4" />
                  <span>Open Invoice Workspace</span>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(primaryInvoice.id, primaryInvoice.invoiceNumber)}
                  className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors border border-slate-700"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Invoice PDF</span>
                </button>
              </div>
            </div>
          ) : (
            /* ACTIVE WORKFLOW ACTIONS (Only when not completed) */
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                Commercial Operations
              </span>

              <Link
                to={`/tech/quotations/new?serviceRequestId=${job.id}&returnTo=job`}
                className="w-full py-2.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors"
              >
                <Plus className="h-4 w-4 text-[#df9f4b]" />
                <span>Create Proposal / Pre-Bill</span>
              </Link>

              <Link
                to="/tech/quick-fix"
                className="w-full py-2.5 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors"
              >
                <Zap className="h-4 w-4 fill-current text-[#df9f4b]" />
                <span>Convert to Quick Fix Job</span>
              </Link>
            </div>
          )}

          {/* LINKED DOCUMENTS WIDGET */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-2.5">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
              Linked Documents ({linkedQuotations.length + linkedInvoices.length})
            </span>

            {linkedQuotations.length === 0 && linkedInvoices.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-1 font-medium">No quotations or invoices generated yet.</p>
            ) : (
              <div className="space-y-1.5">
                {linkedQuotations.map((q) => (
                  <Link
                    key={q.id}
                    to={`/tech/quotations/${q.id}`}
                    className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/80 hover:bg-amber-100 flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <span className="font-mono font-bold text-amber-950 block">{q.quotationNumber}</span>
                      <span className="text-[10px] text-amber-800">Proposal • {q.status}</span>
                    </div>
                    <span className="font-mono font-bold text-amber-900 text-xs">
                      {q.totalAmountAed?.toFixed(2)} AED
                    </span>
                  </Link>
                ))}

                {linkedInvoices.map((inv) => (
                  <Link
                    key={inv.id}
                    to={`/tech/invoices/${inv.id}`}
                    className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200/80 hover:bg-emerald-100 flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <span className="font-mono font-bold text-emerald-950 block">{inv.invoiceNumber}</span>
                      <span className="text-[10px] text-emerald-800">Tax Invoice • {inv.status}</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-900 text-xs">
                      {inv.totalAmountAed?.toFixed(2)} AED
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM EXECUTION BAR (< sm screens) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 p-3 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-lg">
        {isCompleted && primaryInvoice ? (
          <Link
            to={`/tech/invoices/${primaryInvoice.id}`}
            className="w-full py-3 px-4 rounded-xl bg-emerald-600 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-md active:scale-98"
          >
            <Receipt className="h-4 w-4" />
            <span>VIEW FINAL TAX INVOICE ({primaryInvoice.invoiceNumber})</span>
          </Link>
        ) : !isInProgress ? (
          <button
            onClick={() => startWorkMutation.mutate(jobId)}
            disabled={startWorkMutation.isPending}
            className="w-full py-3 px-4 rounded-xl bg-brand-orange text-white font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-md active:scale-98"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>START WORK ORDER</span>
          </button>
        ) : (
          <button
            onClick={() => setCompleteInvoiceOpen(true)}
            disabled={!canComplete}
            className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-md active:scale-98 ${
              canComplete
                ? 'bg-[#00875A] text-white'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Receipt className="h-4 w-4" />
            <span>GENERATE FINAL INVOICE & COMPLETE JOB</span>
          </button>
        )}
      </div>

      {/* DIAGNOSIS MODAL */}
      {diagnosisOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl text-slate-900 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="h-8 w-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                  <Stethoscope className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">Record On-Site Diagnosis</h3>
                  <span className="text-[11px] text-slate-500 font-mono">{job.referenceCode}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDiagnosisOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1 rounded"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveDiagnosis} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                  Root Cause Findings *
                </label>
                <textarea
                  required
                  rows={3}
                  value={diagnosticFindings}
                  onChange={(e) => setDiagnosticFindings(e.target.value)}
                  placeholder="Describe technical faults discovered during physical inspection..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-xs focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                  Recommended Scope of Work *
                </label>
                <textarea
                  required
                  rows={2}
                  value={recommendedScope}
                  onChange={(e) => setRecommendedScope(e.target.value)}
                  placeholder="Parts replacement, technical calibration, testing requirements..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-xs focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                  Estimated Labor Hours
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(e.target.value)}
                  placeholder="e.g. 2.5"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-xs font-mono focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDiagnosisOpen(false)}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={recordDiagnosisMutation.isPending}
                  className="px-4 py-2 rounded-lg bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs inline-flex items-center space-x-1.5 cursor-pointer shadow-xs"
                >
                  {recordDiagnosisMutation.isPending ? 'Saving...' : 'Save Diagnosis'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROGRESSIVE COMPLETE AND INVOICE MODAL */}
      <CompleteAndInvoiceModal
        isOpen={completeInvoiceOpen}
        onClose={() => setCompleteInvoiceOpen(false)}
        serviceRequest={job}
        initialQuotation={primaryQuotation}
        linkedQuotations={linkedQuotations}
        onSuccess={(result) => setResultData(result)}
      />

      {/* SUCCESS / COMPLETION POPUP MODAL (Quick Fix Style) */}
      {resultData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs font-sans animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-center">
            <div className="h-14 w-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <div>
              <h3 className="text-base font-black text-slate-900">
                Service Job Completed Successfully
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Final tax invoice generated and work order archived.
              </p>
            </div>

            {/* Details Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-left space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Service Ticket:</span>
                <span className="font-mono font-bold text-slate-900">
                  {resultData.serviceRequest.referenceCode}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Final Invoice Number:</span>
                <span className="font-mono font-bold text-emerald-700">
                  {resultData.invoice.invoiceNumber}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Grand Total:</span>
                <span className="font-mono font-black text-slate-900 text-sm">
                  {resultData.invoice.totalAmountAed?.toFixed(2)} AED
                </span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-slate-200/60">
                <span className="text-slate-500 font-medium">Settlement:</span>
                <span className="font-mono font-bold text-slate-800">
                  {(resultData.invoice.amountPaidAed || 0).toFixed(2)} AED Paid (Balance: {(resultData.invoice.balanceDueAed || 0).toFixed(2)} AED)
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  handleDownloadPdf(resultData.invoice.id, resultData.invoice.invoiceNumber)
                }
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download Official Invoice PDF</span>
              </button>

              <button
                type="button"
                onClick={() => handleWhatsAppCustomer(resultData)}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors cursor-pointer"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp Customer Receipt</span>
              </button>

              <button
                type="button"
                onClick={() => setResultData(null)}
                className="w-full py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
              >
                Close & View Job
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
