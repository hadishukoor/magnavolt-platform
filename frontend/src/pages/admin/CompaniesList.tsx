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
  Building,
  MapPin,
  FileText,
  AlertCircle,
  Phone,
  User,
} from 'lucide-react';

interface CompanySummary {
  id: number;
  companyName: string;
  contactPerson: string;
  phone: string;
  locationArea: string;
  serviceAddress: string;
  totalServiceTickets: number;
}

export function CompaniesList() {
  const { data: serviceRequests, isLoading, isError } = useQuery({
    queryKey: ['servicerequests'],
    queryFn: serviceRequestService.getAll,
  });

  const [searchTerm, setSearchTerm] = useState('');

  // Extract unique commercial company accounts from live backend service requests
  const companyMap = new Map<string, CompanySummary>();

  (serviceRequests || []).forEach((sr, idx) => {
    const rawName = sr.companyName || sr.businessName;
    if (rawName && rawName.trim()) {
      const key = rawName.trim();
      if (!companyMap.has(key)) {
        companyMap.set(key, {
          id: idx + 1,
          companyName: key,
          contactPerson: sr.contactPerson || sr.customerName || 'Primary Contact',
          phone: sr.customerPhone || sr.whatsAppNumber || '—',
          locationArea: sr.locationArea || 'UAE',
          serviceAddress: sr.serviceAddress || '',
          totalServiceTickets: 1,
        });
      } else {
        const existing = companyMap.get(key)!;
        existing.totalServiceTickets += 1;
        if (existing.phone === '—' && (sr.customerPhone || sr.whatsAppNumber)) {
          existing.phone = sr.customerPhone || sr.whatsAppNumber || '—';
        }
        if (existing.locationArea === 'UAE' && sr.locationArea) {
          existing.locationArea = sr.locationArea;
        }
      }
    }
  });

  const companiesList = Array.from(companyMap.values());

  const filteredCompanies = (companiesList || []).filter((c) => {
    if (!c) return false;
    const term = (searchTerm || '').toLowerCase().trim();
    if (!term) return true;
    const name = c.companyName ? String(c.companyName).toLowerCase() : '';
    const contact = c.contactPerson ? String(c.contactPerson).toLowerCase() : '';
    const phone = c.phone ? String(c.phone).toLowerCase() : '';
    const city = c.locationArea ? String(c.locationArea).toLowerCase() : '';
    return name.includes(term) || contact.includes(term) || phone.includes(term) || city.includes(term);
  });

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
                    <th className="py-3 px-4">Primary Contact</th>
                    <th className="py-3 px-4">Phone / WhatsApp</th>
                    <th className="py-3 px-4">Operating Location</th>
                    <th className="py-3 px-3 text-center">Linked Service Jobs</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Account Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredCompanies.map((comp) => (
                    <tr key={comp.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 flex items-center whitespace-nowrap">
                        <Building className="h-4 w-4 mr-2 text-magnavolt-navy shrink-0" />
                        <span>{comp.companyName}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                        <span className="inline-flex items-center">
                          <User className="h-3.5 w-3.5 mr-1.5 text-slate-400" />
                          {comp.contactPerson}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                        <span className="inline-flex items-center">
                          <Phone className="h-3.5 w-3.5 mr-1.5 text-slate-400" />
                          {comp.phone}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        <span className="inline-flex items-center">
                          <MapPin className="h-3 w-3 mr-1 text-slate-400" />
                          {comp.locationArea}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <Badge variant="neutral" className="font-mono whitespace-nowrap text-[10px] px-2 py-0.5">
                          <FileText className="h-3 w-3 mr-1" /> {comp.totalServiceTickets} Active
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <Badge variant="info" className="inline-flex items-center whitespace-nowrap text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase">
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
