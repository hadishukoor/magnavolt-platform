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
  Phone,
  AlertCircle,
  MapPin,
  Navigation,
  FileText,
  ChevronDown,
  ChevronUp,
  Pencil,
} from 'lucide-react';
import {
  formatPersistedTimestamp,
} from '../../utils/dateUtils';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { ServiceRequestHistoryCard } from '../../components/common/ServiceRequestHistoryCard';
import { JobSparePartsSection } from '../../components/technician/JobSparePartsSection';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { ServiceRequestJobInfoCard } from '../../components/common/ServiceRequestJobInfoCard';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import { CommercialTraceabilityChain } from '../../components/common/CommercialTraceabilityChain';
import { CompleteAndInvoiceModal } from '../../components/technician/CompleteAndInvoiceModal';
import { FinalizedSummaryCard } from '../../components/technician/FinalizedSummaryCard';
import { isQuickFixJob } from '../../utils/quickFixUtils';
import { useToastStore } from '../../store/useToastStore';
import { ServiceRequestCompletionResultDto } from '../../types/serviceRequest.types';
import {
  isServiceRequestCompleted,
  isServiceRequestInProgress,
  isServiceRequestQuoted,
  getServiceRequestStatusBadgeConfig,
} from '../../utils/serviceRequestStatusUtils';
import {
  getQuotationStatusLabel,
  getQuotationStatusShortLabel,
  getQuotationBannerInfo,
  isQuotationActive,
} from '../../utils/quotationStatusUtils';
import { resolveNavigationUrl } from '../../utils/locationUtils';

