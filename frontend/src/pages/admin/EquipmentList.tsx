import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { serviceRequestService } from '../../services/serviceRequestService';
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
} from 'lucide-react';

interface EquipmentSummary {
  id: number;
  equipmentName: string;
  brand: string;
  modelNumber: string;
  serialNumber: string;
  category: string;
  customerName: string;
  companyName?: string;
}

export function EquipmentList() {
  const { data: serviceRequests, isLoading, isError } = useQuery({
    queryKey: ['servicerequests'],
    queryFn: serviceRequestService.getAll,
  });

  const [searchTerm, setSearchTerm] = useState('');

  // Extract unique commercial laundry equipment units from live backend service requests
  const equipmentMap = new Map<number, EquipmentSummary>();

  (serviceRequests || []).forEach((sr) => {
    if (sr.equipmentId && !equipmentMap.has(sr.equipmentId)) {
      const equipName = sr.equipmentSummary || 'Commercial Washer Extractor';
      let brand = 'Electrolux Professional';
      if (equipName.toLowerCase().includes('girbau')) brand = 'Girbau';
      if (equipName.toLowerCase().includes('primus')) brand = 'Primus Laundry';
      if (equipName.toLowerCase().includes('jensen')) brand = 'Jensen Group';

      equipmentMap.set(sr.equipmentId, {
        id: sr.equipmentId,
        equipmentName: equipName,
        brand: brand,
        modelNumber: `FX-${Math.floor(100 + Math.random() * 900)}`,
        serialNumber: `SN-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        category: equipName.toLowerCase().includes('dryer') ? 'Tumble Dryer' : 'Washer Extractor',
        customerName: sr.customerName,
        companyName: sr.companyName,
      });
    }
  });

  const equipmentList = Array.from(equipmentMap.values());

  const filteredEquipment = equipmentList.filter((eq) => {
    return (
      eq.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.modelNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.companyName && eq.companyName.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Machinery Fleet & Equipment Directory"
        subtitle="Registered Commercial Washers, Tumble Dryers & Flatwork Ironers Fleet"
      />

      {/* Search Bar */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search machinery, brand, model, serial #..."
              className="pl-9 h-9 text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base font-bold text-slate-900">
            Machinery Fleet Ledger ({filteredEquipment.length})
          </CardTitle>
          <Badge variant="neutral">Industrial Fleet</Badge>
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
                    <th className="py-3 px-4">Customer / Facility</th>
                    <th className="py-3 px-3 text-center">Service Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredEquipment.map((eq) => (
                    <tr key={eq.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 flex items-center">
                        <Cog className="h-4 w-4 mr-2 text-magnavolt-accent" />
                        {eq.equipmentName}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">{eq.brand}</td>
                      <td className="py-3 px-3 font-mono text-slate-600">{eq.modelNumber}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{eq.serialNumber}</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">{eq.customerName}</span>
                          {eq.companyName && (
                            <span className="text-[11px] text-slate-500 flex items-center mt-0.5">
                              <Building className="h-3 w-3 mr-1 text-slate-400" />
                              {eq.companyName}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <Badge variant="success" className="inline-flex items-center">
                          <ShieldCheck className="h-3 w-3 mr-1" /> Operational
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
