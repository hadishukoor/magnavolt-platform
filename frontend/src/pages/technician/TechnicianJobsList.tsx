import { useState, useMemo } from 'react';
import { useServiceRequests } from '../../features/servicerequests/hooks/useServiceRequests';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { NewJobActionMenu } from '../../components/technician/NewJobActionMenu';
import { JobFilters } from '../../components/technician/JobFilters';
import { JobCard } from '../../components/technician/JobCard';
import { Wrench, Search, CheckCircle2 } from 'lucide-react';
import { normalizeServiceRequestStatus } from '../../utils/serviceRequestStatusUtils';

export function TechnicianJobsList() {
  const { data: requests, isLoading, isError, refetch } = useServiceRequests();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredRequests = useMemo(() => {
    if (!requests) return [];

    return requests.filter((req) => {
      // Status Filter
      const normalized = normalizeServiceRequestStatus(req.status);
      if (statusFilter === 'ACTIVE') {
        if (normalized === 'Completed' || normalized === 'Cancelled') return false;
      } else if (statusFilter === 'InProgress') {
        if (normalized !== 'InProgress' && normalized !== 'Quoted') return false;
      } else if (statusFilter === 'Assigned') {
        if (normalized !== 'InspectionRequired' && normalized !== 'PendingReview') return false;
      } else if (statusFilter === 'Completed') {
        if (normalized !== 'Completed') return false;
      } else if (statusFilter !== 'ALL') {
        if (normalized.toLowerCase() !== statusFilter.toLowerCase()) return false;
      }

      // Search Term
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      const ref = (req.referenceCode || '').toLowerCase();
      const cust = (req.customerName || '').toLowerCase();
      const comp = (req.companyName || req.businessName || '').toLowerCase();
      const prob = (req.problemDescription || '').toLowerCase();
      const equip = (req.equipmentSummary || req.equipmentModel || '').toLowerCase();

      return (
        ref.includes(term) ||
        cust.includes(term) ||
        comp.includes(term) ||
        prob.includes(term) ||
        equip.includes(term)
      );
    });
  }, [requests, statusFilter, searchTerm]);

  return (
    <div className="space-y-6 font-sans">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs
        items={[{ label: 'Field Operations', path: '/tech/jobs' }, { label: 'Assigned Jobs' }]}
      />

      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2.5 mb-1">
            <Wrench className="h-6 w-6 text-[#E09C47] shrink-0" />
            <span>My Assigned Service Jobs</span>
          </h1>
          <p className="text-xs text-slate-500 hidden sm:block">
            Real-time field work orders, diagnostic records, and on-site task supervision.
          </p>
        </div>

        <NewJobActionMenu />
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ticket #, customer, company, machinery..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-md text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors shadow-xs"
          />
        </div>

        {/* Status Filter Buttons */}
        <JobFilters activeFilter={statusFilter} onFilterChange={setStatusFilter} />
      </div>

      {/* Jobs Feed */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-12 text-center text-slate-500 text-sm font-medium">
          Loading assigned work orders...
        </div>
      ) : isError ? (
        <div className="bg-white rounded-xl border border-rose-200 shadow-xs p-8 text-center bg-rose-50/50">
          <p className="text-sm text-rose-700 font-bold">Failed to load assigned jobs.</p>
          <button
            onClick={() => refetch()}
            className="mt-3 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs text-white font-bold"
          >
            Retry Connection
          </button>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-12 text-center">
          <CheckCircle2 className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Service Jobs Found</h3>
          <p className="text-sm text-slate-500 mt-1">
            {searchTerm
              ? 'No tickets match your search parameters.'
              : 'You currently have no assigned field jobs.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRequests.map((req) => (
            <JobCard key={req.id} job={req} />
          ))}
        </div>
      )}
    </div>
  );
}
