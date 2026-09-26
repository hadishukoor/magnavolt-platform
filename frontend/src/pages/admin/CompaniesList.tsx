import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { clientCompanyService } from '../../services/clientCompanyService';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { CompanyDetailModal } from '../../components/companies/CompanyDetailModal';
import {
  Search,
  Building,
  MapPin,
  FileText,
  AlertCircle,
  Users,
  ExternalLink,
  ShieldCheck,
  Building2,
  ArchiveX,
} from 'lucide-react';

export function CompaniesList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'active' | 'archived' | 'all'>('active');
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);

  const { data: companiesList, isLoading, isError } = useQuery({
    queryKey: ['client-companies', searchTerm, statusFilter],
    queryFn: () => clientCompanyService.getAll(searchTerm.trim() || undefined, statusFilter),
    staleTime: 30000,
  });

  const filteredCompanies = companiesList || [];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="B2B Corporate Accounts"
        subtitle="Corporate client accounts, compliance details & service relationship overview"
      />

      {/* Search & Filter Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white">
        <CardContent className="p-3 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
          {/* Status Filter Tabs */}
          <div className="flex items-center space-x-1 bg-slate-100/80 p-1 rounded-lg border border-slate-200/80 text-xs font-bold overflow-x-auto max-w-full scrollbar-none">
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                statusFilter === 'active'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building className="w-3.5 h-3.5 text-emerald-600" />
              <span>Active Accounts</span>
            </button>
            <button
              onClick={() => setStatusFilter('archived')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                statusFilter === 'archived'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArchiveX className="w-3.5 h-3.5 text-amber-600" />
              <span>Archived Accounts</span>
            </button>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>All Accounts</span>
            </button>
          </div>

          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by legal name, TRN, trade license, city..."
              className="pl-9 h-10 text-sm w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Corporate Accounts Ledger */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold text-slate-900">
              Corporate Client Accounts ({filteredCompanies.length})
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Commercial client accounts with compliance identifiers, contacts, facilities, and active operations
            </p>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <SkeletonTable rows={4} />
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-xs text-red-600 space-y-2">
              <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
              <p className="font-bold">Failed to load commercial company accounts from backend.</p>
            </div>
          ) : filteredCompanies.length > 0 ? (
            <>
              {/* Mobile Card View (shown below lg viewport) */}
              <div className="block lg:hidden divide-y divide-slate-100">
                {filteredCompanies.map((comp) => (
                  <div key={comp.id} className="p-4 space-y-3 hover:bg-slate-50/60 transition-colors">
                    {/* Header: Company Name, TRN/Location, Status */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start space-x-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-magnavolt-navy/10 text-magnavolt-navy flex items-center justify-center shrink-0 mt-0.5">
                          <Building className="h-4 w-4 text-magnavolt-navy" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-slate-900 leading-snug break-words">
                            {comp.companyName}
                          </h4>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 font-mono mt-0.5">
                            {comp.trnNumber && <span>TRN: {comp.trnNumber}</span>}
                            {comp.trnNumber && comp.tradeLicenseNumber && <span>•</span>}
                            {comp.tradeLicenseNumber && <span>TL: {comp.tradeLicenseNumber}</span>}
                            <span className="flex items-center text-slate-600 font-sans">
                              <MapPin className="h-3 w-3 mr-0.5 text-slate-400 shrink-0" />
                              {comp.city || 'UAE'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {comp.isArchived ? (
                          <Badge variant="neutral" className="text-[10px] uppercase font-bold">
                            Archived
                          </Badge>
                        ) : (
                          <Badge variant="success" className="text-[10px] uppercase font-bold">
                            Active
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Operational Summary Badges */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                      <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                        <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Contacts</span>
                        <span className="text-xs font-bold text-slate-800 font-mono flex items-center justify-center mt-0.5">
                          <Users className="h-3 w-3 mr-1 text-slate-400 shrink-0" />
                          {comp.totalCustomersCount}
                        </span>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                        <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Facilities</span>
                        <span className="text-xs font-bold text-slate-800 font-mono flex items-center justify-center mt-0.5">
                          <Building2 className="h-3 w-3 mr-1 text-slate-400 shrink-0" />
                          {comp.totalFacilitiesCount}
                        </span>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                        <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Active Jobs</span>
                        <span className={`text-xs font-bold font-mono flex items-center justify-center mt-0.5 ${comp.activeJobsCount > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                          <FileText className="h-3 w-3 mr-1 shrink-0" />
                          {comp.activeJobsCount}
                        </span>
                      </div>
                    </div>

                    {/* Corporate 360 Action */}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedCompanyId(comp.id)}
                      className="w-full min-h-[44px] text-xs font-semibold text-slate-700 border-slate-300 hover:bg-slate-50 flex items-center justify-center py-2.5 cursor-pointer shadow-2xs"
                    >
                      <span>Corporate 360° Profile</span>
                      <ExternalLink className="w-3.5 h-3.5 ml-1.5 text-slate-400 shrink-0" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Desktop / Tablet Table View (shown on lg viewports and above) */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[760px]">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Company / Legal Name</th>
                      <th className="py-3 px-4">City / Region</th>
                      <th className="py-3 px-3 text-center">Contacts</th>
                      <th className="py-3 px-3 text-center">Facilities</th>
                      <th className="py-3 px-3 text-center">Active Jobs</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredCompanies.map((comp) => (
                      <tr key={comp.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                          <div className="flex items-start">
                            <Building className="h-4 w-4 mr-2 text-magnavolt-navy shrink-0 mt-0.5" />
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-900">{comp.companyName}</span>
                              <div className="flex items-center space-x-2 text-[10px] text-slate-500 font-mono mt-0.5">
                                {comp.trnNumber && <span>TRN: {comp.trnNumber}</span>}
                                {comp.trnNumber && comp.tradeLicenseNumber && <span>•</span>}
                                {comp.tradeLicenseNumber && <span>TL: {comp.tradeLicenseNumber}</span>}
                                {!comp.trnNumber && !comp.tradeLicenseNumber && (
                                  <span className="text-slate-400 font-sans italic">Standard Account</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                          <span className="inline-flex items-center text-slate-700">
                            <MapPin className="h-3.5 w-3.5 mr-1 text-slate-400" />
                            {comp.city || 'UAE'}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-center whitespace-nowrap font-mono">
                          <Badge variant="neutral" className="font-mono text-[11px] px-2 py-0.5">
                            <Users className="h-3 w-3 mr-1 text-slate-500" />
                            {comp.totalCustomersCount}
                          </Badge>
                        </td>

                        <td className="py-3 px-3 text-center whitespace-nowrap font-mono">
                          <Badge variant="neutral" className="font-mono text-[11px] px-2 py-0.5">
                            <Building2 className="h-3 w-3 mr-1 text-slate-500" />
                            {comp.totalFacilitiesCount}
                          </Badge>
                        </td>

                        <td className="py-3 px-3 text-center whitespace-nowrap font-mono">
                          {comp.activeJobsCount > 0 ? (
                            <Badge variant="warning" className="font-mono text-[11px] px-2 py-0.5 font-bold">
                              <FileText className="h-3 w-3 mr-1" />
                              {comp.activeJobsCount} Active
                            </Badge>
                          ) : (
                            <span className="text-slate-400 font-mono text-[11px]">0 Active</span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          {comp.isArchived ? (
                            <Badge variant="neutral" className="inline-flex items-center whitespace-nowrap text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase">
                              <ArchiveX className="w-3 h-3 mr-1 text-slate-500" />
                              Archived
                            </Badge>
                          ) : (
                            <Badge variant="success" className="inline-flex items-center whitespace-nowrap text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase">
                              <ShieldCheck className="w-3 h-3 mr-1" />
                              Active
                            </Badge>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedCompanyId(comp.id)}
                            className="h-7 text-xs px-2.5 font-semibold text-slate-700 hover:text-slate-900 border-slate-300 hover:bg-slate-50 flex items-center ml-auto cursor-pointer"
                            title="View Corporate 360° Account Overview"
                          >
                            <span>Corporate 360°</span>
                            <ExternalLink className="w-3 h-3 ml-1 text-slate-400" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-xs text-slate-500 space-y-3">
              <Building className="mx-auto h-10 w-10 text-slate-300" />
              <div className="space-y-1">
                <p className="font-bold text-sm text-slate-800">No Corporate Accounts Found</p>
                <p className="text-slate-500 max-w-md mx-auto">
                  Corporate accounts represent B2B client organizations. Commercial laundry machinery and facilities roll up under these accounts, while contacts are managed through the Master Customer Directory.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Corporate Account 360° Modal */}
      {selectedCompanyId !== null && (
        <CompanyDetailModal
          companyId={selectedCompanyId}
          isOpen={selectedCompanyId !== null}
          onClose={() => setSelectedCompanyId(null)}
        />
      )}
    </div>
  );
}
