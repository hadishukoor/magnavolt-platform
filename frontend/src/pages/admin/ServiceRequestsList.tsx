import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  useServiceRequests,
  useCreateServiceRequest,
  useAssignStaff,
} from '../../features/servicerequests/hooks/useServiceRequests';
import { staffService } from '../../services/staffService';
import { customerService } from '../../services/customerService';
import { ServiceRequestDto, ServicePriority } from '../../types/serviceRequest.types';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { QuickFixBadge } from '../../components/common/QuickFixBadge';
import { getServiceRequestOperationalInfo } from '../../utils/serviceRequestWorkflowUtils';
import { normalizeServiceRequestStatus, isServiceRequestActive, isServiceRequestCompleted } from '../../utils/serviceRequestStatusUtils';
import { formatUaeDateAndStackedTime } from '../../utils/dateUtils';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { ServiceLocationFields } from '../../components/common/ServiceLocationFields';
import { ClientSelector } from '../../components/common/ClientSelector';
import { ClientLocationSelector } from '../../components/common/ClientLocationSelector';
import { ClientSummaryCard } from '../../components/common/ClientSummaryCard';
import { ClientAddLocationModal } from '../../components/common/ClientAddLocationModal';
import { CustomerSearchDto, CustomerDetailDto, CustomerLocationDto } from '../../services/customerService';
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
  MapPin,
  Clock,
  Zap,
  Phone,
  ShieldCheck,
} from 'lucide-react';

