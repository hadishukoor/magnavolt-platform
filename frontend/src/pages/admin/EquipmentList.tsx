import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { equipmentService } from '../../services/equipmentService';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { SkeletonTable } from '../../components/ui/Skeleton';
import {
  Search,
  Cog,
  Building,
  Wrench,
  AlertCircle,
  ShieldCheck,
  Activity,
} from 'lucide-react';

export function EquipmentList() {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: equipmentList, isLoading, isError } = useQuery({
    queryKey: ['equipment', searchTerm],
    queryFn: () => equipmentService.getAll(searchTerm.trim() || undefined),
    staleTime: 30000,
  });

  const filteredEquipment = equipmentList || [];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Machinery Fleet & Equipment Directory"
        subtitle="Registered Commercial Washers, Tumble Dryers & Flatwork Ironers Fleet"
      />

      {/* Search Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search machinery, brand, model, serial #..."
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
            Machinery Fleet Ledger ({filteredEquipment.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <SkeletonTable rows={5} />
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-xs text-red-600 space-y-2">
              <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
              <p className="font-bold">Failed to load equipment fleet from backend.</p>
            </div>
          ) : filteredEquipment.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Equipment Unit</th>
                    <th className="py-3 px-4">OEM Manufacturer</th>
                    <th className="py-3 px-3">Model #</th>
                    <th className="py-3 px-4">Serial Number</th>
                    <th className="py-3 px-4">Owner / Facility Company</th>
                    <th className="py-3 px-3 text-center">Active Jobs</th>
                    <th className="py-3 px-3 text-center">Service Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredEquipment.map((eq) => (
                    <tr key={eq.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 flex items-center whitespace-nowrap">
                        <Cog className="h-4 w-4 mr-2 text-magnavolt-accent" />
                        {eq.equipmentType || 'Machinery Unit'}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800 whitespace-nowrap">{eq.brand || '—'}</td>
                      <td className="py-3 px-3 font-mono text-slate-600 whitespace-nowrap">{eq.model || '—'}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">{eq.serialNumber || '—'}</td>
                      <td className="py-3 px-4">
                        {eq.companyName ? (
                          <span className="font-semibold text-slate-900 flex items-center">
                            <Building className="h-3 w-3 mr-1 text-slate-400" />
                            {eq.companyName}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned Company</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center font-mono">
                        {eq.activeServiceRequestsCount > 0 ? (
                          <Badge variant="warning" className="font-mono">
                            <Activity className="h-3 w-3 mr-1" /> {eq.activeServiceRequestsCount} Active
                          </Badge>
                        ) : (
                          <span className="text-slate-400">0 Active</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <Badge variant={eq.activeServiceRequestsCount > 0 ? 'warning' : 'success'} className="inline-flex items-center">
                          <ShieldCheck className="h-3 w-3 mr-1" /> {eq.activeServiceRequestsCount > 0 ? 'Under Service' : 'Operational'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <Wrench className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700">No Machinery Fleet Units Cataloged</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