export function TechnicianJobDetail() {
  const { id } = useParams<{ id: string }>();
  const jobId = Number(id);
  const { addToast } = useToastStore();

  const [diagnosisOpen, setDiagnosisOpen] = useState(false);
  const [completeInvoiceOpen, setCompleteInvoiceOpen] = useState(false);
  const [diagnosticFindings, setDiagnosticFindings] = useState('');
  const [recommendedScope, setRecommendedScope] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');

  // Queries
  const { data: job, isLoading, isError } = useServiceRequestDetail(jobId);
  const { data: activities = [] } = useServiceRequestActivities(jobId);
  const { data: allQuotations } = useQuotations();
  const { data: allInvoices } = useInvoices();

  // Mutations
  const recordDiagnosisMutation = useRecordDiagnosis();
  const startWorkMutation = useStartWork();

  // Success Result State for Post-Completion Popup
  const [resultData, setResultData] = useState<ServiceRequestCompletionResultDto | null>(null);

  // Derived linked commercial entities
  const linkedQuotations = useMemo(
    () => (allQuotations?.filter((q) => q.serviceRequestId === jobId) || []).sort((a, b) => b.id - a.id),
    [allQuotations, jobId]
  );
  const activeQuotation = useMemo(() => {
    if (linkedQuotations.length === 0) return null;
    return (
      linkedQuotations.find((q) => isQuotationActive(q.status)) || linkedQuotations[0]
    );
  }, [linkedQuotations]);

  const supersededRevisions = useMemo(() => {
    if (!activeQuotation) return [];
    return linkedQuotations.filter((q) => q.id !== activeQuotation.id);
  }, [linkedQuotations, activeQuotation]);

  const linkedInvoices = useMemo(
    () => (allInvoices?.filter((inv) => inv.serviceRequestId === jobId) || []).sort((a, b) => b.id - a.id),
    [allInvoices, jobId]
  );
  const primaryQuotation = activeQuotation;
  const primaryInvoice = linkedInvoices.length > 0 ? linkedInvoices[0] : null;
  const [showRevisionHistory, setShowRevisionHistory] = useState(false);

  // Identify any active Admin Overrides on this job
  const overrideActivities = (activities || []).filter(
    (a) => a.isOverride || (a.action && a.action.toUpperCase().includes('ADMIN OVERRIDE'))
  );
  const latestOverride = overrideActivities.length > 0 ? overrideActivities[0] : null;

  // Authoritative status evaluation (via centralized serviceRequestStatusUtils & quotationStatusUtils)
  const isCompleted = isServiceRequestCompleted(job?.status);
  const isQuickFix = Boolean(job && isQuickFixJob(job));
  const hasDiagnosis = Boolean(job?.diagnosticFindings && job.diagnosticFindings.trim().length > 0);
  const isInProgress = isServiceRequestInProgress(job?.status) || isServiceRequestQuoted(job?.status) || hasDiagnosis;
  const hasScope = Boolean(job?.recommendedScope && job.recommendedScope.trim().length > 0);
  const hasActiveQuotation = Boolean(
    activeQuotation && isQuotationActive(activeQuotation.status)
  );
  const canComplete = isQuickFix
    ? (isInProgress && hasDiagnosis && hasScope)
    : (isInProgress && hasDiagnosis && hasScope && hasActiveQuotation);
  const isJobStarted = isServiceRequestInProgress(job?.status);
  const isQuotationEligible = isJobStarted && hasDiagnosis && !isQuickFix;

  // Navigation URL using centralized strict 4-tier resolver
  const navUrl = useMemo(() => {
    if (!job) return null;
    return resolveNavigationUrl({
      mapUrl: job.mapUrl,
      latitude: job.latitude,
      longitude: job.longitude,
      serviceAddress: job.serviceAddress || job.serviceLocation,
      locationArea: job.locationArea,
      locationName: job.locationName,
    });
  }, [job]);

  const handleOpenDiagnosisModal = () => {
    setDiagnosticFindings(job?.diagnosticFindings || '');
    setEstimatedHours(job?.estimatedLaborHours?.toString() || '');
    setRecommendedScope(job?.recommendedScope || '');
    setDiagnosisOpen(true);
  };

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
        title: hasDiagnosis ? 'Diagnosis Updated' : 'Diagnosis Recorded',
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
        <Loader2 className="h-8 w-8 animate-spin text-[#E09C47]" />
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

  const customerPhoneClean = job.customerPhone ? job.customerPhone.replace(/[^0-9+]/g, '') : null;
  const whatsAppPhoneClean = job.customerPhone ? job.customerPhone.replace(/[^0-9]/g, '') : null;
  const displayAddress = job.serviceAddress || job.serviceLocation || job.locationArea || 'Dubai, United Arab Emirates';

  return (
    <div className="space-y-3 sm:space-y-4 max-w-5xl mx-auto font-sans pb-44 sm:pb-40 md:pb-12">
      {/* 5. Desktop Breadcrumbs vs Mobile Simplified Header */}
      <div className="hidden md:block">
        <Breadcrumbs
          items={[
            { label: 'Field Operations', path: '/tech/jobs' },
            { label: 'Assigned Jobs', path: '/tech/jobs' },
            { label: job.referenceCode || `Job #${jobId}` },
          ]}
        />
      </div>

      {/* Mobile-Only Simplified Back Bar */}
      <div className="flex md:hidden items-center justify-between py-0.5">
        <Link
          to="/tech/jobs"
          className="inline-flex items-center space-x-1 text-xs font-bold text-slate-600 hover:text-slate-900 active:scale-95 transition-all"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to Jobs</span>
        </Link>
        <span className="font-mono text-xs font-bold text-slate-500">
          {job.referenceCode}
        </span>
      </div>

      {/* 1. HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <Link
            to="/tech/jobs"
            className="hidden md:flex p-2 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors shrink-0"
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

              {/* Authoritative Status Badge */}
              {(() => {
                const badge = getServiceRequestStatusBadgeConfig(job.status, hasDiagnosis);
                return (
                  <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wide border ${badge.badgeClass}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${badge.dotClass} shrink-0`} />
                    <span>{badge.label}</span>
                  </span>
                );
              })()}
            </div>
            <h1 className="text-base sm:text-xl font-bold text-slate-900 mt-1 truncate">
              {job.businessName || job.companyName || job.customerName}
            </h1>
          </div>
        </div>

        {/* Action Controls in Header (Desktop md:flex) */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {isCompleted ? (
            primaryInvoice && (
              <Link
                to={{
                  pathname: `/tech/invoices/${primaryInvoice.id}`,
                  search: `?returnTo=job&serviceRequestId=${jobId}`,
                }}
                state={{
                  from: `/tech/jobs/${jobId}`,
                  serviceRequestId: jobId,
                  serviceRequestReference: job.referenceCode,
                  originLabel: 'Back to Job Details',
                }}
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
              className="px-4 py-2 rounded-lg bg-brand-orange hover:opacity-90 text-white font-black text-xs inline-flex items-center justify-center space-x-1.5 transition-opacity duration-200 shadow-xs active:scale-98 disabled:opacity-50 cursor-pointer border-none"
            >
              <Play className="h-4 w-4 fill-current shrink-0" />
              <span>{startWorkMutation.isPending ? 'Starting Work...' : 'START WORK'}</span>
            </button>
          ) : (
            <>
              <button
                onClick={handleOpenDiagnosisModal}
                className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs inline-flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Stethoscope className="h-3.5 w-3.5 text-purple-600 shrink-0" />
                <span>{hasDiagnosis ? 'Update Diagnosis' : 'Log Diagnosis'}</span>
              </button>

              {canComplete && (
                isQuickFix ? (
                  <Link
                    to={`/tech/quick-fix?sourceServiceRequestId=${job.id}`}
                    className="px-4 py-2 rounded-lg font-black text-xs inline-flex items-center space-x-1.5 transition-all shadow-xs shrink-0 whitespace-nowrap bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-700/20 active:scale-98"
                  >
                    <Receipt className="h-3.5 w-3.5 text-white shrink-0" />
                    <span>PROCEED TO QUICK FIX SETTLEMENT ➔</span>
                  </Link>
                ) : (
                  <button
                    onClick={() => setCompleteInvoiceOpen(true)}
                    className="px-4 py-2 rounded-lg font-black text-xs inline-flex items-center space-x-1.5 transition-all shadow-xs shrink-0 whitespace-nowrap bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-700/20 active:scale-98 cursor-pointer"
                  >
                    <Receipt className="h-3.5 w-3.5 text-white shrink-0" />
                    <span>GENERATE FINAL INVOICE & COMPLETE JOB</span>
                  </button>
                )
              )}
            </>
          )}
        </div>
      </div>

      {/* 3. Commercial Traceability Chain Bar */}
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
        <div className="p-3 bg-orange-50/70 border border-orange-200 rounded-xl space-y-1 text-orange-950 text-xs">
          <div className="flex items-center space-x-2 font-bold">
            <ShieldAlert className="h-4 w-4 text-brand-orange shrink-0" />
            <span>Administrative Workflow Update ({latestOverride.performedByUsername})</span>
            <span className="text-[10px] text-orange-800 ml-auto font-mono">
              {formatPersistedTimestamp(latestOverride.createdAt, true)}
            </span>
          </div>
          <p className="text-slate-800">{latestOverride.action}</p>
        </div>
      )}

      {/* Contextual Guidance Banner */}
      {isInProgress && !isCompleted && (
        !hasDiagnosis ? (
          <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs text-purple-800 flex items-center space-x-2.5">
            <AlertCircle className="h-4 w-4 text-purple-600 shrink-0" />
            <span className="font-medium">
              Record on-site diagnostic findings & recommended scope to proceed with quotation or repair.
            </span>
          </div>
        ) : !isQuickFix && !activeQuotation ? (
          <div className="p-3 rounded-xl bg-orange-50/70 border border-orange-200/90 text-xs text-orange-950 flex items-center space-x-2.5">
            <AlertCircle className="h-4 w-4 text-brand-orange shrink-0" />
            <span className="font-medium">
              Diagnosis completed. Create a service quotation before executing field repairs and final tax invoicing.
            </span>
          </div>
        ) : !isQuickFix && activeQuotation && !hasActiveQuotation ? (() => {
          const banner = getQuotationBannerInfo(activeQuotation.quotationNumber, activeQuotation.status);
          return (
            <div className={`p-3 rounded-xl border text-xs flex items-center space-x-2.5 ${banner.bannerClass}`}>
              <AlertCircle className={`h-4 w-4 shrink-0 ${banner.iconColor}`} />
              <span className="font-medium">
                {banner.message}
              </span>
            </div>
          );
        })() : null
      )}

      {/* 4. MAIN CONTENT GRID (Tightened Vertical Spacing) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
        
        {/* LEFT 2 COLS: Work Order Operational Content */}
        <div className="lg:col-span-2 space-y-3 sm:space-y-4">
          
          {/* HIGH PRIORITY 1: STRUCTURED JOB INFORMATION & REPORTED PROBLEM */}
          <ServiceRequestJobInfoCard
            request={job}
            title="Job Ticket & Equipment Details"
            showLocation={false}
            showSchedule={false}
          />

          {/* HIGH PRIORITY 2: ON-SITE DIAGNOSTICS & SCOPE CARD */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-2xs space-y-3">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] sm:text-xs font-black text-slate-500 uppercase tracking-wider flex items-center space-x-1.5 min-w-0">
                  <Stethoscope className="h-3.5 w-3.5 text-purple-600 shrink-0" />
                  <span className="truncate">On-Site Diagnostics & Scope</span>
                </span>

                <div className="flex items-center space-x-2 shrink-0">
                  {job.diagnosedAt && (
                    <span className="text-[10px] text-purple-700 font-mono font-bold">
                      {formatPersistedTimestamp(job.diagnosedAt, true)}
                    </span>
                  )}
                  {isInProgress && !isCompleted && hasDiagnosis && (
                    <button
                      type="button"
                      onClick={handleOpenDiagnosisModal}
                      className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg border border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 active:scale-95 transition-all shadow-2xs cursor-pointer"
                      aria-label="Edit diagnosis"
                      title="Edit diagnosis"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {job.diagnosticFindings ? (
                <div className="p-3.5 bg-purple-50/40 border border-purple-100 rounded-xl space-y-3 text-xs">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-purple-700/80 block mb-1">
                      Findings
                    </span>
                    <p className="text-sm text-slate-800 leading-relaxed mt-1 bg-slate-50/50 p-2 rounded-md font-sans">
                      {job.diagnosticFindings}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-purple-700/80 block mb-1">
                      Recommended Scope
                    </span>
                    <p className="text-sm text-slate-800 leading-relaxed mt-1 bg-slate-50/50 p-2 rounded-md font-sans">
                      {job.recommendedScope}
                    </p>
                  </div>
                  {job.estimatedLaborHours && (
                    <div className="flex items-center space-x-2 pt-0.5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-purple-700/80">
                        Est. Labor:
                      </span>
                      <span className="text-sm font-bold text-slate-900 font-sans">
                        {job.estimatedLaborHours} Hours
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400 space-y-2">
                  <p>No on-site diagnosis recorded yet.</p>
                  {isInProgress && !isCompleted && (
                    <button
                      type="button"
                      onClick={handleOpenDiagnosisModal}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-700 hover:bg-purple-100 transition-colors cursor-pointer"
                    >
                      <Stethoscope className="h-3.5 w-3.5" />
                      <span>Record Diagnosis Now</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 2. UNIFIED "SITE & ACCESS DETAILS" CARD WITH 3-COLUMN ACTION GRID */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
            {/* Header Banner */}
            <div className="bg-slate-50/80 px-3.5 sm:px-4 py-2 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1 rounded bg-orange-50 text-brand-orange">
                  <MapPin className="h-3.5 w-3.5" />
                </div>
                <h4 className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                  Site & Access Details
                </h4>
              </div>

              {/* Soft Pill Audit Badge */}
              {job.creationSource && (
                <div
                  data-testid="creation-source-badge"
                  className="inline-flex items-center bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide"
                >
                  {job.creationSource === 'TechnicianPortal' ? (
                    <>
                      <Zap className="w-3 h-3 mr-1 text-slate-500 fill-current" />
                      <span>Field Tech Intake{job.createdByName ? ` (${job.createdByName})` : ''}</span>
                    </>
                  ) : (
                    <>
                      <Building className="w-3 h-3 mr-1 text-slate-500" />
                      <span>Admin Dispatch{job.createdByName ? ` (${job.createdByName})` : ''}</span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Card Body */}
            <div className="p-3.5 sm:p-4 space-y-2.5">
              {/* Customer / Client */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                  Customer / Client
                </span>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                  {job.businessName || job.companyName || 'Commercial Client'}
                </h3>
                {(job.contactPerson || job.customerName) && (
                  <p className="text-xs text-slate-600 mt-0.5">
                    Contact: <span className="font-semibold text-slate-800">{job.contactPerson || job.customerName}</span>
                  </p>
                )}
              </div>

              {/* Location & Address */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                  Site Location
                </span>
                {job.locationName && (
                  <h4 className="text-xs font-bold text-slate-900 mb-0.5">
                    {job.locationName}
                  </h4>
                )}
                <p className="text-xs font-medium text-slate-700 leading-relaxed">
                  {displayAddress}
                </p>
                {job.locationArea && job.locationArea !== job.serviceAddress && (
                  <span className="inline-block mt-1 text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                    Area: {job.locationArea}
                  </span>
                )}
              </div>

              {/* Landmark / Access Instructions */}
              {job.landmarkNotes && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Access / Landmark Instructions
                  </span>
                  <p className="text-xs text-slate-900 leading-relaxed font-sans">{job.landmarkNotes}</p>
                </div>
              )}

              {/* 2. COMPACT SIDE-BY-SIDE 3-COLUMN ACTION GRID */}
              <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-100 w-full">
                {/* 1: Call Client */}
                {customerPhoneClean ? (
                  <a
                    href={`tel:${customerPhoneClean}`}
                    className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 hover:text-slate-900 shadow-2xs text-xs font-bold transition-all duration-200 active:scale-95 text-center"
                    title={`Call ${job.customerPhone}`}
                  >
                    <Phone className="h-4 w-4 text-blue-600 mb-0.5" />
                    <span className="text-[11px] font-bold">Call</span>
                  </a>
                ) : (
                  <button
                    disabled
                    className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-400 shadow-2xs text-xs font-medium cursor-not-allowed opacity-60 text-center"
                  >
                    <Phone className="h-4 w-4 text-slate-300 mb-0.5" />
                    <span className="text-[11px]">No Phone</span>
                  </button>
                )}

                {/* 2: WhatsApp */}
                {whatsAppPhoneClean ? (
                  <a
                    href={`https://wa.me/${whatsAppPhoneClean}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 hover:text-slate-900 shadow-2xs text-xs font-bold transition-all duration-200 active:scale-95 text-center"
                    title="Send WhatsApp Message"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-[#25D366] mb-0.5" />
                    <span className="text-[11px] font-bold">WhatsApp</span>
                  </a>
                ) : (
                  <button
                    disabled
                    className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-400 shadow-2xs text-xs font-medium cursor-not-allowed opacity-60 text-center"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-slate-300 mb-0.5" />
                    <span className="text-[11px]">No App</span>
                  </button>
                )}

                {/* 3: Google Maps Navigation */}
                {navUrl ? (
                  <a
                    href={navUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="navigate-button"
                    className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 hover:text-slate-900 shadow-2xs text-xs font-bold transition-all duration-200 active:scale-95 text-center"
                    title="Open in Google Maps & Navigate"
                  >
                    <Navigation className="h-4 w-4 text-brand-orange mb-0.5" />
                    <span className="text-[11px] font-bold">Navigate</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-400 shadow-2xs text-xs font-medium cursor-not-allowed opacity-60 text-center"
                    title="Location map not available"
                  >
                    <Navigation className="h-4 w-4 text-slate-300 mb-0.5" />
                    <span className="text-[11px]">No Map</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Spare Parts Inventory Section */}
          <JobSparePartsSection job={job} isReadOnly={isCompleted} />

          {/* Activity Log */}
          <ServiceRequestHistoryCard serviceRequestId={jobId} />
        </div>

        {/* RIGHT COLUMN: Contextual Actions & Linked Documents */}
        <div className="space-y-3 sm:space-y-4">
          
          {/* COMPLETED SUMMARY CARD (If Job Completed) */}
          {isCompleted && primaryInvoice ? (
            <FinalizedSummaryCard
              invoice={primaryInvoice}
              onDownloadPdf={handleDownloadPdf}
            />
          ) : (
            /* ACTIVE WORKFLOW ACTIONS (Only when not completed) */
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-2xs space-y-2.5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                Commercial Operations
              </span>

              {activeQuotation ? (
                <Link
                  to={`/tech/quotations/${activeQuotation.id}`}
                  className="w-full py-2 px-3 rounded-lg bg-brand-orange hover:opacity-90 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-opacity duration-200 border-none shadow-xs cursor-pointer active:scale-98"
                >
                  <FileText className="h-4 w-4 text-white" />
                  <span>
                    View / Revise Quotation ({activeQuotation.quotationNumber})
                    {supersededRevisions.length > 0 ? ` [v${supersededRevisions.length + 1}]` : ''}
                  </span>
                </Link>
              ) : isQuotationEligible ? (
                <Link
                  to={`/tech/quotations/new?serviceRequestId=${job.id}&returnTo=job`}
                  className="hidden md:flex w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 hover:border-slate-300 text-slate-800 border border-slate-200 font-bold text-xs items-center justify-center space-x-1.5 transition-all duration-200"
                >
                  <Plus className="h-4 w-4 text-brand-orange" />
                  <span>Create Service Quotation</span>
                </Link>
              ) : (
                <div
                  className="hidden md:flex w-full py-2 px-3 rounded-lg bg-slate-50 border border-dashed border-slate-200 text-slate-400 font-medium text-[11px] items-center justify-center space-x-1.5 cursor-not-allowed select-none"
                  title="Quotation available after Start Work & Diagnosis"
                >
                  <AlertCircle className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>Quotation available after Start Work & Diagnosis</span>
                </div>
              )}

              {!isQuickFix && (
                <Link
                  to={`/tech/quick-fix?sourceServiceRequestId=${job.id}`}
                  className="w-full py-2 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-slate-700 border border-slate-200 font-bold text-xs flex items-center justify-center space-x-1.5 transition-all duration-200"
                >
                  <Zap className="h-4 w-4 fill-current text-brand-orange" />
                  <span>Convert to Quick Fix Job</span>
                </Link>
              )}
            </div>
          )}

          {/* LINKED DOCUMENTS WIDGET */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-2xs space-y-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
              Linked Documents ({(activeQuotation ? 1 : 0) + linkedInvoices.length})
            </span>

            {linkedQuotations.length === 0 && linkedInvoices.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-1 font-medium">No quotations or invoices generated yet.</p>
            ) : (
              <div className="space-y-2">
                {/* Active Service Quotation */}
                {activeQuotation && (
                  <div>
                    <Link
                      to={{
                        pathname: `/tech/quotations/${activeQuotation.id}`,
                        search: `?returnTo=job&serviceRequestId=${jobId}`,
                      }}
                      state={{
                        from: `/tech/jobs/${jobId}`,
                        serviceRequestId: jobId,
                        serviceRequestReference: job.referenceCode,
                        originLabel: 'Back to Job Details',
                      }}
                      className="p-2.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 flex items-center justify-between text-xs transition-all duration-200 shadow-2xs group"
                    >
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-mono font-bold text-slate-900 block group-hover:text-brand-orange transition-colors">
                            {activeQuotation.quotationNumber}
                          </span>
                          {supersededRevisions.length > 0 && (
                            <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 font-mono text-[9px] font-black border border-slate-200">
                              REV {supersededRevisions.length}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500 font-medium">
                          Service Quotation • {getQuotationStatusLabel(activeQuotation.status)}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-slate-900 text-xs">
                        {activeQuotation.totalAmountAed?.toFixed(2)} AED
                      </span>
                    </Link>

                    {/* Superseded Revisions Accordion */}
                    {supersededRevisions.length > 0 && (
                      <div className="pt-1 pl-1">
                        <button
                          type="button"
                          onClick={() => setShowRevisionHistory(!showRevisionHistory)}
                          className="text-[10px] font-bold text-slate-500 hover:text-slate-800 flex items-center space-x-1 cursor-pointer py-0.5 transition-colors"
                        >
                          <span>Revision History ({supersededRevisions.length})</span>
                          {showRevisionHistory ? (
                            <ChevronUp className="h-2.5 w-2.5 text-slate-500" />
                          ) : (
                            <ChevronDown className="h-2.5 w-2.5 text-slate-500" />
                          )}
                        </button>

                        {showRevisionHistory && (
                          <div className="mt-1 pl-2 border-l-2 border-slate-200 space-y-1">
                            {supersededRevisions.map((rev) => (
                              <Link
                                key={rev.id}
                                to={{
                                  pathname: `/tech/quotations/${rev.id}`,
                                  search: `?returnTo=job&serviceRequestId=${jobId}`,
                                }}
                                state={{
                                  from: `/tech/jobs/${jobId}`,
                                  serviceRequestId: jobId,
                                  serviceRequestReference: job.referenceCode,
                                  originLabel: 'Back to Job Details',
                                }}
                                className="p-1.5 rounded bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-slate-100 flex items-center justify-between text-[11px] transition-all duration-200"
                              >
                                <div>
                                  <span className="font-mono text-slate-700 font-medium block">
                                    {rev.quotationNumber}
                                  </span>
                                  <span className="text-[9px] text-slate-400 font-mono">
                                    {rev.totalAmountAed?.toFixed(2)} AED
                                  </span>
                                </div>
                                <span className="text-[9px] uppercase font-bold text-slate-500 bg-slate-200 px-1 py-0.5 rounded">
                                  Superseded
                                </span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* LinkedInvoices */}
                {linkedInvoices.map((inv) => (
                  <Link
                    key={inv.id}
                    to={{
                      pathname: `/tech/invoices/${inv.id}`,
                      search: `?returnTo=job&serviceRequestId=${jobId}`,
                    }}
                    state={{
                      from: `/tech/jobs/${jobId}`,
                      serviceRequestId: jobId,
                      serviceRequestReference: job.referenceCode,
                      originLabel: 'Back to Job Details',
                    }}
                    className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200/80 hover:bg-emerald-100 flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <span className="font-mono font-bold text-emerald-950 block">{inv.invoiceNumber}</span>
                      <span className="text-[10px] text-emerald-800">Tax Invoice • {String(inv.status)}</span>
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

      {/* 1. SOLIDIFIED MOBILE STICKY BOTTOM DOCKING BAR (< md screens) */}
      {/* Positioned at bottom-16 with solid bg-white to prevent content peeking through */}
      {(() => {
        const actionContent = (() => {
          if (isCompleted && primaryInvoice) {
            return (
              <Link
                to={{
                  pathname: `/tech/invoices/${primaryInvoice.id}`,
                  search: `?returnTo=job&serviceRequestId=${jobId}`,
                }}
                state={{
                  from: `/tech/jobs/${jobId}`,
                  serviceRequestId: jobId,
                  serviceRequestReference: job.referenceCode,
                  originLabel: 'Back to Job Details',
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg text-center shadow-md flex items-center justify-center space-x-2 text-xs uppercase tracking-wider active:scale-98 transition-all"
              >
                <Receipt className="h-4 w-4 shrink-0" />
                <span>VIEW FINAL TAX INVOICE ({primaryInvoice.invoiceNumber})</span>
              </Link>
            );
          }
          if (!isInProgress) {
            return (
              <button
                onClick={() => startWorkMutation.mutate(jobId)}
                disabled={startWorkMutation.isPending}
                className="w-full bg-brand-orange hover:opacity-90 text-white font-bold py-3 px-6 rounded-lg text-center shadow-md flex items-center justify-center space-x-2 text-xs uppercase tracking-wider active:scale-98 transition-opacity duration-200 disabled:opacity-50 cursor-pointer border-none"
              >
                <Play className="h-4 w-4 fill-current shrink-0" />
                <span>{startWorkMutation.isPending ? 'Starting Work...' : 'START WORK'}</span>
              </button>
            );
          }
          if (!hasDiagnosis) {
            return (
              <button
                onClick={handleOpenDiagnosisModal}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg text-center shadow-md flex items-center justify-center space-x-2 text-xs uppercase tracking-wider active:scale-98 transition-all duration-200 cursor-pointer border-none"
              >
                <Stethoscope className="h-4 w-4 shrink-0" />
                <span>RECORD DIAGNOSTIC</span>
              </button>
            );
          }
          if (!isQuickFix && !activeQuotation) {
            return (
              <Link
                to={`/tech/quotations/new?serviceRequestId=${job.id}&returnTo=job`}
                className="w-full bg-brand-orange hover:opacity-90 text-white font-bold py-3 px-6 rounded-lg text-center shadow-md flex items-center justify-center space-x-2 text-xs uppercase tracking-wider active:scale-98 transition-opacity duration-200 cursor-pointer border-none"
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span>CREATE SERVICE QUOTATION</span>
              </Link>
            );
          }
          if (canComplete) {
            return isQuickFix ? (
              <Link
                to={`/tech/quick-fix?sourceServiceRequestId=${job.id}`}
                className="w-full py-3 px-4 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow-md active:scale-98 transition-all bg-emerald-600 hover:bg-emerald-700 text-white text-center"
              >
                <Receipt className="h-4 w-4 shrink-0" />
                <span>PROCEED TO QUICK FIX SETTLEMENT ➔</span>
              </Link>
            ) : (
              <button
                onClick={() => setCompleteInvoiceOpen(true)}
                className="w-full py-3 px-4 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow-md active:scale-98 transition-all bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              >
                <Receipt className="h-4 w-4 shrink-0" />
                <span>GENERATE FINAL INVOICE & COMPLETE JOB</span>
              </button>
            );
          }
          if (!isQuickFix && activeQuotation) {
            return (
              <Link
                to={`/tech/quotations/${activeQuotation.id}`}
                className="w-full bg-brand-orange hover:opacity-90 text-white font-bold py-3 px-6 rounded-lg text-center shadow-md flex items-center justify-center space-x-2 text-xs uppercase tracking-wider active:scale-98 transition-opacity duration-200 cursor-pointer border-none"
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span>VIEW QUOTATION ({getQuotationStatusShortLabel(activeQuotation.status).toUpperCase()})</span>
              </Link>
            );
          }
          return null;
        })();

        if (!actionContent) return null;

        return (
          <div className="md:hidden fixed bottom-16 left-0 right-0 w-full bg-white px-4 py-3 border-t border-slate-200 z-40 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
            {actionContent}
          </div>
        );
      })()}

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
                  <h3 className="text-sm font-black text-slate-900">
                    {hasDiagnosis ? 'Update On-Site Diagnosis' : 'Record On-Site Diagnosis'}
                  </h3>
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
                  className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center space-x-1.5 cursor-pointer shadow-xs"
                >
                  {recordDiagnosisMutation.isPending ? 'Saving...' : hasDiagnosis ? 'Update Diagnosis' : 'Save Diagnosis'}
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
