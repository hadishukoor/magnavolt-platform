import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  useServiceRequestDetail,
  useUpdateServiceRequestStatus,
  useAssignStaff,
  useRecordDiagnosis,
  useCompleteServiceRequest,
} from '../../features/servicerequests/hooks/useServiceRequests';
import { useQuery } from '@tanstack/react-query';
import { staffService } from '../../services/staffService';
import { ServicePriority, ServiceRequestStatus } from '../../types/serviceRequest.types';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonCard } from '../../components/ui/Skeleton';
import {
  Wrench,
  User,
  Building,
  ArrowLeft,
  FileText,
  UserCheck,
  AlertCircle,
  Cog,
  CheckCircle2,
  Stethoscope,
  Phone,
  MessageSquare,
  XCircle,
  CheckSquare,
  Clock,
} from 'lucide-react';
import { ServiceRequestDto } from '../../types/serviceRequest.types';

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

  const priorityLabel = typeof sr.priority === 'number'
    ? (['Low', 'Medium', 'High', 'Emergency'][sr.priority] || 'Routine')
    : String(sr.priority);

  lines.push('Priority:');
  lines.push(priorityLabel);
  lines.push('');

  if (sr.preferredVisitDate) {
    try {
      const visitDateFormatted = new Date(sr.preferredVisitDate).toLocaleString('en-AE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      lines.push('Preferred Visit:');
      lines.push(visitDateFormatted);
      lines.push('');
    } catch {
      // Omit if invalid date
    }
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
  const { data: staffList } = useQuery({ queryKey: ['staff'], queryFn: () => staffService.getAll(true) });
  const statusMutation = useUpdateServiceRequestStatus();
  const assignMutation = useAssignStaff();
  const diagnosisMutation = useRecordDiagnosis();
  const completeMutation = useCompleteServiceRequest();

  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<number>(0);

  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState<number>(0);

  // Diagnosis Modal State
  const [isDiagnosisOpen, setIsDiagnosisOpen] = useState(false);
  const [diagnosticFindings, setDiagnosticFindings] = useState('');
  const [recommendedScope, setRecommendedScope] = useState('');
  const [estimatedLaborHours, setEstimatedLaborHours] = useState('2.5');

  // Service Completion Modal State
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [completionNotes, setCompletionNotes] = useState('');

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

  const handleRejectTicket = async () => {
    if (!request) return;
    if (window.confirm(`Are you sure you want to reject and cancel ticket ${request.referenceCode}?`)) {
      await statusMutation.mutateAsync({
        id: request.id,
        data: { status: 7 }, // 7 = Cancelled
      });
    }
  };

  const getPriorityBadge = (priority: ServicePriority) => {
    const val = typeof priority === 'string' ? priority.toLowerCase() : priority;
    if (val === 'emergency' || val === 3) return <Badge variant="destructive">Emergency</Badge>;
    if (val === 'high' || val === 2) return <Badge variant="warning">High Priority</Badge>;
    if (val === 'medium' || val === 1) return <Badge variant="info">Medium</Badge>;
    return <Badge variant="neutral">Low</Badge>;
  };

  const getStatusBadge = (status: ServiceRequestStatus) => {
    const s = typeof status === 'string' ? status : String(status);
    switch (s.toLowerCase()) {
      case 'pending':
      case '0':
        return <Badge variant="warning">Pending Inspection</Badge>;
      case 'inspectionassigned':
      case '1':
        return <Badge variant="info">Technician Assigned</Badge>;
      case 'indiagnosis':
      case '2':
        return <Badge variant="info">In Diagnosis</Badge>;
      case 'quotationpending':
      case '3':
        return <Badge variant="warning">Quotation Pending</Badge>;
      case 'quotationapproved':
      case '4':
        return <Badge variant="success">Quotation Approved</Badge>;
      case 'inrepair':
      case '5':
        return <Badge variant="info">In Repair</Badge>;
      case 'completed':
      case '6':
        return <Badge variant="success">Completed</Badge>;
      case 'cancelled':
      case '7':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="neutral">{s}</Badge>;
    }
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;
    await statusMutation.mutateAsync({
      id: request.id,
      data: { status: Number(selectedStatus) },
    });
    setIsStatusOpen(false);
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
          <AlertCircle className="mx-auto h-8 w-8 text-red-500 mb-2" />
          <p className="font-bold text-red-900 text-sm">Service Request Ticket Not Found</p>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/servicerequests')} className="mt-4">
            Back to Requests
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        title={`Ticket ${request.referenceCode}`}
        subtitle={`Logged on ${new Date(request.createdAt).toLocaleDateString()} for ${request.customerName}`}
        action={
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsStatusOpen(true)}
              className="text-xs border-slate-300 bg-white"
            >
              Update Status
            </Button>
            <Link to={`/admin/quotations?serviceRequestId=${request.id}`}>
              <Button size="sm" className="text-xs bg-magnavolt-navy hover:bg-slate-800 text-white">
                <FileText className="h-3.5 w-3.5 mr-1" /> Quotations for Request
              </Button>
            </Link>
          </div>
        }
      />

      <div className="flex items-center justify-between">
        <Link
          to="/admin/servicerequests"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back to Service Requests Ledger
        </Link>
        <div className="flex items-center space-x-2">
          {getPriorityBadge(request.priority)}
          {getStatusBadge(request.status)}
        </div>
      </div>

      {/* NEXT OPERATIONAL ACTION BAR */}
      <Card className="border-amber-200 bg-amber-50/50 shadow-xs">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-amber-100 border border-amber-300 rounded-xs flex items-center justify-center text-amber-800 shrink-0 font-extrabold text-xs">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-800 block font-mono">
                CURRENT OPERATIONAL STAGE
              </span>
              <h4 className="text-sm font-bold text-slate-900">
                {String(request.status).toLowerCase() === 'pending' || String(request.status) === '0' || String(request.status) === '1'
                  ? 'Stage 1: Incoming Request — Pending Initial Admin Review & Technician Assignment'
                  : String(request.status).toLowerCase() === 'inspectionassigned' || String(request.status) === '2'
                  ? 'Stage 2: Technician Assigned — On-Site Inspection & Diagnostic Findings Pending'
                  : String(request.status).toLowerCase() === 'indiagnosis' || String(request.status) === '3'
                  ? 'Stage 3: Diagnostic Findings Recorded — Ready for Commercial Quotation Generation'
                  : `Stage: ${request.status}`}
              </h4>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {(String(request.status).toLowerCase() === 'pending' || String(request.status) === '0' || String(request.status) === '1') && (
              <>
                <Button
                  size="sm"
                  onClick={() => setIsAssignOpen(true)}
                  className="bg-[#0B1528] hover:bg-slate-800 text-white font-extrabold text-xs uppercase tracking-wider rounded-xs px-4"
                >
                  <UserCheck className="w-4 h-4 mr-1 text-[#E09C47]" />
                  ACCEPT TICKET & ASSIGN STAFF
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleRejectTicket}
                  className="border-rose-300 text-rose-700 hover:bg-rose-50 font-bold text-xs uppercase rounded-xs"
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  REJECT TICKET
                </Button>
              </>
            )}

            {(String(request.status).toLowerCase() === 'inspectionassigned' || String(request.status) === '2') && (
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  onClick={() => setIsDiagnosisOpen(true)}
                  className="bg-[#0B1528] hover:bg-slate-800 text-white font-extrabold text-xs uppercase tracking-wider rounded-xs px-4"
                >
                  <Stethoscope className="w-4 h-4 mr-1 text-[#E09C47]" />
                  RECORD DIAGNOSTIC FINDINGS
                </Button>
                {request.diagnosticFindings && (
                  <Button
                    size="sm"
                    onClick={() => navigate(`/admin/quotations?serviceRequestId=${request.id}`)}
                    className="bg-[#E09C47] hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xs px-4"
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    GENERATE COMMERCIAL QUOTATION ➔
                  </Button>
                )}
              </div>
            )}

            {(String(request.status).toLowerCase() === 'indiagnosis' || String(request.status) === 'quoted' || String(request.status) === '3') && (
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  onClick={() => setIsDiagnosisOpen(true)}
                  variant="outline"
                  className="border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs uppercase rounded-xs"
                >
                  <Stethoscope className="w-4 h-4 mr-1 text-slate-600" />
                  UPDATE DIAGNOSIS
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigate(`/admin/quotations?serviceRequestId=${request.id}`)}
                  className="bg-[#0B1528] hover:bg-slate-800 text-white font-extrabold text-xs uppercase tracking-wider rounded-xs px-4"
                >
                  <FileText className="w-4 h-4 mr-1 text-[#E09C47]" />
                  GENERATE COMMERCIAL QUOTATION ➔
                </Button>
              </div>
            )}

            {(String(request.status).toLowerCase() === 'inprogress' || String(request.status) === '4') && (
              <Button
                size="sm"
                onClick={() => {
                  setCompletionNotes(request.recommendedScope || request.diagnosticFindings || 'Service work performed according to approved quotation scope.');
                  setIsCompletionOpen(true);
                }}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs uppercase tracking-wider rounded-xs px-4"
              >
                <CheckSquare className="w-4 h-4 mr-1" />
                MARK SERVICE COMPLETED & CLOSE ➔
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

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
                  {request.diagnosedAt && (
                    <span className="text-[10px] font-mono text-emerald-800 font-normal">
                      Recorded: {new Date(request.diagnosedAt).toLocaleString()}
                    </span>
                  )}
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

              <div className="grid grid-cols-2 gap-4 text-xs text-slate-600 border-t border-slate-100 pt-4">
                <div>
                  <span className="font-semibold text-slate-500 uppercase text-[10px]">Preferred Visit Date:</span>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {request.preferredVisitDate
                      ? new Date(request.preferredVisitDate).toLocaleDateString()
                      : 'Immediate Dispatch Required'}
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-slate-500 uppercase text-[10px]">Ticket Created:</span>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {new Date(request.createdAt).toLocaleString()}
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

          {/* Secure Service Request Attachments Card */}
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
                        <span className="text-[10px] text-slate-500">{(att.fileSize / 1024).toFixed(1)} KB • Uploaded {new Date(att.createdAt).toLocaleDateString()}</span>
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
        </div>

        {/* Right Column: Customer & Assigned Staff Cards (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Customer Account Info */}
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <UserCheck className="h-4 w-4 text-magnavolt-navy" />
                <span>Customer Account Info</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-semibold">Customer Name</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">{request.customerName}</p>
              </div>
              {request.companyName && (
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Commercial Account</span>
                  <p className="font-semibold text-slate-900 mt-0.5 flex items-center">
                    <Building className="h-3.5 w-3.5 mr-1 text-slate-400" />
                    {request.companyName}
                  </p>
                </div>
              )}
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
                Change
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
                          <MessageSquare className="w-3.5 h-3.5 mr-1.5 text-slate-950" />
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

      {/* Modal 1: Update Status Dialog */}
      <Dialog isOpen={isStatusOpen} onClose={() => setIsStatusOpen(false)} title="Update Ticket Workflow Status">
        <form onSubmit={handleStatusSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Workflow Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(Number(e.target.value))}
              className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            >
              <option value={0}>Pending Inspection</option>
              <option value={1}>Technician Assigned</option>
              <option value={2}>In Diagnosis</option>
              <option value={3}>Quotation Pending</option>
              <option value={4}>Quotation Approved</option>
              <option value={5}>In Repair</option>
              <option value={6}>Completed</option>
              <option value={7}>Cancelled</option>
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsStatusOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-magnavolt-navy hover:bg-slate-800 text-white"
              isLoading={statusMutation.isPending}
            >
              Update Status
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Assign Staff Dialog */}
      <Dialog isOpen={isAssignOpen} onClose={() => setIsAssignOpen(false)} title="Assign Technician Member">
        <form onSubmit={handleAssignSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Staff Member</label>
            <select
              required
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(Number(e.target.value))}
              className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            >
              <option value={0}>-- Select Technician --</option>
              {(staffList || []).map((st) => (
                <option key={st.id} value={st.id}>
                  {st.staffName} ({st.expertise})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-magnavolt-navy hover:bg-slate-800 text-white"
              isLoading={assignMutation.isPending}
            >
              Confirm Staff Assignment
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
    </div>
  );
}
