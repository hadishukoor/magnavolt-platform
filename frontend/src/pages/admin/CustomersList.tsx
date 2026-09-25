import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useCustomers } from '../../features/customers/hooks/useCustomers';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { ClientQuickCreateModal } from '../../components/common/ClientQuickCreateModal';
import { CustomerBulkImportModal } from '../../components/customers/CustomerBulkImportModal';
import { CustomerDetailModal } from '../../components/customers/CustomerDetailModal';
import { EditCustomerModal } from '../../components/customers/EditCustomerModal';
import { ArchiveCustomerModal } from '../../components/customers/ArchiveCustomerModal';
import { useToastStore } from '../../store/useToastStore';
import { formatUaeDate } from '../../utils/dateUtils';
import {
  Search,
  UserCheck,
  Building,
  Phone,
  AlertCircle,
  Mail,
  UserPlus,
  Plus,
  Upload,
  Eye,
  Edit2,
  Archive,
  RotateCcw,
  Users,
  ArchiveX,
} from 'lucide-react';

export function CustomersList() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'active' | 'archived' | 'all'>('active');

  // Modal States
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [viewCustomerId, setViewCustomerId] = useState<number | null>(null);
  const [editCustomerId, setEditCustomerId] = useState<number | null>(null);
  const [archiveCustomerId, setArchiveCustomerId] = useState<number | null>(null);

  const { data: customers, isLoading, isError } = useCustomers(
    searchTerm.trim() || undefined,
    statusFilter
  );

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

      {/* Filter Tabs & Search Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white">
        <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Status Filter Tabs */}
          <div className="flex items-center space-x-1 bg-slate-100/80 p-1 rounded-lg border border-slate-200/80 text-xs font-bold">
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 cursor-pointer ${
                statusFilter === 'active'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-emerald-600" />
              <span>Active Clients</span>
            </button>
            <button
              onClick={() => setStatusFilter('archived')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 cursor-pointer ${
                statusFilter === 'archived'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArchiveX className="w-3.5 h-3.5 text-amber-600" />
              <span>Archived Clients</span>
            </button>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>All Records</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search customer name, phone, company, TRN..."
              className="pl-9 h-10 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Directory Table */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <span>Customer Directory Ledger</span>
            <Badge variant="outline" className="font-mono text-xs font-bold text-slate-600 ml-2">
              {filteredCustomers.length} {statusFilter === 'archived' ? 'Archived' : statusFilter === 'all' ? 'Total' : 'Active'}
            </Badge>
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
                    <th className="py-3 px-4">Customer Profile</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4">Contact Details</th>
                    <th className="py-3 px-4">Linked Company</th>
                    <th className="py-3 px-3 text-center">Operational History</th>
                    <th className="py-3 px-4 text-right">Last Activity</th>
                    <th className="py-3 px-4 text-center">Directory Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredCustomers.map((c) => {
                    const phoneClean = (c.phone || '').replace(/[^\d+]/g, '');
                    const hasValidPhone = phoneClean.length >= 7;

                    return (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* Customer Profile */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2.5">
                            <div className="w-8 h-8 rounded-lg bg-magnavolt-accent/15 text-magnavolt-accent flex items-center justify-center font-bold text-xs shrink-0">
                              {(c.firstName[0] || 'C').toUpperCase()}
                            </div>
                            <div>
                              <div
                                onClick={() => setViewCustomerId(c.id)}
                                className="font-bold text-slate-900 hover:text-[#E09C47] hover:underline cursor-pointer transition-colors"
                              >
                                {c.fullName || `${c.firstName} ${c.lastName}`.trim()}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate max-w-[200px]" title={c.primaryAddress || ''}>
                                {c.primaryAddress || `${c.primaryArea || 'Dubai'}, ${c.primaryCity || 'Dubai'}`}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Status Badge */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          {c.isArchived ? (
                            <Badge variant="warning" className="text-[10px] uppercase font-bold tracking-wider">
                              Archived
                            </Badge>
                          ) : (
                            <Badge variant="success" className="text-[10px] uppercase font-bold tracking-wider">
                              Active
                            </Badge>
                          )}
                        </td>

                        {/* Contact Details */}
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

                        {/* Linked Company */}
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

                        {/* Operational History summary */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center space-x-1.5 font-mono text-[11px]">
                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded" title="Total Service Requests">
                              {c.totalServiceRequests ?? 0} Jobs
                            </span>
                            <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded" title="Total Quotations">
                              {c.totalQuotations ?? 0} Q
                            </span>
                            <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded" title="Total Invoices">
                              {c.totalInvoices ?? 0} Inv
                            </span>
                          </div>
                        </td>

                        {/* Last Activity */}
                        <td className="py-3 px-4 text-right font-mono text-slate-500 whitespace-nowrap">
                          {c.lastActiveAt ? formatUaeDate(c.lastActiveAt) : '—'}
                        </td>

                        {/* Actions Group */}
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center space-x-1">
                            {/* View 360 */}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setViewCustomerId(c.id)}
                              className="h-7 text-xs font-semibold text-slate-700 hover:text-slate-900 border-slate-300 hover:bg-slate-100 cursor-pointer px-2"
                              title="View Customer 360° Profile"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1 text-slate-500" />
                              <span>View</span>
                            </Button>

                            {/* Edit */}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditCustomerId(c.id)}
                              className="h-7 text-xs font-semibold text-slate-700 hover:text-slate-900 border-slate-300 hover:bg-slate-100 cursor-pointer px-2"
                              title="Edit Customer Account"
                            >
                              <Edit2 className="w-3.5 h-3.5 mr-1 text-slate-500" />
                              <span>Edit</span>
                            </Button>

                            {/* New Job - only for active customers */}
                            {!c.isArchived && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => navigate(`/admin/servicerequests?newForCustomer=${c.id}`)}
                                className="h-7 text-xs font-semibold text-[#E09C47] hover:text-[#CD832A] border-amber-300 hover:bg-amber-50 cursor-pointer px-2"
                                title="Create Service Request for this customer"
                              >
                                <Plus className="w-3.5 h-3.5 mr-1 text-[#E09C47]" />
                                <span>New Job</span>
                              </Button>
                            )}

                            {/* Archive / Delete / Reactivate */}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setArchiveCustomerId(c.id)}
                              className={`h-7 text-xs font-semibold border-slate-300 hover:bg-slate-100 cursor-pointer px-2 ${
                                c.isArchived
                                  ? 'text-emerald-700 hover:text-emerald-900 border-emerald-300'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                              title={c.isArchived ? 'Reactivate or Delete Customer' : 'Archive / Deactivate Customer'}
                            >
                              {c.isArchived ? (
                                <>
                                  <RotateCcw className="w-3 h-3 mr-1 text-emerald-600" />
                                  <span>Manage</span>
                                </>
                              ) : (
                                <>
                                  <Archive className="w-3 h-3 mr-1 text-slate-400" />
                                  <span>Archive</span>
                                </>
                              )}
                            </Button>
                          </div>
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
              <p className="font-semibold text-slate-700">
                {statusFilter === 'archived'
                  ? 'No Archived Customers Found'
                  : searchTerm
                  ? `No customers match search "${searchTerm}"`
                  : 'No Customers Found'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View 360° Profile Modal */}
      <CustomerDetailModal
        customerId={viewCustomerId}
        isOpen={viewCustomerId !== null}
        onClose={() => setViewCustomerId(null)}
        onEdit={(id) => {
          setViewCustomerId(null);
          setEditCustomerId(id);
        }}
        onArchive={(id) => {
          setViewCustomerId(null);
          setArchiveCustomerId(id);
        }}
        onReactivate={(id) => {
          setViewCustomerId(null);
          setArchiveCustomerId(id);
        }}
      />

      {/* Edit Customer Modal */}
      <EditCustomerModal
        customerId={editCustomerId}
        isOpen={editCustomerId !== null}
        onClose={() => setEditCustomerId(null)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['customers'] });
        }}
      />

      {/* Archive / Reactivate / Guarded Delete Modal */}
      <ArchiveCustomerModal
        customerId={archiveCustomerId}
        isOpen={archiveCustomerId !== null}
        onClose={() => setArchiveCustomerId(null)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['customers'] });
        }}
      />

      {/* Register Client Account Modal (Preserved Intact) */}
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

      {/* Bulk Customer Import Modal (Preserved Intact) */}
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
