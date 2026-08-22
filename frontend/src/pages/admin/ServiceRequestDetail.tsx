import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  useServiceRequestDetail,
  useAdminOverride,
  useAssignStaff,
  useRecordDiagnosis,
  useCompleteServiceRequest,
  useSaveAsCustomer,
} from '../../features/servicerequests/hooks/useServiceRequests';
import { useQuotations } from '../../features/quotations/hooks/useQuotations';
import { useInvoices } from '../../features/invoices/hooks/useInvoices';
import { useQuery } from '@tanstack/react-query';
import { staffService } from '../../services/staffService';
import { AdminOverrideAction } from '../../types/serviceRequest.types';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { getPriorityInfo } from '../../utils/priorityUtils';
import { getServiceRequestOperationalInfo } from '../../utils/serviceRequestWorkflowUtils';
import { ServiceRequestTimeline } from '../../components/common/ServiceRequestTimeline';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { CreateQuotationModal } from '../../components/quotations/CreateQuotationModal';
import { ServiceRequestHistoryCard } from '../../components/common/ServiceRequestHistoryCard';
import { JobSparePartsSection } from '../../components/technician/JobSparePartsSection';
import {
  Wrench,
  User,
  Building,
  ArrowLeft,
  FileText,
  UserCheck,
  AlertTriangle,
  Cog,
  CheckCircle2,
  CheckCheck,
  FileCheck,
  PauseCircle,
  XCircle,
  Stethoscope,
  Phone,
  CheckSquare,
  Clock,
  Zap,
  Mail,
  Receipt,
  Calendar,
  ShieldAlert,
  MapPin,
} from 'lucide-react';
import { ServiceRequestDto } from '../../types/serviceRequest.types';
import {
  formatPreferredVisitDate,
  formatPreferredVisitTime,
  formatPersistedTimestamp,
  formatUaeDateTime,
} from '../../utils/dateUtils';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';