export function ServiceRequestsList() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const customerIdParam = searchParams.get('newForCustomer') || searchParams.get('customerId');
  const { data: requests, isLoading, isError, refetch } = useServiceRequests();
  const { data: staffList, refetch: refetchStaff } = useQuery({
    queryKey: ['staff'],
    queryFn: () => staffService.getAll(true),
  });

  const createMutation = useCreateServiceRequest();
  const assignMutation = useAssignStaff();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  // Modal Dialog States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [assignTarget, setAssignTarget] = useState<ServiceRequestDto | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<number>(0);

  // Central Customer & Location State for Create Form
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerSearchDto | CustomerDetailDto | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<CustomerLocationDto | null>(null);
  const [isAddLocationOpen, setIsAddLocationOpen] = useState(false);
  const [createAssignedStaffId, setCreateAssignedStaffId] = useState<number | null>(null);

  // Form State for Phone / WhatsApp Intake
  const [createForm, setCreateForm] = useState({
    customerId: null as number | null,
    equipmentId: null as number | null,
    serviceType: 'Standard' as 'Standard' | 'QuickFix',
    businessName: '',
    contactPerson: '',
    phone: '',
    whatsAppNumber: '',
    locationName: '',
    locationArea: 'Dubai',
    serviceAddress: '',
    landmarkNotes: '',
    mapUrl: '',
    equipmentType: '',
    equipmentModel: '',
    problemDescription: '',
    priority: 2, // Medium / Normal
    preferredVisitDate: '',
    additionalNotes: '',
  });

  const resetForm = () => {
    setSelectedCustomer(null);
    setSelectedLocation(null);
    setCreateAssignedStaffId(null);
    setCreateForm({
      customerId: null,
      equipmentId: null,
      serviceType: 'Standard',
      businessName: '',
      contactPerson: '',
      phone: '',
      whatsAppNumber: '',
      locationName: '',
      locationArea: 'Dubai',
      serviceAddress: '',
      landmarkNotes: '',
      mapUrl: '',
      equipmentType: '',
      equipmentModel: '',
      problemDescription: '',
      priority: 2,
      preferredVisitDate: '',
      additionalNotes: '',
    });
  };

  const handleSelectCustomer = (customer: CustomerSearchDto | CustomerDetailDto | null) => {
    setSelectedCustomer(customer);
    if (!customer) {
      setSelectedLocation(null);
      setCreateForm((prev) => ({
        ...prev,
        customerId: null,
        equipmentId: null,
      }));
      return;
    }

    const primaryLoc = customer.locations?.find((l) => l.isPrimary) || customer.locations?.[0] || null;
    setSelectedLocation(primaryLoc);

    setCreateForm((prev) => ({
      ...prev,
      customerId: customer.id,
      businessName: customer.companyName || customer.fullName,
      contactPerson: customer.fullName || `${customer.firstName} ${customer.lastName}`.trim(),
      phone: customer.phone,
      whatsAppNumber: customer.phone,
      locationName: primaryLoc?.locationName || customer.companyName || '',
      locationArea: primaryLoc?.area || primaryLoc?.city || customer.primaryArea || 'Dubai',
      serviceAddress: primaryLoc?.address || customer.primaryAddress || '',
      landmarkNotes: primaryLoc?.landmarkNotes || '',
      mapUrl: primaryLoc?.mapUrl || '',
    }));
  };

  useEffect(() => {
    if (customerIdParam) {
      const cId = Number(customerIdParam);
      if (!isNaN(cId) && cId > 0) {
        customerService.getById(cId).then((cust) => {
          if (cust) {
            handleSelectCustomer(cust);
            setIsCreateOpen(true);
          }
        }).catch(() => {});
      }
    }
  }, [customerIdParam]);
  const handleSelectLocation = (loc: CustomerLocationDto | null) => {
    setSelectedLocation(loc);
    if (loc) {
      setCreateForm((prev) => ({
        ...prev,
        locationName: loc.locationName,
        serviceAddress: loc.address,
        locationArea: loc.area || loc.city,
        landmarkNotes: loc.landmarkNotes || '',
        mapUrl: loc.mapUrl || '',
      }));
    }
  };

  const getPriorityBadge = (priority: ServicePriority) => {
    return <PriorityBadge priority={priority} size="xs" />;
  };

  const getServiceTypeBadge = (type?: any) => {
    const t = String(type || '').toLowerCase();
    if (t === 'quickfix' || t === '2') {
      return <QuickFixBadge size="xs" />;
    }
    return (
      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
        STANDARD
      </span>
    );
  };

  // Operational Tab Filter State
  const [operationalTab, setOperationalTab] = useState<'ALL' | 'ACTIVE' | 'ASSIGNED' | 'UNASSIGNED' | 'COMPLETED'>('ALL');

  const counts = {
    all: (requests || []).length,
    active: (requests || []).filter((r) => isServiceRequestActive(r.status)).length,
    assigned: (requests || []).filter((r) => !!r.assignedStaffMemberId).length,
    unassigned: (requests || []).filter((r) => !r.assignedStaffMemberId).length,
    completed: (requests || []).filter((r) => isServiceRequestCompleted(r.status)).length,
  };

  // Filter Logic
  const filteredRequests = (requests || []).filter((req) => {
    // 1. Operational Tab Filter
    if (operationalTab === 'ACTIVE') {
      if (!isServiceRequestActive(req.status)) return false;
    } else if (operationalTab === 'ASSIGNED') {
      if (!req.assignedStaffMemberId) return false;
    } else if (operationalTab === 'UNASSIGNED') {
      if (req.assignedStaffMemberId) return false;
    } else if (operationalTab === 'COMPLETED') {
      if (!isServiceRequestCompleted(req.status)) return false;
    }

    // 2. Search Term
    const matchesSearch =
      req.referenceCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.companyName && req.companyName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (req.customerPhone && req.customerPhone.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (req.equipmentSummary && req.equipmentSummary.toLowerCase().includes(searchTerm.toLowerCase())) ||
      req.problemDescription.toLowerCase().includes(searchTerm.toLowerCase());

    const normalizedStatus = normalizeServiceRequestStatus(req.status);
    const matchesStatus =
      statusFilter === 'ALL' ||
      normalizedStatus === statusFilter;

    const sPriority = String(req.priority).toLowerCase();
    const matchesPriority =
      priorityFilter === 'ALL' ||
      sPriority === priorityFilter.toLowerCase() ||
      (priorityFilter === 'Normal' && (sPriority === 'medium' || sPriority === '2' || sPriority === 'normal')) ||
      (priorityFilter === 'Low' && (sPriority === '1' || sPriority === 'low')) ||
      (priorityFilter === 'High' && (sPriority === '3' || sPriority === 'high')) ||
      (priorityFilter === 'Emergency' && (sPriority === '4' || sPriority === 'emergency'));

    const matchesType =
      typeFilter === 'ALL' ||
      (typeFilter === 'QuickFix' && (String(req.serviceType).toLowerCase() === 'quickfix' || String(req.serviceType) === '2')) ||
      (typeFilter === 'Standard' && (String(req.serviceType).toLowerCase() === 'standard' || String(req.serviceType) === '1' || !req.serviceType));

    return matchesSearch && matchesStatus && matchesPriority && matchesType;
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.problemDescription.trim()) return;
    if (!selectedCustomer && !createForm.customerId && (!createForm.businessName.trim() || !createForm.phone.trim() || !createForm.locationArea.trim() || !createForm.serviceAddress.trim())) {
      return;
    }

    const res = await createMutation.mutateAsync({
      customerId: selectedCustomer?.id || createForm.customerId,
      equipmentId: createForm.equipmentId || undefined,
      assignedStaffMemberId: createAssignedStaffId || undefined,
      businessName: createForm.businessName.trim() || undefined,
      contactPerson: createForm.contactPerson.trim() || undefined,
      phone: createForm.phone.trim() || undefined,
      whatsAppNumber: createForm.whatsAppNumber.trim() || undefined,
      locationName: createForm.locationName.trim() || undefined,
      locationArea: createForm.locationArea.trim() || undefined,
      serviceAddress: createForm.serviceAddress.trim() || undefined,
      landmarkNotes: createForm.landmarkNotes.trim() || undefined,
      mapUrl: createForm.mapUrl.trim() || undefined,
      equipmentType: createForm.equipmentType.trim() || undefined,
      equipmentModel: createForm.equipmentModel.trim() || undefined,
      problemDescription: createForm.problemDescription.trim(),
      priority: Number(createForm.priority),
      preferredVisitDate: createForm.preferredVisitDate ? new Date(createForm.preferredVisitDate).toISOString() : undefined,
      additionalNotes: createForm.additionalNotes.trim() || undefined,
      serviceType: createForm.serviceType,
    });

    setIsCreateOpen(false);
    resetForm();
    if (res?.id) {
      navigate(`/admin/servicerequests/${res.id}`);
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTarget || !selectedStaffId) return;
    await assignMutation.mutateAsync({
      id: assignTarget.id,
      data: { staffMemberId: Number(selectedStaffId) },
    });
    setAssignTarget(null);
    setSelectedStaffId(0);
    refetchStaff();
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Service Requests Ledger"
        subtitle="Commercial Machinery Inspection & Maintenance Job Tickets"
        action={
          <Button
            size="sm"
            onClick={() => {
              resetForm();
              setIsCreateOpen(true);
            }}
            className="w-full sm:w-auto bg-brand-orange hover:bg-[#CD832A] text-white font-bold"
          >
            <Plus className="h-4 w-4 mr-1.5" /> Log Service Request
          </Button>
        }
      />

      {/* 5 Operational Views / Filter Tabs Bar */}
      <div className="flex overflow-x-auto scrollbar-none space-x-2 p-1.5 bg-slate-100/80 rounded-xl border border-slate-200">
        {[
          { key: 'ALL', label: '1. ALL JOBS', count: counts.all },
          { key: 'ACTIVE', label: '2. ACTIVE JOBS', count: counts.active },
          { key: 'ASSIGNED', label: '3. ASSIGNED JOBS', count: counts.assigned },
          { key: 'UNASSIGNED', label: '4. UNASSIGNED JOBS', count: counts.unassigned },
          { key: 'COMPLETED', label: '5. COMPLETED JOBS', count: counts.completed },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setOperationalTab(tab.key as any)}
            className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center space-x-2 shrink-0 ${
              operationalTab === tab.key
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-md text-[10px] font-mono ${
                operationalTab === tab.key
                  ? 'bg-slate-800 text-amber-300'
                  : 'bg-slate-200/80 text-slate-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Filters & Search Control Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white">
        <CardContent className="p-3.5 sm:p-4 space-y-3 md:space-y-0 md:flex md:items-center md:justify-between md:gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search ref code, customer, company..."
              className="pl-9 h-10 text-sm w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Desktop Filter Row (md and above) */}
          <div className="hidden md:flex flex-wrap items-center gap-3 w-auto">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-slate-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="ALL">All Operational Stages</option>
                <option value="PendingReview">Pending Review</option>
                <option value="InspectionRequired">Inspection Required</option>
                <option value="Quoted">Quotation Issued</option>
                <option value="InProgress">Work In Progress</option>
                <option value="OnHold">On Hold</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Priority:</span>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="ALL">All Priorities</option>
                <option value="Emergency">Emergency</option>
                <option value="High">High</option>
                <option value="Normal">Normal</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Type:</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="ALL">All Workflows</option>
                <option value="Standard">Standard Service</option>
                <option value="QuickFix">Quick Fix</option>
              </select>
            </div>

            <Button size="sm" variant="ghost" onClick={() => refetch()} className="text-xs text-slate-500">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Mobile Filter Grid (below md) */}
          <div className="grid grid-cols-2 gap-2.5 w-full md:hidden pt-0.5">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="ALL">All Stages</option>
                <option value="PendingReview">Pending Review</option>
                <option value="InspectionRequired">Inspection Required</option>
                <option value="Quoted">Quotation Issued</option>
                <option value="InProgress">Work In Progress</option>
                <option value="OnHold">On Hold</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Priority
              </label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="ALL">All Priorities</option>
                <option value="Emergency">Emergency</option>
                <option value="High">High</option>
                <option value="Normal">Normal</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Workflow
              </label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="ALL">All Types</option>
                <option value="Standard">Standard Service</option>
                <option value="QuickFix">Quick Fix</option>
              </select>
            </div>

            <div className="flex flex-col justify-end">
              <Button
                size="sm"
                variant="outline"
                onClick={() => refetch()}
                className="w-full h-10 text-xs font-bold text-slate-700 flex items-center justify-center border-slate-300 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5 mr-1.5 text-slate-500" /> Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Data Table & Mobile Cards */}
      <Card className="border-slate-200 shadow-xs bg-white overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between pb-3 px-4 sm:px-6">
          <CardTitle className="text-base font-bold text-slate-900">
            {operationalTab === 'ALL'
              ? `All Service Requests (${filteredRequests.length})`
              : operationalTab === 'ACTIVE'
              ? `Active Service Jobs (${filteredRequests.length})`
              : operationalTab === 'ASSIGNED'
              ? `Assigned Maintenance Jobs (${filteredRequests.length})`
              : operationalTab === 'UNASSIGNED'
              ? `Unassigned Service Requests (${filteredRequests.length})`
              : `Completed Service Records (${filteredRequests.length})`}
          </CardTitle>
          <Badge variant="neutral" className="text-[10px] uppercase font-mono tracking-wider">Live Ledger</Badge>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <>
              {/* Desktop Loading Skeleton */}
              <div className="hidden lg:block">
                <SkeletonTable rows={5} />
              </div>
              {/* Mobile Loading Skeleton Cards */}
              <div className="lg:hidden p-3 sm:p-4 space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-3 animate-pulse">
                    <div className="flex justify-between items-center">
                      <div className="h-4 w-28 bg-slate-200 rounded" />
                      <div className="h-4 w-16 bg-slate-200 rounded" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="h-4 w-3/4 bg-slate-200 rounded" />
                      <div className="h-3 w-1/2 bg-slate-100 rounded" />
                    </div>
                    <div className="flex justify-between items-center pt-1">
                      <div className="h-5 w-24 bg-slate-200 rounded-md" />
                      <div className="h-5 w-20 bg-slate-100 rounded" />
                    </div>
                    <div className="h-9 w-full bg-slate-100 rounded-lg" />
                  </div>
                ))}
              </div>
            </>
          ) : isError ? (
            <div className="p-8 text-center text-rose-500">
              <AlertCircle className="h-8 w-8 mx-auto mb-2" />
              <p className="font-semibold text-sm">Failed to load service requests.</p>
              <Button size="sm" variant="outline" onClick={() => refetch()} className="mt-2 text-xs">
                Retry
              </Button>
            </div>
          ) : filteredRequests.length > 0 ? (
            <>
              {/* 1. Desktop Operational Ledger Table (Visible on lg and above) */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs min-w-[980px]">
                  <thead>
                    <tr className="border-y border-slate-200 bg-slate-50/75 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 px-2.5 w-[90px]">Ticket Ref</th>
                      <th className="py-2.5 px-2.5 w-[140px]">Client / Facility</th>
                      <th className="py-2.5 px-2.5 w-[95px]">Location</th>
                      <th className="py-2.5 px-2.5 w-[100px]">Priority</th>
                      <th className="py-2.5 px-2.5 w-[125px]">Technician</th>
                      <th className="py-2.5 px-2.5 w-[125px]">Operational Stage</th>
                      <th className="py-2.5 px-2.5 w-[130px]">Next Action</th>
                      <th className="py-2.5 px-2.5 w-[115px]">Visit / Created</th>
                      <th className="py-2.5 px-2.5 w-[85px] text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {filteredRequests.map((req) => {
                      const opInfo = getServiceRequestOperationalInfo(req);

                      return (
                        <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-2.5 font-mono font-bold text-slate-900 whitespace-nowrap">
                            <Link
                              to={`/admin/servicerequests/${req.id}`}
                              className="text-slate-900 hover:text-brand-orange transition-colors flex items-center space-x-1"
                            >
                              <span>{req.referenceCode}</span>
                            </Link>
                            <div className="mt-0.5 flex flex-wrap gap-1 items-center">
                              {getServiceTypeBadge(req.serviceType)}
                              {req.creationSource === 'TechnicianPortal' && (
                                <span
                                  data-testid="table-tech-intake-badge"
                                  className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 bg-slate-50 text-slate-700 border border-slate-200 rounded uppercase tracking-wide"
                                  title={`Logged from field portal by ${req.createdByName || 'Technician'}`}
                                >
                                  <Zap className="w-2.5 h-2.5 mr-1 text-slate-500 fill-current" />
                                  <span>Tech Intake</span>
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-2.5 max-w-[140px]">
                            <div className="font-semibold text-slate-900 truncate" title={req.businessName || req.companyName || req.customerName}>
                              {req.businessName || req.companyName || req.customerName}
                            </div>
                            <div className="text-[10px] text-slate-500 font-normal truncate flex items-center space-x-1 mt-0.5">
                              <User className="h-2.5 w-2.5 text-slate-400 shrink-0" />
                              <span className="truncate">{req.contactPerson || req.customerName}</span>
                              {req.customerPhone && (
                                <>
                                  <span className="text-slate-300">•</span>
                                  <span className="font-mono text-slate-400 shrink-0">{req.customerPhone}</span>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-2.5 max-w-[120px]">
                            <div className="text-[11px] text-slate-800 font-medium truncate flex items-center space-x-1" title={req.locationName || req.serviceAddress || req.serviceLocation || 'Dubai, UAE'}>
                              <MapPin className="h-3 w-3 text-brand-orange shrink-0" />
                              <span className="truncate">{req.locationName || req.locationArea || req.serviceLocation || 'Dubai'}</span>
                            </div>
                            {req.serviceAddress && (
                              <div className="text-[10px] text-slate-400 truncate pl-4">
                                {req.serviceAddress}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-2.5 whitespace-nowrap">
                            <div className="inline-flex">
                              {getPriorityBadge(req.priority)}
                            </div>
                          </td>
                          <td className="py-3 px-2.5 whitespace-nowrap">
                            {req.assignedStaffName ? (
                              <div className="flex flex-col space-y-0.5">
                                <div className="flex items-center space-x-1.5" title={req.assignedStaffName}>
                                  <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-700 border border-slate-200 shrink-0">
                                    {req.assignedStaffName.charAt(0)}
                                  </div>
                                  <span className="font-bold text-slate-900 text-xs truncate max-w-[105px]">
                                    {req.assignedStaffName}
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-400 font-normal pl-6.5">Assigned Tech</span>
                              </div>
                            ) : (
                              <div className="flex flex-col items-start gap-1">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 uppercase tracking-wide">
                                  Unassigned
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedStaffId(0);
                                    setAssignTarget(req);
                                  }}
                                  className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 transition-colors shadow-2xs cursor-pointer"
                                >
                                  <UserPlus className="h-2.5 w-2.5 shrink-0" />
                                  <span>Assign</span>
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-2.5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold border font-mono tracking-tight ${opInfo.badgeClass}`}
                            >
                              {opInfo.badgeText}
                            </span>
                          </td>
                          <td className="py-3 px-2.5 max-w-[130px]">
                            <span className="text-[11px] text-slate-600 font-medium truncate block" title={opInfo.nextActionDescription}>
                              {opInfo.nextActionDescription}
                            </span>
                          </td>
                          <td className="py-3 px-2.5 whitespace-nowrap text-[11px]">
                            {(() => {
                              const hasScheduledVisit = !!req.preferredVisitDate;
                              const targetDateStr = hasScheduledVisit ? req.preferredVisitDate : req.createdAt;
                              const { dateText, timeText } = formatUaeDateAndStackedTime(targetDateStr);

                              return (
                                <div className="flex flex-col space-y-0.5">
                                  <div>
                                    {hasScheduledVisit ? (
                                      <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[8.5px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200 tracking-wider uppercase">
                                        SCHEDULED VISIT
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[8.5px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200 tracking-wider uppercase">
                                        CREATED
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] font-mono font-bold text-slate-900 leading-tight">
                                    {dateText}
                                  </div>
                                  <div className="text-[10px] text-slate-500 font-mono flex items-center space-x-1">
                                    <Clock className="h-2.5 w-2.5 text-slate-400 shrink-0" />
                                    <span>{timeText}</span>
                                  </div>
                                </div>
                              );
                            })()}
                          </td>
                          <td className="py-3 px-2.5 text-right whitespace-nowrap">
                            <Link to={`/admin/servicerequests/${req.id}`}>
                              <Button size="xs" variant="outline" className="text-slate-700 hover:text-slate-900 text-[11px] h-6 px-2">
                                <Eye className="h-3 w-3 mr-1" /> View Ticket
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* 2. Mobile & Tablet Operational Job Cards (Visible below lg) */}
              <div className="lg:hidden p-3 sm:p-4 space-y-3 bg-slate-50/50">
                {filteredRequests.map((req) => {
                  const opInfo = getServiceRequestOperationalInfo(req);
                  const hasScheduledVisit = !!req.preferredVisitDate;
                  const targetDateStr = hasScheduledVisit ? req.preferredVisitDate : req.createdAt;
                  const { dateText, timeText } = formatUaeDateAndStackedTime(targetDateStr);

                  return (
                    <div
                      key={req.id}
                      data-testid="mobile-service-request-card"
                      className="bg-white border border-slate-200/90 rounded-xl p-3.5 sm:p-4 shadow-2xs space-y-3 transition-shadow hover:shadow-xs"
                    >
                      {/* Row 1: Ticket Ref + Source + Workflow Badge */}
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/admin/servicerequests/${req.id}`}
                            className="font-mono font-bold text-sm text-slate-900 hover:text-brand-orange transition-colors"
                          >
                            {req.referenceCode}
                          </Link>
                          {req.creationSource === 'TechnicianPortal' && (
                            <span
                              data-testid="mobile-tech-intake-badge"
                              className="inline-flex items-center text-[9px] font-bold px-1.5 py-0.5 bg-slate-50 text-slate-700 border border-slate-200 rounded uppercase tracking-wide"
                              title={`Logged from field portal by ${req.createdByName || 'Technician'}`}
                            >
                              <Zap className="w-2.5 h-2.5 mr-0.5 text-slate-500 fill-current" />
                              <span>Tech Intake</span>
                            </span>
                          )}
                        </div>
                        <div>{getServiceTypeBadge(req.serviceType)}</div>
                      </div>

                      {/* Row 2: Customer / Facility & Location */}
                      <div className="space-y-1">
                        <div className="font-bold text-slate-900 text-sm leading-tight break-words">
                          {req.businessName || req.companyName || req.customerName}
                        </div>
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="flex items-center gap-1 text-slate-600">
                            <User className="h-3 w-3 text-slate-400 shrink-0" />
                            <span>{req.contactPerson || req.customerName}</span>
                          </span>
                          {req.customerPhone && (
                            <>
                              <span className="text-slate-300">•</span>
                              <span className="font-mono text-slate-500">{req.customerPhone}</span>
                            </>
                          )}
                        </div>
                        <div className="text-xs text-slate-700 flex items-start gap-1 pt-0.5">
                          <MapPin className="h-3.5 w-3.5 text-brand-orange shrink-0 mt-0.5" />
                          <span className="break-words">
                            {req.locationName || req.locationArea || req.serviceLocation || 'Dubai, UAE'}
                            {req.serviceAddress && (
                              <span className="text-slate-400 block text-[11px] mt-0.5">
                                {req.serviceAddress}
                              </span>
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Row 3: Priority & Technician */}
                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 text-xs">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Priority
                          </span>
                          <div className="inline-flex">{getPriorityBadge(req.priority)}</div>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Technician
                          </span>
                          {req.assignedStaffName ? (
                            <div className="flex items-center space-x-1.5" title={req.assignedStaffName}>
                              <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-700 border border-slate-200 shrink-0">
                                {req.assignedStaffName.charAt(0)}
                              </div>
                              <span className="font-bold text-slate-900 text-xs truncate">
                                {req.assignedStaffName}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 uppercase">
                                Unassigned
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedStaffId(0);
                                  setAssignTarget(req);
                                }}
                                className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 cursor-pointer"
                              >
                                <UserPlus className="h-2.5 w-2.5" />
                                <span>Assign</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Row 4: Operational Stage */}
                      <div className="pt-1 border-t border-slate-100">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Operational Stage
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10.5px] font-extrabold border font-mono tracking-tight ${opInfo.badgeClass}`}
                        >
                          {opInfo.badgeText}
                        </span>
                      </div>

                      {/* Row 5: Next Action (Only if meaningful) */}
                      {opInfo.nextActionDescription && (
                        <div className="bg-slate-50 border border-slate-100 rounded-lg p-2 text-xs">
                          <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                            Next Action
                          </span>
                          <span className="text-slate-700 font-medium leading-relaxed block">
                            {opInfo.nextActionDescription}
                          </span>
                        </div>
                      )}

                      {/* Row 6: Visit / Created Date */}
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100 text-slate-500">
                        <div className="flex items-center gap-1.5">
                          {hasScheduledVisit ? (
                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[8.5px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200 tracking-wider uppercase">
                              SCHEDULED VISIT
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[8.5px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200 tracking-wider uppercase">
                              CREATED
                            </span>
                          )}
                          <span className="font-mono font-bold text-slate-800 text-[11px]">{dateText}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-slate-500 text-[11px] font-mono">
                          <Clock className="h-3 w-3 text-slate-400" />
                          <span>{timeText}</span>
                        </div>
                      </div>

                      {/* Row 7: View Ticket Button */}
                      <div className="pt-1">
                        <Link to={`/admin/servicerequests/${req.id}`} className="block w-full">
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full min-h-[36px] text-xs font-bold text-slate-700 hover:text-slate-900 border-slate-300 hover:bg-slate-50 flex items-center justify-center whitespace-nowrap shadow-2xs"
                          >
                            <Eye className="h-3.5 w-3.5 mr-1.5 text-slate-500" /> View Ticket
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-slate-500 text-xs">
              <Wrench className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="font-semibold text-slate-700 text-sm">No Service Requests Found</p>
              <p className="mt-1">No maintenance tickets match the selected operational view or filter criteria.</p>
              {(searchTerm || statusFilter !== 'ALL' || priorityFilter !== 'ALL' || typeFilter !== 'ALL' || operationalTab !== 'ALL') && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('ALL');
                    setPriorityFilter('ALL');
                    setTypeFilter('ALL');
                    setOperationalTab('ALL');
                  }}
                  className="mt-3 text-xs"
                >
                  Reset Filters
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal 1: Log Service Request Dialog (Phone / WhatsApp / Existing Client) */}
      <Dialog
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Log Maintenance Service Request (Phone / WhatsApp Intake)"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4 pt-1 max-h-[80vh] overflow-y-auto pr-1">
          {/* Unified Client Selection */}
          {selectedCustomer ? (
            <div className="space-y-3">
              <ClientSummaryCard
                customer={selectedCustomer}
                location={selectedLocation}
                onChangeClient={() => handleSelectCustomer(null)}
                onAddLocation={() => setIsAddLocationOpen(true)}
              />

              <ClientLocationSelector
                customerId={selectedCustomer.id}
                selectedLocationId={selectedLocation?.id || null}
                onSelectLocation={handleSelectLocation}
                onAddLocationRequested={() => setIsAddLocationOpen(true)}
              />
            </div>
          ) : (
            <div className="bg-slate-50/60 border border-slate-200 rounded-lg p-3 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                🔍 Search Central Client Directory <span className="text-slate-400 font-normal">(Company, Contact, Phone, TRN)</span>
              </label>
              <ClientSelector
                selectedCustomer={selectedCustomer}
                onSelectClient={handleSelectCustomer}
                placeholder="Search registered company name, owner, phone, or TRN..."
              />
            </div>
          )}

          {/* Service Category Selector */}
          <div className="border border-slate-200 rounded-lg p-3.5 space-y-2 bg-slate-50/50">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Service Request Classification *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setCreateForm({ ...createForm, serviceType: 'Standard' })}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  createForm.serviceType === 'Standard'
                    ? 'border-brand-orange bg-amber-50/50 ring-1 ring-brand-orange shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                    <Wrench className="h-3.5 w-3.5 text-slate-600" />
                    <span>Standard Service</span>
                  </span>
                  {createForm.serviceType === 'Standard' && (
                    <span className="w-2 h-2 rounded-full bg-brand-orange" />
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  Inspection → Quotation → Repair → Invoice
                </p>
              </button>

              <button
                type="button"
                onClick={() => setCreateForm({ ...createForm, serviceType: 'QuickFix' })}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  createForm.serviceType === 'QuickFix'
                    ? 'border-amber-500 bg-amber-50/80 ring-1 ring-amber-500 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                    <Zap className="h-3.5 w-3.5 text-amber-500 fill-current" />
                    <span>Quick Fix Emergency</span>
                  </span>
                  <QuickFixBadge size="xs" />
                </div>
                <p className="text-[11px] text-slate-500">
                  Direct Dispatch / On-Site Settlement
                </p>
              </button>
            </div>
          </div>

          {/* Section 1: Customer & Business Contact */}
          <div className="border border-slate-200 rounded-lg p-3.5 space-y-3 bg-white">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5 border-b border-slate-100 pb-2">
              <Building className="h-3.5 w-3.5 text-brand-orange" />
              <span>Customer & Business Information</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Business / Shop Name <span className="text-rose-600">*</span>
                </label>
                <Input
                  required
                  type="text"
                  placeholder="e.g. Al Noor Laundry / Modern Bakery"
                  value={createForm.businessName}
                  onChange={(e) => setCreateForm({ ...createForm, businessName: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Person Name
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Ahmed / Tariq"
                  value={createForm.contactPerson}
                  onChange={(e) => setCreateForm({ ...createForm, contactPerson: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number <span className="text-rose-600">*</span>
                </label>
                <Input
                  required
                  type="text"
                  placeholder="e.g. +971 50 123 4567"
                  value={createForm.phone}
                  onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  WhatsApp Number <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <Input
                  type="text"
                  placeholder="Leave blank if same as phone"
                  value={createForm.whatsAppNumber}
                  onChange={(e) => setCreateForm({ ...createForm, whatsAppNumber: e.target.value })}
                  className="h-9 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Service Location */}
          <ServiceLocationFields
            locationName={createForm.locationName}
            locationArea={createForm.locationArea}
            serviceAddress={createForm.serviceAddress}
            landmarkNotes={createForm.landmarkNotes}
            mapUrl={createForm.mapUrl}
            onChange={(field, val) => setCreateForm({ ...createForm, [field]: val })}
            requiredAddress={!createForm.customerId}
          />

          {/* Section 3: Equipment Details */}
          <div className="border border-slate-200 rounded-lg p-3.5 space-y-3 bg-white">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5 border-b border-slate-100 pb-2">
              <Wrench className="h-3.5 w-3.5 text-brand-orange" />
              <span>Machinery / Equipment Information <span className="text-slate-400 font-normal lowercase">(optional)</span></span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Equipment / Machine Type
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Commercial Washing Machine, Boiler, Hydraulic Pump"
                  value={createForm.equipmentType}
                  onChange={(e) => setCreateForm({ ...createForm, equipmentType: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Equipment Brand / Model
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Electrolux W5250N / Grundfos CR32"
                  value={createForm.equipmentModel}
                  onChange={(e) => setCreateForm({ ...createForm, equipmentModel: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Problem & Priority */}
          <div className="border border-slate-200 rounded-lg p-3.5 space-y-3 bg-white">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5 border-b border-slate-100 pb-2">
              <AlertCircle className="h-3.5 w-3.5 text-brand-orange" />
              <span>Problem Description & Visit Schedule</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Problem Description <span className="text-rose-600">*</span>
              </label>
              <textarea
                required
                rows={3}
                placeholder="Describe caller's issue (e.g. Washer drum vibrating violently during spin cycle, displaying error code E-04)..."
                value={createForm.problemDescription}
                onChange={(e) => setCreateForm({ ...createForm, problemDescription: e.target.value })}
                className="w-full p-3 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-slate-900 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Priority <span className="text-rose-600">*</span></label>
                <select
                  value={createForm.priority}
                  onChange={(e) => setCreateForm({ ...createForm, priority: Number(e.target.value) })}
                  className="w-full h-9 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900 bg-white"
                >
                  <option value={4}>EMERGENCY — Immediate attention</option>
                  <option value={3}>HIGH — Attend as soon as possible</option>
                  <option value={2}>MEDIUM — Normal priority</option>
                  <option value={1}>LOW — Can be scheduled</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Visit Date</label>
                <input
                  type="date"
                  value={createForm.preferredVisitDate}
                  onChange={(e) => setCreateForm({ ...createForm, preferredVisitDate: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Additional Notes <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <Input
                type="text"
                placeholder="e.g. Caller requested technician call 30 mins before arrival"
                value={createForm.additionalNotes}
                onChange={(e) => setCreateForm({ ...createForm, additionalNotes: e.target.value })}
                className="h-9 text-xs"
              />
            </div>
          </div>

          {/* Section 5: Staff Assignment */}
          <div className="border border-slate-200 rounded-lg p-3.5 space-y-3 bg-white">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5 border-b border-slate-100 pb-2">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-orange" />
              <span>Assign Field Technician <span className="text-slate-400 font-normal lowercase">(optional)</span></span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Technician
              </label>
              <select
                value={createAssignedStaffId || ''}
                onChange={(e) => setCreateAssignedStaffId(e.target.value ? Number(e.target.value) : null)}
                className="w-full h-9 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900 bg-white cursor-pointer"
              >
                <option value="">-- Unassigned (Assign Later in Ledger) --</option>
                {(staffList || []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.staffName} — {s.expertise || 'Technician'} ({s.phoneNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-brand-orange hover:bg-[#CD832A] text-white font-bold"
              isLoading={createMutation.isPending}
            >
              Create Service Request
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Add Location Modal */}
      {selectedCustomer && isAddLocationOpen && (
        <ClientAddLocationModal
          isOpen={isAddLocationOpen}
          onClose={() => setIsAddLocationOpen(false)}
          customerId={selectedCustomer.id}
          customerName={selectedCustomer.companyName || selectedCustomer.fullName}
          onLocationAdded={(newLoc) => {
            handleSelectLocation(newLoc);
            setIsAddLocationOpen(false);
          }}
        />
      )}

      {/* Modal 2: Assign Technician Staff Dialog with Live Availability */}
      <Dialog
        isOpen={!!assignTarget}
        onClose={() => {
          setAssignTarget(null);
          setSelectedStaffId(0);
        }}
        title={`Assign Field Technician — ${assignTarget?.referenceCode || ''}`}
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4 pt-2">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Service Request</span>
              <div className="flex items-center space-x-2 mt-0.5">
                <span className="text-xs font-mono font-bold text-slate-900">{assignTarget?.referenceCode}</span>
                {assignTarget && <PriorityBadge priority={assignTarget.priority} size="xs" />}
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Client</span>
              <span className="text-xs font-semibold text-slate-900">{assignTarget?.companyName || assignTarget?.customerName}</span>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Technician Field Roster & Workload
            </label>
            {(staffList || []).map((st) => {
              const isAccountActive = st.isActive && st.isUserActive !== false;
              const isSelected = selectedStaffId === st.id;
              const assignedCount = st.assignedJobsCount ?? 0;
              const activeCount = st.activeJobsCount ?? 0;
              const waitingCount = st.waitingJobsCount ?? 0;

              return (
                <div
                  key={st.id}
                  data-staff-id={st.id}
                  data-active={isAccountActive}
                  onClick={() => {
                    if (isAccountActive) setSelectedStaffId(st.id);
                  }}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'border-brand-orange bg-amber-500/10 ring-2 ring-brand-orange/30 shadow-xs'
                      : isAccountActive
                      ? 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 cursor-pointer'
                      : 'border-slate-200 bg-slate-50/80 opacity-75 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start space-x-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                          isSelected
                            ? 'bg-brand-orange text-white'
                            : isAccountActive
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-slate-200 text-slate-400'
                        }`}
                      >
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-slate-900 text-xs">{st.staffName}</h4>
                          {st.username && (
                            <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                              {st.username}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{st.expertise}</p>
                        {st.phoneNumber && (
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5 flex items-center space-x-1">
                            <Phone className="w-2.5 h-2.5 text-slate-400" />
                            <span>{st.phoneNumber}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end space-y-1.5 shrink-0">
                      {isAccountActive ? (
                        <>
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1 animate-pulse" />
                            ACTIVE
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStaffId(st.id);
                            }}
                            className={`text-[11px] font-bold px-2.5 py-1 rounded transition-colors ${
                              isSelected
                                ? 'bg-brand-orange text-white'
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

                  {/* Workload Metrics & Active Jobs Breakdown */}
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

                      {st.activeJobs && st.activeJobs.length > 0 && (
                        <div className="mt-1.5 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Current Workload:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {st.activeJobs.slice(0, 3).map((job) => (
                              <span
                                key={job.id}
                                className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-50 border border-slate-200 text-slate-700"
                              >
                                <span className="font-bold font-mono text-slate-900">{job.referenceCode}</span>
                                <span className="text-slate-400">—</span>
                                <span className="text-slate-600">{job.stageName}</span>
                              </span>
                            ))}
                            {st.activeJobs.length > 3 && (
                              <span className="text-[10px] text-slate-400 font-medium self-center">
                                +{st.activeJobs.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setAssignTarget(null);
                setSelectedStaffId(0);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!selectedStaffId}
              className="bg-brand-orange hover:bg-[#CD832A] text-white font-bold"
              isLoading={assignMutation.isPending}
            >
              Confirm Technician Assignment
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
