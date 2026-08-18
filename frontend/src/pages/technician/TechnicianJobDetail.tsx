import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  useServiceRequestDetail,
  useServiceRequestActivities,
  useRecordDiagnosis,
  useCompleteServiceRequest,
  useStartWork,
  useFinishWork,
} from '../../features/servicerequests/hooks/useServiceRequests';
import { useQuotations } from '../../features/quotations/hooks/useQuotations';
import { useInvoices } from '../../features/invoices/hooks/useInvoices';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import {
  ChevronLeft,
  Wrench,
  Building,
  User,
  Phone,
  Clock,
  CheckCircle2,
  Stethoscope,
  Plus,
  FileText,
  Receipt,
  AlertCircle,
  Zap,
  Play,
  Calendar,
  ClipboardCheck,
  Edit3,
  ShieldAlert,
  MapPin,
} from 'lucide-react';
import {
  formatPreferredVisitDate,
  formatPreferredVisitTime,
  formatPersistedTimestamp,
} from '../../utils/dateUtils';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { ServiceRequestHistoryCard } from '../../components/common/ServiceRequestHistoryCard';
import { JobSparePartsSection } from '../../components/technician/JobSparePartsSection';
import { useAuthStore } from '../../store/useAuthStore';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import { isQuickFixJob } from '../../utils/quickFixUtils';

