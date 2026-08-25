import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { serviceRequestService } from '../../services/serviceRequestService';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { formatUaeDate } from '../../utils/dateUtils';
import {
  Search,
  UserCheck,
  Building,
  Phone,
  AlertCircle,
  FileText,
  Mail,
} from 'lucide-react';

interface CustomerSummary {
  id: number;
  name: string;
  phone: string;
  email?: string;
  companyName?: string;
  totalServiceRequests: number;
  lastActive: string;
}

export function CustomersList() {
  const { data: serviceRequests, isLoading, isError } = useQuery({
    queryKey: ['servicerequests'],
    queryFn: serviceRequestService.getAll,
  });

  const [searchTerm, setSearchTerm] = useState('');

  // Extract unique customers from real service requests backend ledger
  const customerMap = new Map<number, CustomerSummary>();

  (serviceRequests || []).forEach((sr) => {
    if (sr.customerId) {
      if (!customerMap.has(sr.customerId)) {
        customerMap.set(sr.customerId, {
          id: sr.customerId,
          name: sr.customerName,
          phone: sr.customerPhone || sr.assignedStaffPhone || '+971 55 962 0032',
          email: sr.customerEmail,
          companyName: sr.companyName,
          totalServiceRequests: 1,
          lastActive: sr.createdAt,
        });
      } else {
        const existing = customerMap.get(sr.customerId)!;
        existing.totalServiceRequests += 1;
        if (sr.customerPhone && !existing.phone.startsWith('+971 5')) {
          existing.phone = sr.customerPhone;
        }
        if (sr.customerEmail) {
          existing.email = sr.customerEmail;
        }
        if (new Date(sr.createdAt) > new Date(existing.lastActive)) {
          existing.lastActive = sr.createdAt;
        }
      }
    }
  });

  const customersList = Array.from(customerMap.values());

  const filteredCustomers = (customersList || []).filter((c) => {
    if (!c) return false;
    const term = (searchTerm || '').toLowerCase().trim();
    if (!term) return true;
    const name = c.name ? String(c.name).toLowerCase() : '';
    const phone = c.phone ? String(c.phone).toLowerCase() : '';
    const comp = c.companyName ? String(c.companyName).toLowerCase() : '';
    return name.includes(term) || phone.includes(term) || comp.includes(term);
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Commercial Customer Directory"
        subtitle="Registered Hotel Laundries, Laundromats & Commercial Facility Accounts"
      />

      {/* Search Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search customer name, phone, company..."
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
            Customer Directory Ledger ({filteredCustomers.length})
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
              <p className="font-bold">Failed to load customer profiles from backend.</p>
            </div>
          ) : filteredCustomers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Customer Name</th>
                    <th className="py-3 px-4">Contact Details</th>
                    <th className="py-3 px-4">Linked Company Account</th>
                    <th className="py-3 px-3 text-center">Service Tickets</th>
                    <th className="py-3 px-4 text-right">Last Activity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredCustomers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">{c.name}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex flex-col space-y-0.5">
                          <div className="flex items-center space-x-2">
                            <a
                              href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}
                              className="font-mono text-slate-700 hover:text-slate-900 hover:underline flex items-center"
                            >
                              <Phone className="h-3 w-3 mr-1 text-slate-400" />
                              {c.phone}
                            </a>
                            <a
                              href={`https://wa.me/${c.phone.replace(/[^\d]/g, '')}?text=Hello%20${encodeURIComponent(c.name)},%20this%20is%20MAGNAVOLT%20Technical%20Services.`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#25D366] hover:opacity-80"
                              title="Message via WhatsApp"
                            >
                              <WhatsAppIcon className="h-3.5 w-3.5" />
                            </a>
                          </div>
                          {c.email && (
                            <a
                              href={`mailto:${c.email}`}
                              className="font-mono text-[11px] text-blue-600 hover:underline flex items-center"
                            >
                              <Mail className="h-2.5 w-2.5 mr-1 text-slate-400" />
                              {c.email}
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {c.companyName ? (
                          <span className="inline-flex items-center font-semibold text-slate-900">
                            <Building className="h-3.5 w-3.5 mr-1 text-magnavolt-accent" />
                            {c.companyName}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Individual Account</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <Badge variant="info" className="font-mono">
                          <FileText className="h-3 w-3 mr-1" /> {c.totalServiceRequests} Jobs
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-500">
                        {formatUaeDate(c.lastActive)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <UserCheck className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700">No Customers Found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
