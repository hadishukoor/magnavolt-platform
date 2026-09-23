import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { customerService } from '../../services/customerService';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { ClientQuickCreateModal } from '../../components/common/ClientQuickCreateModal';
import { CustomerBulkImportModal } from '../../components/customers/CustomerBulkImportModal';
import { useToastStore } from '../../store/useToastStore';
import { formatUaeDate } from '../../utils/dateUtils';
import {
  Search,
  UserCheck,
  Building,
  Phone,
  AlertCircle,
  FileText,
  Mail,
  UserPlus,
  Plus,
  Upload,
} from 'lucide-react';

export function CustomersList() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);

  const { data: customers, isLoading, isError } = useQuery({
    queryKey: ['customers', searchTerm],
    queryFn: () => customerService.getAll(searchTerm.trim() || undefined),
    staleTime: 30000,
  });

  const filteredCustomers = customers || [];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Commercial Customer Directory"
        subtitle="Registered Hotel Laundries, Laundromats & Commercial Facility Accounts"
        action={
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={() => setIsBulkImportOpen(true)}
              className="bg-white hover:bg-slate-50 text-slate-700 border-slate-300 font-bold text-xs uppercase tracking-wider px-3.5 py-2.5 rounded-lg shadow-2xs flex items-center space-x-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4 mr-1 text-slate-700" />
              <span>Import Customers</span>
            </Button>
            <Button
              onClick={() => setIsQuickCreateOpen(true)}
              className="bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg shadow-sm flex items-center space-x-1.5 cursor-pointer"
            >
              <UserPlus className="w-4 h-4 mr-1 text-white" />
              <span>Register Client Account</span>
            </Button>
          </div>
        }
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
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredCustomers.map((c) => {
                    const phoneClean = (c.phone || '').replace(/[^\d+]/g, '');
                    const hasValidPhone = phoneClean.length >= 7;

                    return (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                          {c.fullName || `${c.firstName} ${c.lastName}`.trim()}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex flex-col space-y-0.5">
                            <div className="flex items-center space-x-2">
                              {hasValidPhone ? (
                                <>
                                  <a
                                    href={`tel:${phoneClean}`}
                                    className="font-mono text-slate-700 hover:text-slate-900 hover:underline flex items-center"
                                  >
                                    <Phone className="h-3 w-3 mr-1 text-slate-400" />
                                    {c.phone}
                                  </a>
                                  <a
                                    href={`https://wa.me/${phoneClean.replace(/[^\d]/g, '')}?text=Hello%20${encodeURIComponent(c.fullName || c.firstName)},%20this%20is%20MAGNAVOLT%20Technical%20Services.`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#25D366] hover:opacity-80"
                                    title="Message via WhatsApp"
                                  >
                                    <WhatsAppIcon className="h-3.5 w-3.5" />
                                  </a>
                                </>
                              ) : (
                                <span className="font-mono text-slate-400 text-xs">No phone recorded</span>
                              )}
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
                            <div className="flex flex-col">
                              <span className="inline-flex items-center font-semibold text-slate-900">
                                <Building className="h-3.5 w-3.5 mr-1 text-magnavolt-accent" />
                                {c.companyName}
                              </span>
                              {c.trnNumber && (
                                <span className="text-[10px] font-mono text-slate-400">TRN: {c.trnNumber}</span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Individual Account</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <Badge variant="info" className="font-mono">
                            <FileText className="h-3 w-3 mr-1" /> {c.totalServiceRequests ?? 0} Jobs
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-slate-500">
                          {c.lastActiveAt ? formatUaeDate(c.lastActiveAt) : '—'}
                        </td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/admin/servicerequests?newForCustomer=${c.id}`)}
                            className="h-7 text-xs font-semibold text-slate-700 hover:text-slate-900 border-slate-300 hover:bg-slate-100 cursor-pointer"
                            title="Create Service Request for this customer"
                          >
                            <Plus className="w-3 h-3 mr-1 text-[#E09C47]" />
                            New Job
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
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

      <ClientQuickCreateModal
        isOpen={isQuickCreateOpen}
        onClose={() => setIsQuickCreateOpen(false)}
        onCustomerCreated={(newCustomer) => {
          queryClient.invalidateQueries({ queryKey: ['customers'] });
          addToast({
            title: 'Customer Registered',
            description: `Successfully registered client account for ${newCustomer.fullName || newCustomer.firstName || 'Client'}.`,
            type: 'success',
          });
        }}
      />

      <CustomerBulkImportModal
        isOpen={isBulkImportOpen}
        onClose={() => setIsBulkImportOpen(false)}
        onImportSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['customers'] });
          addToast({
            title: 'Bulk Customer Import Succeeded',
            description: 'Customer directory has been updated with imported client records.',
            type: 'success',
          });
        }}
      />
    </div>
  );
}
