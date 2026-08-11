import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  useServiceRequestDetail,
  useUpdateServiceRequestStatus,
  useAssignStaff,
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
} from 'lucide-react';

export function ServiceRequestDetail() {
  const { id } = useParams<{ id: string }>();
  const requestId = Number(id);
  const navigate = useNavigate();

  const { data: request, isLoading, isError } = useServiceRequestDetail(requestId);
  const { data: staffList } = useQuery({ queryKey: ['staff'], queryFn: () => staffService.getAll(true) });
  const statusMutation = useUpdateServiceRequestStatus();
  const assignMutation = useAssignStaff();

  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<number>(0);

  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState<number>(0);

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

      {/* Main Grid: Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Customer & Problem Summary (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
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
              <Button size="xs" variant="ghost" onClick={() => setIsAssignOpen(true)} className="text-xs text-amber-700">
                Change
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-2 text-xs">
              {request.assignedStaffName ? (
                <>
                  <p className="font-bold text-slate-900 text-sm">{request.assignedStaffName}</p>
                  {request.assignedStaffPhone && (
                    <p className="text-slate-500 font-mono">📞 {request.assignedStaffPhone}</p>
                  )}
                </>
              ) : (
                <div className="text-center py-4 space-y-2">
                  <p className="text-slate-400 italic">No technician member assigned yet.</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsAssignOpen(true)}
                    className="w-full text-xs"
                  >
                    Assign Staff Member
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
    </div>
  );
}