export function TechnicianJobDetail() {
  const { id } = useParams<{ id: string }>();
  const jobId = Number(id);

  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Admin';

  const { data: job, isLoading, isError } = useServiceRequestDetail(jobId);
  const { data: activities } = useServiceRequestActivities(jobId);
  const recordDiagnosisMutation = useRecordDiagnosis();
  const completeMutation = useCompleteServiceRequest();
  const startWorkMutation = useStartWork();
  const finishWorkMutation = useFinishWork();
  const { data: allQuotations } = useQuotations({ enabled: isAdmin });
  const { data: allInvoices } = useInvoices({ enabled: isAdmin });

  // Dialog State
  const [diagnosisOpen, setDiagnosisOpen] = useState(false);
  const [diagnosticFindings, setDiagnosticFindings] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [recommendedScope, setRecommendedScope] = useState('');

  const [completeOpen, setCompleteOpen] = useState(false);
  const [completionNotes, setCompletionNotes] = useState('');

  // Filter linked documents
  const linkedQuotations = allQuotations?.filter((q) => q.serviceRequestId === jobId) || [];
  const linkedInvoices = allInvoices?.filter((inv) => inv.serviceRequestId === jobId) || [];

  // Identify any active Admin Overrides on this job
  const overrideActivities = (activities || []).filter(
    (a) => a.isOverride || (a.action && a.action.toUpperCase().includes('ADMIN OVERRIDE'))
  );
  const latestOverride = overrideActivities.length > 0 ? overrideActivities[0] : null;

  const handleSaveDiagnosis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosticFindings.trim()) return;

    await recordDiagnosisMutation.mutateAsync({
      id: jobId,
      data: {
        diagnosticFindings,
        estimatedLaborHours: estimatedHours ? Number(estimatedHours) : 0,
        recommendedScope: recommendedScope || '',
      },
    });
    setDiagnosisOpen(false);
  };

  const handleCompleteJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completionNotes.trim()) return;

    await finishWorkMutation.mutateAsync({
      id: jobId,
      data: {
        completionNotes,
      },
    });
    setCompleteOpen(false);
  };

  if (isLoading) {
    return <div className="py-20 text-center text-slate-400 text-xs font-medium">Loading work order details...</div>;
  }

  if (isError || !job) {
    return (
      <div className="p-8 bg-white border border-slate-200 rounded-xl text-center space-y-3 shadow-sm">
        <AlertCircle className="h-10 w-10 text-[#E09C47] mx-auto" />
        <h3 className="text-base font-bold text-slate-900">Work Order Not Found</h3>
        <p className="text-xs text-slate-500">You may not be assigned to this ticket or it may have been removed.</p>
        <Link to="/tech/jobs" className="inline-block mt-2 px-4 py-2 rounded-lg bg-slate-900 text-xs font-bold text-white">
          Back to Assigned Jobs
        </Link>
      </div>
    );
  }

  const isCompleted = String(job.status).toLowerCase() === 'completed' || Number(job.status) === 6;
  const isInProgress = String(job.status).toLowerCase() === 'inprogress' || Number(job.status) === 4;
  const hasDiagnosis = Boolean(job.diagnosticFindings && job.diagnosticFindings.trim().length > 0);
  const hasScope = Boolean(job.recommendedScope && job.recommendedScope.trim().length > 0);
  const canComplete = isInProgress && hasDiagnosis && hasScope;

  return (
    <div className="space-y-6 max-w-5xl mx-auto font-sans">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs
        items={[
          { label: 'Field Operations', path: '/tech/jobs' },
          { label: 'Assigned Jobs', path: '/tech/jobs' },
          { label: job.referenceCode || `SR #${jobId}` },
        ]}
      />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <Link
            to="/tech/jobs"
            className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-bold text-sm text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
                {job.referenceCode}
              </span>
              {isQuickFixJob(job) && <QuickFixBadge size="xs" />}
              <PriorityBadge priority={job.priority} size="xs" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              {job.companyName || job.customerName}
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {isCompleted ? (
            <div className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black uppercase tracking-wider">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Work Completed</span>
            </div>
          ) : !isInProgress ? (
            <button
              onClick={() => startWorkMutation.mutate(jobId)}
              disabled={startWorkMutation.isPending}
              className="px-4 py-2 rounded-lg bg-brand-orange hover:bg-[#c98b3c] text-white font-black text-xs flex items-center space-x-1.5 transition-colors shadow-xs active:scale-98 disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{startWorkMutation.isPending ? 'Starting Work...' : 'START WORK'}</span>
            </button>
          ) : (
            <>
              <div className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-300 text-amber-950 text-xs font-black uppercase tracking-wider">
                <Zap className="h-4 w-4 text-brand-orange fill-current" />
                <span>Work in Progress</span>
              </div>

              <button
                onClick={() => {
                  setDiagnosticFindings(job.diagnosticFindings || '');
                  setEstimatedHours(job.estimatedLaborHours?.toString() || '');
                  setRecommendedScope(job.recommendedScope || '');
                  setDiagnosisOpen(true);
                }}
                className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center space-x-1.5 transition-colors"
              >
                <Stethoscope className="h-4 w-4 text-purple-600" />
                <span>{job.diagnosedAt ? 'Update Diagnosis' : 'Log Diagnosis'}</span>
              </button>

              <button
                onClick={() => {
                  if (!canComplete) return;
                  setCompleteOpen(true);
                }}
                disabled={!canComplete || completeMutation.isPending || finishWorkMutation.isPending}
                title={!canComplete ? "Complete on-site diagnosis and recommended scope before closing" : undefined}
                className={`px-3.5 py-2 rounded-lg font-black text-xs flex items-center space-x-1.5 transition-colors shadow-xs ${
                  canComplete
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-700/20 active:scale-98 cursor-pointer"
                    : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>COMPLETE SERVICE JOB</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* ADMIN OVERRIDE SYNCHRONIZATION BANNER (If Admin Intervened) */}
      {latestOverride && (
        <div className="p-4 bg-amber-500/10 border-2 border-amber-400 rounded-xl shadow-xs space-y-1.5 text-amber-950">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0" />
            <span className="font-black text-xs uppercase tracking-wider font-mono">
              Administrative Workflow Update
            </span>
            <span className="text-[10px] font-mono text-amber-800 ml-auto">
              {formatPersistedTimestamp(latestOverride.createdAt, true)}
            </span>
          </div>
          <p className="text-xs text-amber-900 font-semibold leading-relaxed">
            An administrator (<strong className="text-slate-950 font-bold">{latestOverride.performedByUsername}</strong>) updated this service ticket:
          </p>
          <div className="p-3 bg-white/90 border border-amber-300 rounded-lg text-xs font-mono text-slate-900 space-y-1">
            <div className="font-bold text-slate-800">{latestOverride.action}</div>
            {latestOverride.overrideReason && (
              <div className="text-amber-900 font-sans text-xs pt-1 border-t border-amber-100">
                <strong>Justification:</strong> {latestOverride.overrideReason}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Grid: Customer Card + Machinery + Diagnostic Findings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left 2 Cols: Details & Diagnostic Logs */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {/* Customer & Facility Information Bar */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-6 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>Customer & Facility Information</span>
              {job.customerId ? (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Account #{job.customerId}
                </span>
              ) : (
                <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Phone / WhatsApp Client
                </span>
              )}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div className="flex items-start space-x-3 bg-slate-50 p-3.5 rounded-lg border border-slate-100">
                <Building className="h-4 w-4 text-[#E09C47] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-500 font-medium">Business / Facility</div>
                  <div className="text-xs font-bold text-slate-900">{job.businessName || job.companyName || 'Commercial Client'}</div>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-slate-50 p-3.5 rounded-lg border border-slate-100">
                <User className="h-4 w-4 text-[#E09C47] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-500 font-medium">On-Site Contact</div>
                  <div className="text-xs font-bold text-slate-900">{job.contactPerson || job.customerName}</div>
                </div>
              </div>
            </div>

            {/* Service Location & Landmark Notes */}
            <div className="bg-slate-50/80 p-3 rounded-lg border border-slate-200/80 mb-3 text-xs space-y-1">
              <div className="text-slate-500 text-[11px] font-semibold flex items-center space-x-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>Service Address:</span>
                <strong className="text-slate-900 font-bold">{job.serviceAddress || job.serviceLocation || 'Dubai, UAE'}</strong>
              </div>
              {job.landmarkNotes && (
                <div className="text-[11px] text-slate-600 font-mono bg-white p-2 rounded border border-slate-200 mt-1 flex items-start space-x-1">
                  <span className="font-bold shrink-0">Access / Landmark:</span>
                  <span>{job.landmarkNotes}</span>
                </div>
              )}
            </div>

            {/* Visit Schedule & Timing */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-slate-50/90 p-3 rounded-lg border border-slate-200/80 mb-4 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Scheduled Visit Date</span>
                <div className="font-bold text-slate-900 flex items-center space-x-1.5 mt-0.5">
                  <Calendar className="h-3.5 w-3.5 text-[#E09C47]" />
                  <span>{formatPreferredVisitDate(job.preferredVisitDate)}</span>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Scheduled Time</span>
                <div className="font-bold text-slate-900 flex items-center space-x-1.5 mt-0.5">
                  <Clock className="h-3.5 w-3.5 text-slate-500" />
                  <span>{formatPreferredVisitTime(job.preferredVisitDate).timeText}</span>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Ticket Logged</span>
                <div className="font-medium text-slate-600 mt-0.5 text-[11px]">
                  {formatPersistedTimestamp(job.createdAt, true)}
                </div>
              </div>
            </div>

            {/* Direct 1-Click Action Contact Buttons */}
            {job.customerPhone && (
              <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                <a
                  href={`tel:${job.customerPhone.replace(/[^\d+]/g, '')}`}
                  className="flex-1 min-w-[140px] py-2.5 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 font-bold text-xs flex items-center justify-center space-x-2 transition-colors active:scale-98"
                >
                  <Phone className="h-3.5 w-3.5 text-slate-700" />
                  <span>Call {job.customerPhone}</span>
                </a>

                <a
                  href={`https://wa.me/${(job.whatsAppNumber || job.customerPhone).replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(job.contactPerson || job.customerName)},%20this%20is%20MAGNAVOLT%20Technical%20Services%20regarding%20work%20order%20${encodeURIComponent(job.referenceCode)}.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[140px] py-2.5 px-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-bold text-xs flex items-center justify-center space-x-2 transition-colors active:scale-98"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5 text-emerald-600" />
                  <span>WhatsApp Updates</span>
                </a>
              </div>
            )}
          </div>

          {/* Machinery Issue & Scope */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-6 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-3">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">
              Reported Machinery Fault
            </h2>

            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3.5 space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-slate-900">
                <Wrench className="h-4 w-4 text-[#E09C47]" />
                <span>{job.equipmentSummary || (job.equipmentType ? `${job.equipmentType} ${job.equipmentModel || ''}`.trim() : 'Commercial Machinery')}</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {job.problemDescription}
              </p>
            </div>
          </div>

          {/* Diagnostic Findings Section */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-6 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                <Stethoscope className="h-4 w-4 text-purple-600" />
                <span>On-Site Diagnostic Findings</span>
              </h2>
              {job.diagnosedAt && (
                <span className="text-[10px] text-slate-500 font-medium">
                  Diagnosed on {formatPersistedTimestamp(job.diagnosedAt, true)}
                </span>
              )}
            </div>

            {job.diagnosticFindings ? (
              <div className="bg-purple-50/60 border border-purple-200/80 rounded-lg p-4 space-y-2.5">
                <p className="text-xs text-slate-800 leading-relaxed font-medium">
                  {job.diagnosticFindings}
                </p>
                {job.estimatedLaborHours && (
                  <div className="text-[11px] text-purple-700 font-bold flex items-center space-x-1 pt-1">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Estimated Labor: {job.estimatedLaborHours} Hours</span>
                  </div>
                )}
                {job.recommendedScope && (
                  <div className="pt-2 border-t border-purple-200 text-[11px] text-slate-600">
                    <span className="font-bold text-slate-900">Recommended Scope: </span>
                    {job.recommendedScope}
                  </div>
                )}

                {/* EDIT DIAGNOSIS ACTION */}
                {!isCompleted && (
                  <div className="pt-2.5 border-t border-purple-200/80 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setDiagnosticFindings(job.diagnosticFindings || '');
                        setEstimatedHours(job.estimatedLaborHours ? String(job.estimatedLaborHours) : '');
                        setRecommendedScope(job.recommendedScope || '');
                        setDiagnosisOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white border border-purple-200 hover:border-purple-300 text-purple-800 text-xs font-bold flex items-center space-x-1.5 transition-colors shadow-2xs hover:bg-purple-50"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-purple-600" />
                      <span>EDIT DIAGNOSIS</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-8 text-center bg-slate-50 border border-slate-100 rounded-lg">
                <p className="text-xs text-slate-500 mb-2 font-medium">No on-site diagnosis logged yet.</p>
                {isInProgress ? (
                  <button
                    onClick={() => {
                      setDiagnosticFindings('');
                      setEstimatedHours('');
                      setRecommendedScope('');
                      setDiagnosisOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-[#df9f4b] hover:bg-[#c98b3c] text-xs font-bold text-white shadow-xs"
                  >
                    Log Diagnostic Findings Now
                  </button>
                ) : (
                  <p className="text-[11px] text-amber-700 font-semibold">
                    Click START WORK above before logging diagnostic findings.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Spare Parts Used & Replaced Section */}
          <JobSparePartsSection job={job} isReadOnly={isCompleted} />

          {/* Audit Trail & Job Activity Timeline */}
          <ServiceRequestHistoryCard serviceRequestId={jobId} />
        </div>

        {/* Right Col: Service Completion Checklist & Commercial Documents */}
        <div className="space-y-4 sm:space-y-6">
          {/* Service Completion Checklist Card */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-5 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                <ClipboardCheck className="h-4 w-4 text-emerald-600" />
                <span>Service Completion Checklist</span>
              </h3>
              {isCompleted ? (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center space-x-1">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Closed</span>
                </span>
              ) : isInProgress ? (
                <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  In Progress
                </span>
              ) : (
                <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  Start Required
                </span>
              )}
            </div>

            <div className="space-y-2 pt-1">
              {/* Step 1: Work Started */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center space-x-2.5">
                  {isInProgress || isCompleted ? (
                    <div className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                      ✓
                    </div>
                  ) : (
                    <div className="h-5 w-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[11px] shrink-0">
                      1
                    </div>
                  )}
                  <span className={isInProgress || isCompleted ? "font-bold text-slate-800" : "font-medium text-slate-500"}>
                    Field Work Started
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">
                  {isInProgress || isCompleted ? 'Started' : 'Pending Start'}
                </span>
              </div>

              {/* Step 2: Diagnostic Findings */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center space-x-2.5">
                  {hasDiagnosis ? (
                    <div className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                      ✓
                    </div>
                  ) : (
                    <div className="h-5 w-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[11px] shrink-0">
                      2
                    </div>
                  )}
                  <span className={hasDiagnosis ? "font-bold text-slate-800" : "font-medium text-slate-500"}>
                    Diagnostic Findings
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">
                  {hasDiagnosis ? 'Recorded' : 'Required'}
                </span>
              </div>

              {/* Step 3: Recommended Scope */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center space-x-2.5">
                  {hasScope ? (
                    <div className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                      ✓
                    </div>
                  ) : (
                    <div className="h-5 w-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[11px] shrink-0">
                      3
                    </div>
                  )}
                  <span className={hasScope ? "font-bold text-slate-800" : "font-medium text-slate-500"}>
                    Recommended Scope
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">
                  {hasScope ? 'Recorded' : 'Required'}
                </span>
              </div>
            </div>

            {/* Completion Gate Helper / Status Banner */}
            {!isCompleted && (
              <div className="pt-2">
                {!isInProgress ? (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-medium leading-relaxed flex items-center space-x-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>Click <strong>START WORK</strong> above before logging diagnosis or completing this service request.</span>
                  </div>
                ) : !canComplete ? (
                  <div className="p-2.5 rounded-lg bg-purple-50 border border-purple-200 text-[11px] text-purple-900 font-medium leading-relaxed flex items-center space-x-1.5">
                    <FileText className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                    <span>Record on-site diagnostic findings & recommended scope to unlock service completion.</span>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 font-medium leading-relaxed flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>All completion prerequisites satisfied.</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Commercial Actions Box */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:p-5 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-3">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">
              Commercial Operations
            </h2>

            <Link
              to={`/tech/quotations/new?serviceRequestId=${job.id}&returnTo=job`}
              className="w-full py-2.5 px-3 rounded-lg bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-xs active:scale-98"
            >
              <Plus className="h-4 w-4 text-white" />
              <span>Create Commercial Proposal</span>
            </Link>

            <Link
              to="/tech/quick-fix"
              className="w-full py-2.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center justify-center space-x-2 transition-colors"
            >
              <Zap className="h-4 w-4 fill-current text-[#E09C47]" />
              <span>Convert to Quick Fix Job</span>
            </Link>
          </div>

          {/* Linked Quotations */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-2.5">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
              <FileText className="h-3.5 w-3.5 text-[#E09C47]" />
              <span>Linked Quotations ({linkedQuotations.length})</span>
            </h3>

            {linkedQuotations.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-2">No quotations created yet.</p>
            ) : (
              <div className="space-y-2">
                {linkedQuotations.map((q) => (
                  <Link
                    key={q.id}
                    to={`/tech/quotations/${q.id}`}
                    className="block p-3 rounded-lg bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#E09C47] font-mono font-bold">{q.quotationNumber}</span>
                      <span className="text-slate-900">{q.totalAmountAed?.toFixed(2)} AED</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between font-medium">
                      <span>Status: {q.status}</span>
                      <span>{new Date(q.createdAt).toLocaleDateString('en-GB')}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Linked Invoices */}
          <div className="bg-white sm:border sm:border-slate-200 sm:rounded-xl p-4 sm:shadow-xs rounded-none border-x-0 border-t-0 border-b border-slate-200 space-y-2.5">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
              <Receipt className="h-3.5 w-3.5 text-emerald-600" />
              <span>Linked Invoices ({linkedInvoices.length})</span>
            </h3>

            {linkedInvoices.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-2">No invoices issued yet.</p>
            ) : (
              <div className="space-y-2">
                {linkedInvoices.map((inv) => {
                  const amountPaid = inv.amountPaidAed ?? 0;
                  const balanceDue = inv.balanceDueAed ?? Math.max(0, inv.totalAmountAed - amountPaid);
                  const isPaid = inv.status === 3 || String(inv.status).toLowerCase() === 'paid' || balanceDue === 0;
                  const isPartiallyPaid = amountPaid > 0 && balanceDue > 0;

                  return (
                    <div
                      key={inv.id}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-emerald-700 font-mono">{inv.invoiceNumber}</span>
                        {isPaid ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">PAID</span>
                        ) : isPartiallyPaid ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">PARTIALLY PAID</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-200 text-slate-700 font-bold">UNPAID</span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-1 text-[10px] font-mono bg-white p-1.5 rounded border border-slate-100">
                        <div>
                          <span className="text-[9px] text-slate-400 font-sans block">Total</span>
                          <span className="font-bold text-slate-900">{inv.totalAmountAed?.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-emerald-600 font-sans block">Paid</span>
                          <span className="font-bold text-emerald-700">{amountPaid.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-rose-500 font-sans block">Balance</span>
                          <span className="font-bold text-rose-700">{balanceDue.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Diagnosis Modal (Create / Edit) */}
      {diagnosisOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl font-sans">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <Stethoscope className="h-4 w-4 text-purple-600" />
                <span>{hasDiagnosis ? 'Edit On-Site Machinery Diagnosis' : 'Log On-Site Machinery Diagnosis'}</span>
              </h3>
              <button
                onClick={() => setDiagnosisOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveDiagnosis} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                  Diagnostic Findings & Root Cause Analysis *
                </label>
                <textarea
                  rows={4}
                  value={diagnosticFindings}
                  onChange={(e) => setDiagnosticFindings(e.target.value)}
                  placeholder="e.g., Boiler heating elements calcified, pressure switch failure causing thermal trip..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#df9f4b]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                  Recommended Scope of Work / Resolution Plan *
                </label>
                <textarea
                  rows={2}
                  value={recommendedScope}
                  onChange={(e) => setRecommendedScope(e.target.value)}
                  placeholder="e.g., Replace pressure switch, descaling cycle, recalibrate thermostat..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#df9f4b]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                  Estimated Labor Hours
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(e.target.value)}
                  placeholder="e.g. 2.5"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#df9f4b]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDiagnosisOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={recordDiagnosisMutation.isPending}
                  className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold disabled:opacity-50"
                >
                  {recordDiagnosisMutation.isPending ? 'Saving Changes...' : (hasDiagnosis ? 'SAVE CHANGES' : 'Save Diagnosis')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Work Order Modal */}
      {completeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl font-sans">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Complete & Close Work Order</span>
              </h3>
              <button
                onClick={() => setCompleteOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCompleteJob} className="space-y-4 text-xs">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 space-y-1">
                <div className="font-bold flex items-center space-x-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Prerequisites Verified</span>
                </div>
                <p className="text-[11px] text-emerald-800">
                  Field work was started and diagnostic findings have been logged. Submitting this record will mark the ticket as <strong>Completed</strong> and archive the equipment service history.
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[10px]">
                  Completion Notes / Work Performed Summary *
                </label>
                <textarea
                  rows={4}
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  placeholder="Describe parts replaced, tests conducted, calibration results, client handover..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCompleteOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={finishWorkMutation.isPending}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50"
                >
                  {finishWorkMutation.isPending ? 'Closing...' : 'Complete & Close Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
