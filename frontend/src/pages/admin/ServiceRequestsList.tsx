import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  useServiceRequests,
  useCreateServiceRequest,
  useAssignStaff,
} from '../../features/servicerequests/hooks/useServiceRequests';
import { staffService } from '../../services/staffService';
import { ServiceRequestDto, ServicePriority, ServiceRequestStatus } from '../../types/serviceRequest.types';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonTable } from '../../components/ui/Skeleton';
import {
  Plus,
  Search,
  Filter,
  Eye,
  UserPlus,
  RefreshCw,
  Wrench,
  AlertCircle,
  User,
  Building,
} from 'lucide-react';

export function ServiceRequestsList() {
  const { data: requests, isLoading, isError, refetch } = useServiceRequests();
  const { data: staffList } = useQuery({ queryKey: ['staff'], queryFn: () => staffService.getAll(true) });
  const createMutation = useCreateServiceRequest();
  const assignMutation = useAssignStaff();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');

  // Modal Dialog States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [assignTarget, setAssignTarget] = useState<ServiceRequestDto | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<number>(0);

  // Form State for Creation
  const [createForm, setCreateForm] = useState({
    customerId: 1,
    priority: 1, // Medium
    problemDescription: '',
    preferredVisitDate: '',
  });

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

  // Filter Logic
  const filteredRequests = (requests || []).filter((req) => {
    const matchesSearch =
      req.referenceCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.companyName && req.companyName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      req.problemDescription.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || String(req.status).toLowerCase() === statusFilter.toLowerCase();
    const matchesPriority = priorityFilter === 'ALL' || String(req.priority).toLowerCase() === priorityFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.problemDescription.trim()) return;
    await createMutation.mutateAsync({
      customerId: createForm.customerId,
      priority: Number(createForm.priority),
      problemDescription: createForm.problemDescription,
      preferredVisitDate: createForm.preferredVisitDate ? new Date(createForm.preferredVisitDate).toISOString() : undefined,
    });
    setIsCreateOpen(false);
    setCreateForm({ customerId: 1, priority: 1, problemDescription: '', preferredVisitDate: '' });
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTarget || !selectedStaffId) return;
    await assignMutation.mutateAsync({
      id: assignTarget.id,
      data: { staffMemberId: Number(selectedStaffId) },
    });
    setAssignTarget(null);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Service Requests Ledger"
        subtitle="Commercial Machinery Inspection & Maintenance Job Tickets"
        action={
          <Button
            size="sm"
            onClick={() => setIsCreateOpen(true)}
            className="text-xs bg-magnavolt-navy hover:bg-slate-800 text-white"
          >
            <Plus className="h-4 w-4 mr-1.5" /> Log Service Request
          </Button>
        }
      />

      {/* Filters & Search Control Bar */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardContent className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search ref code, customer, company..."
              className="pl-9 h-9 text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-slate-400" />
              <span className="text-xs font-semibold text-slate-600">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="ALL">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="InspectionAssigned">Assigned</option>
                <option value="InDiagnosis">In Diagnosis</option>
                <option value="QuotationPending">Quotation Pending</option>
                <option value="QuotationApproved">Quotation Approved</option>
                <option value="InRepair">In Repair</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-600">Priority:</span>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="ALL">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>

            <Button size="sm" variant="ghost" onClick={() => refetch()} className="text-xs text-slate-500">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Data Table */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base font-bold text-slate-900">
            Active Maintenance Tickets ({filteredRequests.length})
          </CardTitle>
          <Badge variant="neutral">Live Ledger</Badge>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <SkeletonTable rows={5} />
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-xs text-red-600 space-y-2">
              <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
              <p className="font-bold">Failed to load service requests from backend host.</p>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                Retry Fetch
              </Button>
            </div>
          ) : filteredRequests.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Ref Code</th>
                    <th className="py-3 px-4">Customer / Company</th>
                    <th className="py-3 px-4">Problem Summary</th>
                    <th className="py-3 px-3 text-center">Priority</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4">Assigned Staff</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">{req.referenceCode}</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">{req.customerName}</span>
                          {req.companyName && (
                            <span className="text-[11px] text-slate-500 flex items-center mt-0.5">
                              <Building className="h-3 w-3 mr-1 text-slate-400" />
                              {req.companyName}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-xs truncate">{req.problemDescription}</td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">{getPriorityBadge(req.priority)}</td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">{getStatusBadge(req.status)}</td>
                      <td className="py-3 px-4 text-slate-700">
                        {req.assignedStaffName ? (
                          <div className="flex items-center space-x-1.5 text-slate-900 font-semibold whitespace-nowrap">
                            <User className="h-3.5 w-3.5 text-magnavolt-navy" />
                            <span>{req.assignedStaffName}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic whitespace-nowrap">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                        <Link to={`/admin/servicerequests/${req.id}`}>
                          <Button size="sm" variant="ghost" className="h-8 px-2 text-slate-600 hover:text-slate-900">
                            <Eye className="h-3.5 w-3.5 mr-1" /> View
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setAssignTarget(req);
                            setSelectedStaffId(req.assignedStaffMemberId || 0);
                          }}
                          className="h-8 px-2 text-amber-700 hover:text-amber-900 hover:bg-amber-50"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <Wrench className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700">No Service Requests Found</p>
              <p>No maintenance tickets match the selected filter criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal 1: Log Service Request Dialog */}
      <Dialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Log New Maintenance Service Request">
        <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Customer Account</label>
            <select
              value={createForm.customerId}
              onChange={(e) => setCreateForm({ ...createForm, customerId: Number(e.target.value) })}
              className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            >
              <option value={1}>Customer #1 (Primary Commercial Account)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Job Priority</label>
            <select
              value={createForm.priority}
              onChange={(e) => setCreateForm({ ...createForm, priority: Number(e.target.value) })}
              className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            >
              <option value={0}>Low</option>
              <option value={1}>Medium</option>
              <option value={2}>High</option>
              <option value={3}>Emergency</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred On-Site Visit Date</label>
            <input
              type="date"
              value={createForm.preferredVisitDate}
              onChange={(e) => setCreateForm({ ...createForm, preferredVisitDate: e.target.value })}
              className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Problem Description</label>
            <textarea
              required
              rows={3}
              placeholder="Describe issue (e.g. Industrial washer drum vibration and error code E-04)..."
              value={createForm.problemDescription}
              onChange={(e) => setCreateForm({ ...createForm, problemDescription: e.target.value })}
              className="w-full p-3 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-magnavolt-navy hover:bg-slate-800 text-white"
              isLoading={createMutation.isPending}
            >
              Create Service Request
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Assign Technician Staff Dialog */}
      <Dialog
        isOpen={!!assignTarget}
        onClose={() => setAssignTarget(null)}
        title={`Assign Staff — ${assignTarget?.referenceCode || ''}`}
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Technician Member</label>
            <select
              required
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(Number(e.target.value))}
              className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            >
              <option value={0}>-- Select Staff Member --</option>
              {(staffList || []).map((st) => (
                <option key={st.id} value={st.id}>
                  {st.staffName} ({st.expertise})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setAssignTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-magnavolt-navy hover:bg-slate-800 text-white"
              isLoading={assignMutation.isPending}
            >
              Confirm Assignment
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