function buildTechnicianWhatsAppUrl(sr: ServiceRequestDto): string | null {
  if (!sr.assignedStaffPhone) return null;

  const phone = sr.assignedStaffPhone.replace(/[^\d]/g, '');
  if (!phone) return null;

  const lines: string[] = [];
  lines.push('MAGNAVOLT SERVICE ASSIGNMENT');
  lines.push('');
  lines.push(`Service Request: ${sr.referenceCode}`);
  lines.push('');
  lines.push(`Dear ${sr.assignedStaffName || 'Technician'},`);
  lines.push('');
  lines.push('You have been assigned a service request.');
  lines.push('');

  const customerOrSite = sr.companyName ? `${sr.companyName} (${sr.customerName})` : sr.customerName;
  if (customerOrSite) {
    lines.push('Customer / Site:');
    lines.push(customerOrSite);
    lines.push('');
  }

  if (sr.serviceLocation) {
    lines.push('Location:');
    lines.push(sr.serviceLocation);
    lines.push('');
  }

  if (sr.problemDescription) {
    lines.push('Issue:');
    lines.push(sr.problemDescription.trim());
    lines.push('');
  }

  const priorityInfo = getPriorityInfo(sr.priority);

  lines.push('Priority:');
  lines.push(`${priorityInfo.label} PRIORITY — ${priorityInfo.fullDescription}`);
  lines.push('');

  if (sr.preferredVisitDate) {
    const visitDate = formatPreferredVisitDate(sr.preferredVisitDate);
    const visitTime = formatPreferredVisitTime(sr.preferredVisitDate);
    lines.push('Preferred Visit:');
    lines.push(`${visitDate}${visitTime.hasTime ? ` · ${visitTime.timeText}` : ''}`);
    lines.push('');
  }

  if (sr.equipmentSummary) {
    lines.push('Equipment:');
    lines.push(sr.equipmentSummary);
    lines.push('');
  }

  lines.push('Please review the service request and proceed with the required inspection.');
  lines.push('');
  lines.push('MAGNAVOLT Technical Services L.L.C - S.P.C');

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${phone}?text=${text}`;
}

export function ServiceRequestDetail() {
  const { id } = useParams<{ id: string }>();
  const requestId = Number(id);
  const navigate = useNavigate();

  const { data: request, isLoading, isError } = useServiceRequestDetail(requestId);
  const { data: staffList } = useQuery({
    queryKey: ['staff'],
    queryFn: () => staffService.getAll(true),
  });

  const { data: allQuotations } = useQuotations();
  const { data: allInvoices } = useInvoices();

  const assignMutation = useAssignStaff();
  const diagnosisMutation = useRecordDiagnosis();
  const completeMutation = useCompleteServiceRequest();
  const adminOverrideMutation = useAdminOverride();
  const saveAsCustomerMutation = useSaveAsCustomer();

  const linkedQuotations = (allQuotations || []).filter(
    (q) => q.serviceRequestId === Number(id)
  );
  const linkedInvoices = (allInvoices || []).filter(
    (inv) => inv.serviceRequestId === Number(id) || linkedQuotations.some((q) => q.quotationNumber === inv.quotationNumber)
  );

  // Admin Override Modal State
  const [isAdminOverrideOpen, setIsAdminOverrideOpen] = useState(false);
  const [overrideAction, setOverrideAction] = useState<AdminOverrideAction>(AdminOverrideAction.ForceWorkInProgress);
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideConfirmed, setOverrideConfirmed] = useState(false);
  const [overrideDiagnosisFindings, setOverrideDiagnosisFindings] = useState('');
  const [overrideEstimatedLaborHours, setOverrideEstimatedLaborHours] = useState('2.5');
  const [overrideRecommendedScope, setOverrideRecommendedScope] = useState('');

  // Assign Modal State
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState<number>(0);

  // Diagnosis Modal State (Normal Workflow)
  const [isDiagnosisOpen, setIsDiagnosisOpen] = useState(false);
  const [diagnosticFindings, setDiagnosticFindings] = useState('');
  const [recommendedScope, setRecommendedScope] = useState('');
  const [estimatedLaborHours, setEstimatedLaborHours] = useState('2.5');

  // Service Completion Modal State
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [completionNotes, setCompletionNotes] = useState('');

  // Create Quotation Modal State
  const [isCreateQuotationOpen, setIsCreateQuotationOpen] = useState(false);

  const getServiceTypeBadge = (type?: any) => {
    const t = String(type || '').toLowerCase();
    if (t === 'quickfix' || t === '2') {
      return <QuickFixBadge size="sm" />;
    }
    return (
      <div className="inline-flex items-center space-x-1.5 bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wide">
        <Wrench className="w-3.5 h-3.5 text-slate-500 shrink-0" />
        <span>Standard Service</span>
      </div>
    );
  };

  const getOperationalStatusBadge = (opInfo: any) => {
    const renderStatusIcon = () => {
      switch (opInfo.stageKey) {
        case 'Completed':
          return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />;
        case 'Cancelled':
          return <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />;
        case 'OnHold':
          return <PauseCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />;
        case 'QuickFixDirect':
          return <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-600 shrink-0" />;
        case 'QuotationApproved':
          return <CheckCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />;
        case 'QuotationCreated':
          return <FileText className="w-3.5 h-3.5 text-purple-600 shrink-0" />;
        case 'DiagnosisCompleted':
          return <FileCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />;
        case 'WorkInProgress':
          return <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
        case 'TechnicianAssigned':
          return <UserCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />;
        case 'AwaitingTechnician':
        default:
          return <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
      }
    };

    return (
      <div
        className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wide border ${opInfo.badgeClass}`}
      >
        {renderStatusIcon()}
        <span>{opInfo.badgeText}</span>
      </div>
    );
  };

  const handleDiagnosisSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !diagnosticFindings.trim() || !recommendedScope.trim()) return;

    await diagnosisMutation.mutateAsync({
      id: request.id,
      data: {
        diagnosticFindings: diagnosticFindings.trim(),
        recommendedScope: recommendedScope.trim(),
        estimatedLaborHours: Number(estimatedLaborHours) || 1.0,
      },
    });

    setIsDiagnosisOpen(false);
  };

  const handleCompletionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !completionNotes.trim()) return;

    await completeMutation.mutateAsync({
      id: request.id,
      data: {
        completionNotes: completionNotes.trim(),
      },
    });

    setIsCompletionOpen(false);
  };

  const handleAdminOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !overrideReason.trim() || !overrideConfirmed) return;

    await adminOverrideMutation.mutateAsync({
      id: request.id,
      data: {
        action: Number(overrideAction),
        overrideReason: overrideReason.trim(),
        confirmed: overrideConfirmed,
        diagnosticFindings: overrideAction === AdminOverrideAction.RecordDiagnosis ? overrideDiagnosisFindings.trim() : undefined,
        estimatedLaborHours: overrideAction === AdminOverrideAction.RecordDiagnosis ? Number(overrideEstimatedLaborHours) || 1.0 : undefined,
        recommendedScope: overrideAction === AdminOverrideAction.RecordDiagnosis ? overrideRecommendedScope.trim() : undefined,
      },
    });

    setIsAdminOverrideOpen(false);
    setOverrideReason('');
    setOverrideConfirmed(false);
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !selectedStaffId) return;
    await assignMutation.mutateAsync({
      id: request.id,
      data: { staffMemberId: Number(selectedStaffId) },
    });
    setIsAssignOpen(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div className="space-y-6">
        <AdminPageHeader title="Service Request Ledger" />
        <Card className="border-red-200 bg-red-50 text-center p-8">
          <AlertTriangle className="mx-auto h-8 w-8 text-red-500 mb-2" />
          <p className="font-bold text-red-900 text-sm">Service Request Ticket Not Found</p>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/servicerequests')} className="mt-4">
            Back to Requests
          </Button>
        </Card>
      </div>
    );
  }

  const operationalInfo = getServiceRequestOperationalInfo(request, allQuotations, allInvoices);
  const isCompleted = String(request.status).toLowerCase() === 'completed' || String(request.status) === '6';

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        title={`Ticket ${request.referenceCode}`}
        subtitle={`Logged on ${formatUaeDateTime(request.createdAt)} for ${request.customerName}`}
        action={
          <div className="flex items-center space-x-2">
            <Link to={`/admin/quotations?serviceRequestId=${request.id}`}>
              <Button size="sm" variant="outline" className="text-xs border-slate-300 bg-white hover:bg-slate-50">
                <FileText className="h-3.5 w-3.5 mr-1 text-slate-700" /> Quotations ({linkedQuotations.length})
              </Button>
            </Link>
            <Button
              id="btn-admin-override"
              size="sm"
              variant="outline"
              onClick={() => setIsAdminOverrideOpen(true)}
              className="text-xs border-amber-300 text-amber-900 bg-amber-50 hover:bg-amber-100 font-bold"
            >
              <ShieldAlert className="h-3.5 w-3.5 mr-1 text-amber-700" /> Admin Override
            </Button>
          </div>
        }
      />

      {/* Navigation Breadcrumb & Meta Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          to="/admin/servicerequests"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back to Service Requests Ledger
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {getServiceTypeBadge(request.serviceType)}
          <PriorityBadge priority={request.priority} size="sm" />
          {getOperationalStatusBadge(operationalInfo)}
        </div>
      </div>

      {/* QUICK FIX BANNER (If Quick Fix Direct Service) */}
      {(String(request.serviceType).toLowerCase() === 'quickfix' || String(request.serviceType) === '2') && (
        <Card className="border-amber-300 bg-amber-500/10 shadow-xs">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-amber-500 text-white rounded-lg flex items-center justify-center shrink-0 font-black">
                <Zap className="w-5 h-5 fill-current text-white" />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 uppercase">
                  Quick Fix Direct Service Execution
                </h4>
                <p className="text-xs text-slate-600">
                  This work order was processed as an emergency field repair with direct invoice generation and immediate settlement.
                </p>
              </div>
            </div>
            {linkedInvoices.length > 0 && (
              <Link to={`/admin/invoices/${linkedInvoices[0].id}`}>
                <button
                  type="button"
                  className="bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold py-2 px-4 rounded-md shadow-xs flex items-center space-x-2 text-xs uppercase tracking-wide cursor-pointer transition-all shrink-0"
                >
                  <Receipt className="w-4 h-4 text-white shrink-0" />
                  <span>VIEW QUICK FIX INVOICE #{linkedInvoices[0].invoiceNumber}</span>
                </button>
              </Link>
            )}
          </CardContent>
        </Card>
      )}

      {/* WHAT HAPPENS NEXT: HUMAN-READABLE OPERATIONAL BANNER */}
      <Card className={`shadow-xs border ${operationalInfo.badgeBorderClass} bg-slate-50/50`}>
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-800 shrink-0 font-extrabold shadow-2xs">
              <Stethoscope className="w-5 h-5 text-[#E09C47]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 font-mono">
                  CURRENT OPERATIONAL STAGE:
                </span>
                <span className={`inline-block w-2 h-2 rounded-full ${operationalInfo.badgeDotClass}`} />
                <span className="text-xs font-black text-slate-900 uppercase tracking-tight">
                  {operationalInfo.stageName}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 font-medium">
                {operationalInfo.nextActionDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Primary Action Buttons */}
            {!isCompleted && !request.assignedStaffMemberId && (
              <Button
                size="sm"
                onClick={() => setIsAssignOpen(true)}
                className="bg-[#0B1528] hover:bg-slate-800 text-white font-extrabold text-xs uppercase tracking-wider px-4"
              >
                <UserCheck className="w-4 h-4 mr-1 text-[#E09C47]" />
                ASSIGN TECHNICIAN
              </Button>
            )}

            {!isCompleted && request.assignedStaffMemberId && !request.diagnosticFindings && (
              <Button
                size="sm"
                onClick={() => setIsDiagnosisOpen(true)}
                className="bg-[#0B1528] hover:bg-slate-800 text-white font-extrabold text-xs uppercase tracking-wider px-4"
              >
                <Stethoscope className="w-4 h-4 mr-1 text-[#E09C47]" />
                RECORD DIAGNOSTIC FINDINGS
              </Button>
            )}

            {!isCompleted && request.diagnosticFindings && linkedQuotations.length === 0 && (
              <Button
                size="sm"
                onClick={() => setIsCreateQuotationOpen(true)}
                className="bg-[#df9f4b] hover:bg-[#c98b3c] text-white font-bold text-xs uppercase tracking-wider px-4"
              >
                <FileText className="w-4 h-4 mr-1 text-white" />
                CREATE COMMERCIAL QUOTATION ➔
              </Button>
            )}

            {linkedQuotations.length > 0 && (
              <Link to={`/admin/quotations?serviceRequestId=${request.id}`}>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-bold text-xs uppercase px-3"
                >
                  <FileText className="w-4 h-4 mr-1 text-slate-600" />
                  VIEW QUOTATIONS ({linkedQuotations.length})
                </Button>
              </Link>
            )}

            {isCompleted && linkedInvoices.length > 0 && (
              <Link to={`/admin/invoices/${linkedInvoices[0].id}`}>
                <Button
                  size="sm"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs uppercase tracking-wider px-4"
                >
                  <Receipt className="w-4 h-4 mr-1 text-white" />
                  VIEW TAX INVOICE #{linkedInvoices[0].invoiceNumber}
                </Button>
              </Link>
            )}

            {/* In Progress / Repair Completion Button */}
            {!isCompleted && request.assignedStaffMemberId && (String(request.status).toLowerCase() === 'inprogress' || String(request.status) === '4' || String(request.status).toLowerCase() === 'inrepair' || String(request.status) === '5') && (
              <Button
                size="sm"
                onClick={() => {
                  setCompletionNotes(request.recommendedScope || request.diagnosticFindings || 'Service work performed and verified according to approved technical scope.');
                  setIsCompletionOpen(true);
                }}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs uppercase tracking-wider px-4"
              >
                <CheckSquare className="w-4 h-4 mr-1" />
                MARK SERVICE COMPLETED & CLOSE ➔
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 7-STEP OPERATIONAL TIMELINE */}
      <ServiceRequestTimeline steps={operationalInfo.timelineSteps} />

      {/* Main Grid: Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Customer & Problem Summary (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* DIAGNOSTIC FINDINGS CARD (If Diagnosis Exists) */}
          {request.diagnosticFindings && (
            <Card className="border-emerald-200 bg-emerald-50/40 shadow-xs">
              <CardHeader className="border-b border-emerald-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 uppercase font-display tracking-wider flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>On-Site Technical Diagnostic Findings</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    {request.diagnosedAt && (
                      <span className="text-[10px] font-mono text-emerald-800 font-normal">
                        Recorded: {formatPersistedTimestamp(request.diagnosedAt, true)}
                      </span>
                    )}
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        setDiagnosticFindings(request.diagnosticFindings || '');
                        setRecommendedScope(request.recommendedScope || '');
                        setEstimatedLaborHours(String(request.estimatedLaborHours || '2.5'));
                        setIsDiagnosisOpen(true);
                      }}
                      className="border-emerald-300 text-emerald-800 bg-white hover:bg-emerald-50 text-[10px] font-bold uppercase py-0.5 h-6"
                    >
                      Edit Diagnosis
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4 text-xs text-slate-800">
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-500 font-mono block mb-1">
                    ROOT CAUSE & DIAGNOSTIC FINDINGS:
                  </span>
                  <p className="p-3 bg-white border border-emerald-200 rounded-xs font-mono text-slate-900 font-semibold leading-relaxed">
                    {request.diagnosticFindings}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-500 font-mono block mb-1">
                      RECOMMENDED WORK SCOPE & PARTS:
                    </span>
                    <p className="p-3 bg-white border border-emerald-200 rounded-xs font-mono text-slate-900 font-semibold">
                      {request.recommendedScope || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-500 font-mono block mb-1">
                      ESTIMATED TECHNICIAN LABOR HOURS:
                    </span>
                    <div className="p-3 bg-white border border-emerald-200 rounded-xs font-mono text-slate-900 font-extrabold text-sm flex items-center">
                      <Clock className="w-4 h-4 mr-2 text-emerald-600" />
                      {request.estimatedLaborHours ? `${request.estimatedLaborHours} Hours` : 'TBD'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Job Ticket Problem Description Card */}
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <Wrench className="h-4 w-4 text-magnavolt-accent" />
                <span>Job Ticket Problem Description</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4 text-sm text-slate-800 leading-relaxed">
              <p className="bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-xs">
                {request.problemDescription}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600 border-t border-slate-100 pt-4">
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">Preferred Visit Date:</span>
                  <p className="font-bold text-slate-900 mt-0.5 flex items-center space-x-1">
                    <Calendar className="h-3.5 w-3.5 text-brand-orange shrink-0" />
                    <span>{formatPreferredVisitDate(request.preferredVisitDate)}</span>
                  </p>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">Scheduled Visit Time:</span>
                  <p className="font-bold text-slate-900 mt-0.5 flex items-center space-x-1">
                    <Clock className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    <span>{formatPreferredVisitTime(request.preferredVisitDate).timeText}</span>
                  </p>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">Ticket Created:</span>
                  <p className="font-medium text-slate-700 mt-0.5">
                    {formatPersistedTimestamp(request.createdAt, true)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Equipment Details Card */}
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <Cog className="h-4 w-4 text-slate-600" />
                <span>Registered Commercial Equipment Unit</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 text-xs text-slate-700">
              {request.equipmentSummary ? (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-900">
                  {request.equipmentSummary}
                </div>
              ) : (
                <p className="text-slate-400 italic">No specific equipment unit linked to this ticket.</p>
              )}
            </CardContent>
          </Card>

          {/* Attachments Card */}
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <FileText className="h-4 w-4 text-slate-600" />
                <span>Submitted Fault Attachments & Documents</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 text-xs text-slate-700">
              {request.attachments && request.attachments.length > 0 ? (
                <div className="space-y-2">
                  {request.attachments.map((att) => (
                    <div key={att.id} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xs font-mono">
                      <div>
                        <span className="font-bold text-slate-900 block">{att.originalFileName}</span>
                        <span className="text-[10px] text-slate-500">{(att.fileSize / 1024).toFixed(1)} KB • Uploaded {formatPersistedTimestamp(att.createdAt, false)}</span>
                      </div>
                      <a
                        href={`/api/servicerequests/${request.id}/attachments/${att.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-[#0B1528] hover:bg-slate-800 text-white text-[11px] font-extrabold rounded-xs uppercase tracking-wider transition-colors inline-block"
                      >
                        View / Download
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 italic">No attachments submitted for this service ticket.</p>
              )}
            </CardContent>
          </Card>

          {/* Spare Parts Section */}
          <JobSparePartsSection job={request} />

          {/* Activity & Audit Trail History */}
          <ServiceRequestHistoryCard serviceRequestId={requestId} />
        </div>

        {/* Right Column: Customer & Assigned Staff Cards (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Customer & Facility Information Card */}
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="border-b border-slate-100 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Building className="h-4 w-4 text-brand-orange" />
                <span>Customer & Facility Info</span>
              </CardTitle>
              {request.customerId ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                  Account #{request.customerId}
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
                  Phone / WhatsApp Enquiry
                </span>
              )}
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-semibold">Business / Company</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">{request.companyName || request.businessName || 'Direct Phone Client'}</p>
              </div>

              <div>
                <span className="text-slate-500 text-[10px] uppercase font-semibold">Contact Person</span>
                <p className="font-semibold text-slate-900 mt-0.5 flex items-center">
                  <User className="h-3.5 w-3.5 mr-1 text-slate-400" />
                  {request.contactPerson || request.customerName}
                </p>
              </div>

              <div>
                <span className="text-slate-500 text-[10px] uppercase font-semibold">Service Location / Address</span>
                <p className="font-medium text-slate-800 mt-0.5">
                  {request.serviceAddress || request.serviceLocation || 'Dubai, UAE'}
                </p>
                {request.landmarkNotes && (
                  <p className="text-[11px] text-slate-500 font-mono mt-1 bg-slate-50 p-2 rounded border border-slate-200 flex items-start space-x-1">
                    <MapPin className="h-3 w-3 text-slate-400 shrink-0 mt-0.5" />
                    <span><strong>Landmark / Access:</strong> {request.landmarkNotes}</span>
                  </p>
                )}
              </div>

              {request.customerPhone && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Direct Contact</span>
                  <p className="font-mono text-slate-900 text-xs font-bold">{request.customerPhone}</p>
                  <div className="flex gap-2">
                    <a
                      href={`tel:${request.customerPhone.replace(/[^\d+]/g, '')}`}
                      className="flex-1 py-1.5 px-2 bg-slate-900 hover:bg-slate-800 text-white rounded text-[11px] font-bold flex items-center justify-center space-x-1"
                    >
                      <Phone className="h-3 w-3 text-amber-400" />
                      <span>Call Client</span>
                    </a>
                    <a
                      href={`https://wa.me/${(request.whatsAppNumber || request.customerPhone).replace(/[^\d]/g, '')}?text=Hello%20${encodeURIComponent(request.contactPerson || request.customerName)},%20this%20is%20MAGNAVOLT%20Technical%20Services%20regarding%20work%20order%20${encodeURIComponent(request.referenceCode)}.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-1.5 px-2 bg-[#25D366] hover:bg-emerald-600 text-slate-950 rounded text-[11px] font-black flex items-center justify-center space-x-1"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}

              {request.customerEmail && (
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Email</span>
                  <a
                    href={`mailto:${request.customerEmail}`}
                    className="font-mono text-blue-600 hover:underline text-xs flex items-center space-x-1 mt-0.5"
                  >
                    <Mail className="h-3 w-3 text-slate-400" />
                    <span>{request.customerEmail}</span>
                  </a>
                </div>
              )}

              {!request.customerId && (
                <div className="pt-3 border-t border-amber-200/70 bg-amber-50/60 p-2.5 rounded-lg">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase text-amber-800 block">CRM Promotion</span>
                      <span className="text-[11px] text-amber-700">Save caller as reusable account</span>
                    </div>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => saveAsCustomerMutation.mutate(request.id)}
                      isLoading={saveAsCustomerMutation.isPending}
                      className="border-amber-400 bg-white hover:bg-amber-100/70 text-amber-900 text-xs font-bold shrink-0"
                    >
                      <Building className="h-3 w-3 mr-1 text-amber-600" />
                      Save as Customer
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Commercial & Accounting Traceability Card */}
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Receipt className="h-4 w-4 text-emerald-600" />
                <span>Commercial Traceability</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              {/* Linked Quotations */}
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block mb-1">
                  COMMERCIAL PROPOSALS ({linkedQuotations.length})
                </span>
                {linkedQuotations.length > 0 ? (
                  <div className="space-y-1.5">
                    {linkedQuotations.map((q) => (
                      <Link
                        key={q.id}
                        to={`/admin/quotations/${q.id}`}
                        className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 transition-colors"
                      >
                        <div>
                          <span className="font-mono font-bold text-magnavolt-navy block">{q.quotationNumber}</span>
                          <span className="text-[10px] text-slate-500">{q.totalAmountAed.toFixed(2)} AED</span>
                        </div>
                        <Badge variant="neutral">{String(q.status)}</Badge>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-slate-400 italic">No quotations issued yet.</p>
                    {String(request.status).toLowerCase() !== 'completed' && String(request.status) !== '6' && String(request.status) !== 'cancelled' && String(request.status) !== '7' && (
                      <Button
                        size="xs"
                        onClick={() => setIsCreateQuotationOpen(true)}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-wider text-[10px]"
                      >
                        <FileText className="w-3 h-3 mr-1 text-magnavolt-accent" />
                        + Create Commercial Quotation
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {/* Linked Invoices */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block mb-1">
                  FINANCIAL INVOICES ({linkedInvoices.length})
                </span>
                {linkedInvoices.length > 0 ? (
                  <div className="space-y-2">
                    {linkedInvoices.map((inv) => {
                      const amountPaid = inv.amountPaidAed ?? 0;
                      const balanceDue = inv.balanceDueAed ?? Math.max(0, inv.totalAmountAed - amountPaid);
                      const isPaid = inv.status === 3 || String(inv.status).toLowerCase() === 'paid' || balanceDue === 0;
                      const isPartiallyPaid = amountPaid > 0 && balanceDue > 0;

                      return (
                        <div key={inv.id} className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <Link to={`/admin/invoices/${inv.id}`} className="font-mono font-bold text-slate-900 text-xs hover:text-blue-700 underline">
                              {inv.invoiceNumber}
                            </Link>
                            {isPaid ? (
                              <Badge variant="success">PAID</Badge>
                            ) : isPartiallyPaid ? (
                              <Badge variant="warning" className="bg-amber-100 text-amber-900 border-amber-300">PARTIALLY PAID</Badge>
                            ) : (
                              <Badge variant="neutral">ISSUED / UNPAID</Badge>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono bg-white p-2 rounded border border-slate-100">
                            <div>
                              <span className="text-[9px] text-slate-400 font-sans block uppercase font-bold">Total</span>
                              <span className="font-bold text-slate-900">{inv.totalAmountAed.toFixed(2)}</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-emerald-600 font-sans block uppercase font-bold">Paid</span>
                              <span className="font-bold text-emerald-700">{amountPaid.toFixed(2)}</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-rose-500 font-sans block uppercase font-bold">Balance</span>
                              <span className="font-bold text-rose-700">{balanceDue.toFixed(2)}</span>
                            </div>
                          </div>
                          <div className="flex justify-end">
                            <Link to={`/admin/invoices/${inv.id}`}>
                              <Button size="xs" variant="outline" className="text-[10px] h-6 py-0 bg-white">
                                View Invoice ➔
                              </Button>
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-slate-400 italic">No invoices issued yet.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Assigned Technician Card */}
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <User className="h-4 w-4 text-magnavolt-accent" />
                <span>Assigned Technician</span>
              </CardTitle>
              <Button size="xs" variant="ghost" onClick={() => setIsAssignOpen(true)} className="text-xs font-bold text-amber-700 uppercase">
                {request.assignedStaffName ? 'Change' : 'Assign'}
              </Button>
            </CardHeader>
            <CardContent className="p-4 text-xs">
              {request.assignedStaffName ? (
                <div className="space-y-3">
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">
                      TECHNICIAN ASSIGNED
                    </span>
                    <p className="font-black text-slate-900 text-sm mt-0.5">{request.assignedStaffName}</p>
                    {request.assignedStaffPhone ? (
                      <p className="text-slate-600 font-mono text-xs mt-0.5">📞 {request.assignedStaffPhone}</p>
                    ) : (
                      <p className="text-amber-800 text-[11px] font-semibold mt-1.5 bg-amber-50 border border-amber-200 p-2 rounded-xs">
                        Technician contact number unavailable.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-3 border-t border-slate-100">
                    {request.assignedStaffPhone ? (
                      <>
                        <a
                          href={`tel:${request.assignedStaffPhone.replace(/[^\d+]/g, '')}`}
                          className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xs transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                          CALL TECHNICIAN
                        </a>

                        <a
                          href={buildTechnicianWhatsAppUrl(request) || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-[#25D366] hover:bg-emerald-600 text-slate-950 font-black text-[11px] uppercase tracking-wider rounded-xs transition-colors"
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5 mr-1.5 text-slate-950" />
                          SEND WORK DETAILS
                        </a>
                      </>
                    ) : (
                      <div className="w-full text-center p-2 bg-slate-100 border border-slate-200 rounded-xs text-slate-400 text-xs font-semibold">
                        Communication actions disabled
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 space-y-2">
                  <p className="text-slate-400 italic">No technician member assigned yet.</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsAssignOpen(true)}
                    className="w-full text-xs font-bold uppercase"
                  >
                    Assign Technician Member
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal 1: Dedicated Admin Override Dialog (Explicit Actions & Audit Protection) */}
      <Dialog
        isOpen={isAdminOverrideOpen}
        onClose={() => setIsAdminOverrideOpen(false)}
        title="Administrative Workflow Override"
      >
        <form onSubmit={handleAdminOverrideSubmit} className="space-y-4 pt-2">
          {/* Warning Callout */}
          <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-lg text-xs text-amber-950 space-y-2">
            <div className="flex items-center space-x-2 font-bold">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="uppercase tracking-wider font-mono">Administrative Exception Area</span>
            </div>
            <p className="text-xs text-amber-900 leading-relaxed">
              You are about to override the normal technician workflow for this service request. This should only be used when the technician cannot complete the required action because of an operational, device, connectivity, or other exceptional problem.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-amber-200/80 text-[11px] font-mono">
              <div>
                <span className="text-amber-700 font-bold block">Service Request:</span>
                <span className="font-bold text-slate-900">{request.referenceCode}</span>
              </div>
              <div>
                <span className="text-amber-700 font-bold block">Technician:</span>
                <span className="font-bold text-slate-900">{request.assignedStaffName || 'Unassigned'}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
              Select Authorized Override Action <span className="text-rose-600">*</span>
            </label>
            <select
              value={overrideAction}
              onChange={(e) => {
                const action = Number(e.target.value) as AdminOverrideAction;
                setOverrideAction(action);
                if (action === AdminOverrideAction.RecordDiagnosis) {
                  setOverrideDiagnosisFindings(request.diagnosticFindings || '');
                  setOverrideEstimatedLaborHours(String(request.estimatedLaborHours || '2.5'));
                  setOverrideRecommendedScope(request.recommendedScope || '');
                }
              }}
              className="w-full h-10 px-3 border border-slate-300 rounded-md text-xs font-bold focus:ring-2 focus:ring-slate-900 bg-white"
            >
              <option value={AdminOverrideAction.ForceWorkInProgress}>
                Force Status to Work In Progress
              </option>
              <option value={AdminOverrideAction.RecordDiagnosis}>
                Record Diagnostic Findings (On Behalf of Offline Technician)
              </option>
              <option value={AdminOverrideAction.OverrideCompletion}>
                Mark Service as Completed (Override Field Verification)
              </option>
              <option value={AdminOverrideAction.HoldServiceRequest}>
                Place Service Request On Hold
              </option>
              <option value={AdminOverrideAction.RevertToAssigned}>
                Revert Status to Technician Assigned (Pending Diagnostics)
              </option>
              <option value={AdminOverrideAction.UnassignAndReset}>
                Unassign Technician & Reset to Awaiting Assignment
              </option>
              <option value={AdminOverrideAction.CancelServiceRequest}>
                Cancel Service Request
              </option>
            </select>
          </div>

          {/* Conditional Diagnosis Fields for RecordDiagnosis Override */}
          {overrideAction === AdminOverrideAction.RecordDiagnosis && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  On-Site Diagnostic Findings <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Root cause findings observed on site..."
                  value={overrideDiagnosisFindings}
                  onChange={(e) => setOverrideDiagnosisFindings(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Estimated Labor (Hours)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={overrideEstimatedLaborHours}
                    onChange={(e) => setOverrideEstimatedLaborHours(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Recommended Scope & Parts
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Replace heating coil"
                    value={overrideRecommendedScope}
                    onChange={(e) => setOverrideRecommendedScope(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
              Mandatory Justification / Reason <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Technician finished repair on site but mobile device was offline; confirmed operational test with client facility manager..."
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-md text-xs font-mono font-medium focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
            <p className="text-[10px] text-slate-500 mt-1 font-sans">
              This reason will be permanently recorded in the immutable audit log and notified to the technician.
            </p>
          </div>

          {/* Mandatory Confirmation Checkbox */}
          <div className="p-3 bg-amber-500/10 border border-amber-300 rounded-md space-y-2">
            <div className="flex items-start space-x-2">
              <input
                type="checkbox"
                id="overrideConfirmationCheckbox"
                checked={overrideConfirmed}
                onChange={(e) => setOverrideConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-amber-400 text-amber-600 focus:ring-amber-500 cursor-pointer"
              />
              <label htmlFor="overrideConfirmationCheckbox" className="text-xs font-bold text-amber-950 leading-snug cursor-pointer select-none">
                I understand that I am overriding the technician workflow for this service request.
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsAdminOverrideOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!overrideReason.trim() || !overrideConfirmed}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs uppercase cursor-pointer"
              isLoading={adminOverrideMutation.isPending}
            >
              Confirm Override
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Assign Staff Dialog */}
      <Dialog isOpen={isAssignOpen} onClose={() => setIsAssignOpen(false)} title="Assign Technician to Service Request">
        <form onSubmit={handleAssignSubmit} className="space-y-4 pt-2">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-500 block">Service Request Reference:</span>
            <span className="font-mono font-bold text-slate-900">{request.referenceCode}</span>
            <span className="text-slate-400 block">— {request.customerName}</span>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            <label className="block text-xs font-bold text-slate-700 uppercase">Select Field Technician</label>
            {(staffList || []).map((st) => {
              const isSelected = selectedStaffId === st.id;
              const isAccountActive = st.isActive ?? true;
              const assignedCount = st.activeJobsCount ?? 0;
              const activeCount = st.activeJobsCount ?? 0;
              const waitingCount = st.waitingJobsCount ?? 0;

              return (
                <div
                  key={st.id}
                  onClick={() => isAccountActive && setSelectedStaffId(st.id)}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    !isAccountActive
                      ? 'border-slate-200 bg-slate-50/60 opacity-60 cursor-not-allowed'
                      : isSelected
                      ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-900/10 cursor-pointer'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-xs">{st.staffName}</span>
                        {!isAccountActive && (
                          <span className="px-1.5 py-0.2 text-[9px] font-bold bg-slate-200 text-slate-600 rounded">
                            Deactivated
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{st.expertise || 'Field Technician'}</p>
                      {st.phoneNumber && (
                        <p className="text-[10px] font-mono text-slate-400 mt-0.5">{st.phoneNumber}</p>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      {isAccountActive ? (
                        <>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {assignedCount} {assignedCount === 1 ? 'Job' : 'Jobs'}
                          </span>
                          <button
                            type="button"
                            className={`px-2.5 py-1 rounded text-xs font-bold transition-all ${
                              isSelected
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            {isSelected ? 'Selected ✓' : 'Select'}
                          </button>
                        </>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                          INACTIVE
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Workload Breakdown */}
                  {isAccountActive && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100">
                      <div className="flex items-center space-x-3 text-[11px]">
                        <span className="text-slate-500">
                          Assigned: <strong className="text-slate-900">{assignedCount}</strong>
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-500">
                          Active: <strong className="text-sky-700">{activeCount}</strong>
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-500">
                          Waiting: <strong className="text-amber-700">{waitingCount}</strong>
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!selectedStaffId}
              className="bg-brand-orange hover:bg-[#c98b3c] text-white font-bold"
              isLoading={assignMutation.isPending}
            >
              Assign Selected Technician
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Record Diagnostic Findings Dialog */}
      <Dialog isOpen={isDiagnosisOpen} onClose={() => setIsDiagnosisOpen(false)} title="Record Technical Diagnostic Findings">
        <form onSubmit={handleDiagnosisSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
              Diagnostic Findings & Root Cause <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Main drive motor bearing seized causing high current draw and circuit breaker trip..."
              value={diagnosticFindings}
              onChange={(e) => setDiagnosticFindings(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-xs text-xs font-mono font-medium focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
              Recommended Scope of Work & Parts Needed <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Replace main drive motor assembly (PRT-ELX-003), recalibrate inverter board, test under full load..."
              value={recommendedScope}
              onChange={(e) => setRecommendedScope(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-xs text-xs font-mono font-medium focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
              Estimated Technician Labor Hours <span className="text-rose-600">*</span>
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="100"
              required
              value={estimatedLaborHours}
              onChange={(e) => setEstimatedLaborHours(e.target.value)}
              className="w-full h-10 px-3 border border-slate-300 rounded-xs text-xs font-mono font-bold focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsDiagnosisOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-[#0B1528] hover:bg-slate-800 text-white font-extrabold text-xs uppercase"
              isLoading={diagnosisMutation.isPending}
            >
              Save Diagnostic Findings ➔
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 4: Service Completion & Closure */}
      <Dialog
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        title={`Service Completion & Equipment Log — ${request.referenceCode}`}
      >
        <form onSubmit={handleCompletionSubmit} className="space-y-4 pt-2">
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xs flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-900">Equipment Target:</span>
            <span className="text-xs font-mono font-black text-emerald-950">
              {request.equipmentSummary || 'General Facility Service'}
            </span>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
              Actual Work Completed Notes <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              rows={4}
              placeholder="Describe actual work performed on site, parts replaced, and final test results..."
              value={completionNotes}
              onChange={(e) => setCompletionNotes(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-xs text-xs font-mono font-medium focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsCompletionOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs uppercase"
              isLoading={completeMutation.isPending}
            >
              Confirm Completion & Close Ticket ➔
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 5: Create Quotation Modal */}
      <CreateQuotationModal
        isOpen={isCreateQuotationOpen}
        onClose={() => setIsCreateQuotationOpen(false)}
        preselectedServiceRequestId={requestId}
        onSuccess={(quotationId) =>
          navigate(`/admin/quotations/${quotationId}?serviceRequestId=${requestId}&returnTo=serviceRequest`)
        }
      />
    </div>
  );
}
