import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { clientCompanyService } from '../../services/clientCompanyService';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { SkeletonTable } from '../../components/ui/Skeleton';
import {
  Search,
  Building,
  MapPin,
  FileText,
  AlertCircle,
  Phone,
  Mail,
  Cog,
} from 'lucide-react';

export function CompaniesList() {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: companiesList, isLoading, isError } = useQuery({
    queryKey: ['client-companies', searchTerm],
    queryFn: () => clientCompanyService.getAll(searchTerm.trim() || undefined),
    staleTime: 30000,
  });

  const filteredCompanies = companiesList || [];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Commercial Company Accounts"
        subtitle="Corporate UAE Client Accounts & Service History Overview"
      />

      {/* Search Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="relative w-full sm:w-96 md:w-[420px]">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search company, contact, phone, location..."
              className="pl-9 h-10 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold text-slate-900">
            Commercial Accounts Ledger ({filteredCompanies.length})
          </CardTitle>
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
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[700px]">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Company Account Name</th>
                    <th className="py-3 px-4">Contact Info</th>
                    <th className="py-3 px-4">Operating Location</th>
                    <th className="py-3 px-3 text-center">Equipment Fleet</th>
                    <th className="py-3 px-3 text-center">Service History</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Account Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredCompanies.map((comp) => (
                    <tr key={comp.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center">
                          <Building className="h-4 w-4 mr-2 text-magnavolt-navy shrink-0" />
                          <div className="flex flex-col">
                            <span>{comp.companyName}</span>
                            {comp.trnNumber && (
                              <span className="text-[10px] font-mono text-slate-400">TRN: {comp.trnNumber}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex flex-col space-y-0.5">
                          {comp.contactPhone && (
                            <span className="inline-flex items-center font-mono text-slate-600">
                              <Phone className="h-3 w-3 mr-1 text-slate-400" />
                              {comp.contactPhone}
                            </span>
                          )}
                          {comp.contactEmail && (
                            <span className="inline-flex items-center font-mono text-[11px] text-blue-600">
                              <Mail className="h-2.5 w-2.5 mr-1 text-slate-400" />
                              {comp.contactEmail}
                            </span>
                          )}
                          {!comp.contactPhone && !comp.contactEmail && (
                            <span className="text-slate-400 italic">No contact info</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        <span className="inline-flex items-center">
                          <MapPin className="h-3 w-3 mr-1 text-slate-400" />
                          {comp.city || 'UAE'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap font-mono">
                        <Badge variant="neutral" className="font-mono text-[10px] px-2 py-0.5">
                          <Cog className="h-3 w-3 mr-1 text-slate-500" /> {comp.totalEquipmentCount} Units
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <Badge variant="info" className="font-mono text-[10px] px-2 py-0.5">
                          <FileText className="h-3 w-3 mr-1" /> {comp.totalServiceTicketsCount} Tickets
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <Badge variant="success" className="inline-flex items-center whitespace-nowrap text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase">
                          Active Client
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <Building className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700">No Commercial Accounts Cataloged</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
