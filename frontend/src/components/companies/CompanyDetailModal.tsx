import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { clientCompanyService } from '../../services/clientCompanyService';
import { Dialog } from '../ui/Dialog';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CustomerDetailModal } from '../customers/CustomerDetailModal';
import { formatUaeDate } from '../../utils/dateUtils';
import {
  Users,
  MapPin,
  FileText,
  CreditCard,
  ExternalLink,
  Phone,
  Mail,
  Globe,
  AlertCircle,
  FileSpreadsheet,
  Receipt,
  UserCheck,
} from 'lucide-react';

interface CompanyDetailModalProps {
  companyId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CompanyDetailModal({ companyId, isOpen, onClose }: CompanyDetailModalProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'contacts' | 'facilities' | 'jobs' | 'commercial'>('contacts');
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);

  const { data: profile, isLoading, isError } = useQuery({
    queryKey: ['corporate-company-profile', companyId],
    queryFn: () => clientCompanyService.getProfile(companyId!),
    enabled: isOpen && !!companyId,
    staleTime: 30000,
  });

  if (!isOpen || !companyId) return null;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={profile ? profile.companyName : 'Corporate Account Overview'}
      className="w-full max-w-5xl max-h-[90vh] overflow-y-auto"
    >
      {isLoading ? (
        <div className="p-8 text-center text-xs text-slate-500 space-y-3">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-magnavolt-navy"></div>
          <p className="font-semibold text-slate-600">Loading corporate account profile & history...</p>
        </div>
      ) : isError || !profile ? (
        <div className="p-8 text-center text-xs text-red-600 space-y-2">
          <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
          <p className="font-bold">Failed to load corporate account details from backend.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-start sm:items-center space-x-3">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-magnavolt-navy text-white flex items-center justify-center font-bold text-base sm:text-lg shadow-sm shrink-0">
                    {(profile.companyName[0] || 'C').toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight break-words">
                        {profile.companyName}
                      </h3>
                      <Badge variant={profile.isArchived ? "neutral" : "success"} className="text-[10px] uppercase font-bold tracking-wider shrink-0">
                        {profile.isArchived ? "Archived Account" : "Active Client"}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1">
                      {profile.trnNumber && (
                        <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700 text-[11px]">
                          TRN: {profile.trnNumber}
                        </span>
                      )}
                      {profile.tradeLicenseNumber && (
                        <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600 text-[11px]">
                          TL: {profile.tradeLicenseNumber}
                        </span>
                      )}
                      <span className="flex items-center text-slate-500 text-[11px]">
                        <MapPin className="w-3 h-3 mr-1 text-slate-400 shrink-0" />
                        {profile.city || 'UAE'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center flex-wrap gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    onClose();
                    navigate(`/admin/financial/accounts/${profile.id}?type=Company`);
                  }}
                  className="w-full sm:w-auto bg-white hover:bg-slate-100 text-slate-700 border-slate-300 font-bold text-xs px-3 py-2 rounded-lg shadow-2xs flex items-center justify-center space-x-1 cursor-pointer"
                  title="View Statement of Account & Corporate Financial Ledger"
                >
                  <CreditCard className="w-3.5 h-3.5 mr-1 text-slate-600 shrink-0" />
                  <span>Statement of Account</span>
                  <ExternalLink className="w-3 h-3 ml-0.5 text-slate-400 shrink-0" />
                </Button>
              </div>
            </div>

            {/* Quick Contact & Address Ribbon */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 pt-3 border-t border-slate-200/80 text-xs">
              <div className="flex items-center space-x-2 min-w-0">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {profile.contactPhone ? (
                  <a
                    href={`tel:${profile.contactPhone}`}
                    className="font-mono text-slate-700 hover:text-slate-900 hover:underline truncate"
                  >
                    {profile.contactPhone}
                  </a>
                ) : (
                  <span className="text-slate-400 font-mono">No corporate phone recorded</span>
                )}
              </div>

              <div className="flex items-center space-x-2 min-w-0">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {profile.contactEmail ? (
                  <a
                    href={`mailto:${profile.contactEmail}`}
                    className="font-mono text-blue-600 hover:underline truncate"
                  >
                    {profile.contactEmail}
                  </a>
                ) : (
                  <span className="text-slate-400 font-mono">No corporate email recorded</span>
                )}
              </div>

              <div className="flex items-center space-x-2 min-w-0">
                <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {profile.website ? (
                  <a
                    href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline truncate"
                  >
                    {profile.website}
                  </a>
                ) : (
                  <span className="text-slate-400">No website registered</span>
                )}
              </div>
            </div>
          </div>

          {/* Operational Metrics Banner - 5 Core Business Dimensions */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Contacts</span>
              <span className="text-lg font-bold text-slate-900 font-mono">{profile.totalCustomersCount}</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Facilities</span>
              <span className="text-lg font-bold text-slate-900 font-mono">{profile.totalFacilitiesCount}</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Active Jobs</span>
              <span className="text-lg font-bold text-amber-600 font-mono">{profile.activeJobsCount}</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Invoiced</span>
              <span className="text-xs font-bold text-slate-900 font-mono">
                {profile.totalInvoicedAmount.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1 bg-white border border-slate-200 rounded-xl p-3 shadow-2xs text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Balance Due</span>
              <span className={`text-xs font-bold font-mono ${profile.totalOutstandingBalance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {profile.totalOutstandingBalance.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED
              </span>
            </div>
          </div>

          {/* Navigation Tabs - Horizontally scrollable on mobile */}
          <div className="border-b border-slate-200 flex overflow-x-auto no-scrollbar space-x-4 sm:space-x-6 text-xs font-bold whitespace-nowrap">
            <button
              onClick={() => setActiveTab('contacts')}
              className={`pb-2.5 flex items-center space-x-1.5 transition-colors cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'contacts'
                  ? 'border-magnavolt-navy text-magnavolt-navy'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Contacts ({profile.contacts.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('facilities')}
              className={`pb-2.5 flex items-center space-x-1.5 transition-colors cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'facilities'
                  ? 'border-magnavolt-navy text-magnavolt-navy'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Facilities ({profile.facilities.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('jobs')}
              className={`pb-2.5 flex items-center space-x-1.5 transition-colors cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'jobs'
                  ? 'border-magnavolt-navy text-magnavolt-navy'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Service Jobs ({profile.recentJobs.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('commercial')}
              className={`pb-2.5 flex items-center space-x-1.5 transition-colors cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'commercial'
                  ? 'border-magnavolt-navy text-magnavolt-navy'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Quotations & Invoices</span>
            </button>
          </div>

          {/* Tab Contents */}
          <div className="min-h-[220px]">
            {/* Tab: Contacts */}
            {activeTab === 'contacts' && (
              <div className="space-y-3">
                {profile.contacts.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {profile.contacts.map((contact) => (
                      <div
                        key={contact.id}
                        className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-2xs space-y-2 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <UserCheck className="w-4 h-4 text-magnavolt-navy shrink-0" />
                            <span className="font-bold text-slate-900 text-xs truncate">{contact.fullName}</span>
                            {contact.isArchived && (
                              <Badge variant="warning" className="text-[9px]">Archived</Badge>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-slate-600 pl-6">
                            {contact.phone || 'No phone recorded'}
                          </div>
                          <div className="text-[11px] font-mono text-blue-600 pl-6 truncate">
                            {contact.email || 'No email recorded'}
                          </div>
                        </div>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedCustomerId(contact.id)}
                          className="h-7 text-[11px] px-2.5 flex items-center justify-center cursor-pointer border-slate-300 hover:bg-slate-50 shrink-0 w-full sm:w-auto"
                          title="Open Master Customer 360° Profile"
                        >
                          <span>Customer 360°</span>
                          <ExternalLink className="w-2.5 h-2.5 ml-1 text-slate-400" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <Users className="mx-auto h-6 w-6 text-slate-300 mb-1" />
                    No registered client representatives or customer contacts under this company account.
                  </div>
                )}
              </div>
            )}

            {/* Tab: Facilities */}
            {activeTab === 'facilities' && (
              <div className="space-y-3">
                {profile.facilities.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {profile.facilities.map((fac) => (
                      <div
                        key={fac.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-slate-900 text-xs flex items-center">
                            <MapPin className="w-3.5 h-3.5 mr-1 text-magnavolt-accent shrink-0" />
                            {fac.locationName}
                          </span>
                          {fac.isPrimary && (
                            <Badge variant="info" className="text-[10px] shrink-0">Primary Facility</Badge>
                          )}
                        </div>
                        <p className="text-xs text-slate-600">{fac.address}</p>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {fac.area ? `${fac.area}, ` : ''}{fac.city}
                        </div>
                        {fac.contactPerson && (
                          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-1">
                            <span>Facility Contact: {fac.contactPerson}</span>
                            {fac.contactPhone && <span className="font-mono">{fac.contactPhone}</span>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <MapPin className="mx-auto h-6 w-6 text-slate-300 mb-1" />
                    No physical branch or operating facilities registered for this corporate account.
                  </div>
                )}
              </div>
            )}

            {/* Tab: Service Jobs */}
            {activeTab === 'jobs' && (
              <div className="space-y-3">
                {profile.recentJobs.length > 0 ? (
                  <>
                    {/* Mobile Card Layout (< md) */}
                    <div className="md:hidden space-y-2.5">
                      {profile.recentJobs.map((job) => (
                        <div key={job.id} className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-slate-900 text-xs">{job.referenceCode}</span>
                            <Badge variant="outline" className="text-[10px]">{job.status}</Badge>
                          </div>
                          {job.equipmentSummary && (
                            <div className="text-xs text-slate-700 font-medium">
                              {job.equipmentSummary}
                            </div>
                          )}
                          <p className="text-xs text-slate-600 line-clamp-2">{job.problemDescription}</p>
                          <div className="flex items-center justify-between pt-2.5 text-xs text-slate-500 font-mono border-t border-slate-100">
                            <span>{formatUaeDate(job.createdAt)}</span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                onClose();
                                navigate(`/admin/servicerequests/${job.id}`);
                              }}
                              className="h-[36px] min-w-[96px] text-xs font-semibold px-3.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-2xs whitespace-nowrap inline-flex items-center justify-center rounded-lg"
                            >
                              View Ticket
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop Table View (>= md) */}
                    <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3">Job Reference</th>
                            <th className="py-2.5 px-3">Equipment Context</th>
                            <th className="py-2.5 px-3">Issue Description</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3">Date</th>
                            <th className="py-2.5 px-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {profile.recentJobs.map((job) => (
                            <tr key={job.id} className="hover:bg-slate-50/80">
                              <td className="py-2 px-3 font-mono font-bold text-slate-900">
                                {job.referenceCode}
                              </td>
                              <td className="py-2 px-3 text-slate-700">
                                {job.equipmentSummary || 'Commercial Unit'}
                              </td>
                              <td className="py-2 px-3 text-slate-600 max-w-xs truncate" title={job.problemDescription}>
                                {job.problemDescription}
                              </td>
                              <td className="py-2 px-3">
                                <Badge variant="outline" className="text-[10px]">
                                  {job.status}
                                </Badge>
                              </td>
                              <td className="py-2 px-3 text-slate-500 font-mono whitespace-nowrap">
                                {formatUaeDate(job.createdAt)}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    onClose();
                                    navigate(`/admin/servicerequests/${job.id}`);
                                  }}
                                  className="h-[36px] min-w-[96px] text-xs font-semibold px-3.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-2xs whitespace-nowrap inline-flex items-center justify-center rounded-lg"
                                >
                                  View Ticket
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <FileText className="mx-auto h-6 w-6 text-slate-300 mb-1" />
                    No service tickets or Job Cards recorded for this corporate account.
                  </div>
                )}
              </div>
            )}

            {/* Tab: Commercial & Financial */}
            {activeTab === 'commercial' && (
              <div className="space-y-6">
                {/* Quotations */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                    <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-magnavolt-accent" />
                    Quotations ({profile.quotations.length})
                  </h4>
                  {profile.quotations.length > 0 ? (
                    <>
                      {/* Mobile Cards for Quotations (< md) */}
                      <div className="md:hidden space-y-2.5">
                        {profile.quotations.map((q) => (
                          <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-slate-900 text-xs">{q.quotationNumber}</span>
                              <Badge variant="outline" className="text-[10px]">{q.status}</Badge>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-500">{q.quotationType}</span>
                              <span className="font-mono font-bold text-slate-900">
                                {q.grandTotal.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {q.currencyCode}
                              </span>
                            </div>
                            <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px] text-slate-400 font-mono">
                              <span>{formatUaeDate(q.createdAt)}</span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  onClose();
                                  navigate(`/admin/quotations/${q.id}`);
                                }}
                                className="h-6 text-[10px] px-2.5"
                              >
                                View
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Desktop Table (>= md) */}
                      <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-xl">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="py-2 px-3">Quote #</th>
                              <th className="py-2 px-3">Type</th>
                              <th className="py-2 px-3 text-right">Total</th>
                              <th className="py-2 px-3">Status</th>
                              <th className="py-2 px-3">Date</th>
                              <th className="py-2 px-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {profile.quotations.map((q) => (
                              <tr key={q.id} className="hover:bg-slate-50/80">
                                <td className="py-1.5 px-3 font-mono font-bold text-slate-900">{q.quotationNumber}</td>
                                <td className="py-1.5 px-3 text-slate-600">{q.quotationType}</td>
                                <td className="py-1.5 px-3 text-right font-mono font-bold text-slate-900">
                                  {q.grandTotal.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {q.currencyCode}
                                </td>
                                <td className="py-1.5 px-3">
                                  <Badge variant="outline" className="text-[10px]">{q.status}</Badge>
                                </td>
                                <td className="py-1.5 px-3 text-slate-500 font-mono whitespace-nowrap">{formatUaeDate(q.createdAt)}</td>
                                <td className="py-1.5 px-3 text-right">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      onClose();
                                      navigate(`/admin/quotations/${q.id}`);
                                    }}
                                    className="h-6 text-[10px] px-2"
                                  >
                                    View
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No quotations recorded.</p>
                  )}
                </div>

                {/* Invoices */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                    <Receipt className="w-3.5 h-3.5 mr-1.5 text-magnavolt-navy" />
                    Tax Invoices ({profile.invoices.length})
                  </h4>
                  {profile.invoices.length > 0 ? (
                    <>
                      {/* Mobile Cards for Invoices (< md) */}
                      <div className="md:hidden space-y-2.5">
                        {profile.invoices.map((inv) => (
                          <div key={inv.id} className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-slate-900 text-xs">{inv.invoiceNumber}</span>
                              <Badge variant="outline" className="text-[10px]">{inv.status}</Badge>
                            </div>
                            <div className="grid grid-cols-3 gap-1 text-[11px] font-mono text-center bg-slate-50 p-2 rounded-lg">
                              <div>
                                <span className="text-[9px] uppercase text-slate-400 block">Total</span>
                                <span className="font-bold text-slate-900">
                                  {inv.grandTotal.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                              </div>
                              <div>
                                <span className="text-[9px] uppercase text-slate-400 block">Paid</span>
                                <span className="font-bold text-emerald-600">
                                  {inv.amountPaid.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                              </div>
                              <div>
                                <span className="text-[9px] uppercase text-slate-400 block">Balance</span>
                                <span className={`font-bold ${inv.balanceDue > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                  {inv.balanceDue.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px] text-slate-400 font-mono">
                              <span>{formatUaeDate(inv.issuedAt)}</span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  onClose();
                                  navigate(`/admin/invoices/${inv.id}`);
                                }}
                                className="h-6 text-[10px] px-2.5"
                              >
                                View
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Desktop Table (>= md) */}
                      <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-xl">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="py-2 px-3">Invoice #</th>
                              <th className="py-2 px-3">Type</th>
                              <th className="py-2 px-3 text-right">Total</th>
                              <th className="py-2 px-3 text-right">Paid</th>
                              <th className="py-2 px-3 text-right">Balance</th>
                              <th className="py-2 px-3">Status</th>
                              <th className="py-2 px-3">Date</th>
                              <th className="py-2 px-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {profile.invoices.map((inv) => (
                              <tr key={inv.id} className="hover:bg-slate-50/80">
                                <td className="py-1.5 px-3 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                                <td className="py-1.5 px-3 text-slate-600">{inv.invoiceType}</td>
                                <td className="py-1.5 px-3 text-right font-mono font-bold text-slate-900">
                                  {inv.grandTotal.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td className="py-1.5 px-3 text-right font-mono text-emerald-600">
                                  {inv.amountPaid.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td className={`py-1.5 px-3 text-right font-mono font-bold ${inv.balanceDue > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                  {inv.balanceDue.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td className="py-1.5 px-3">
                                  <Badge variant="outline" className="text-[10px]">{inv.status}</Badge>
                                </td>
                                <td className="py-1.5 px-3 text-slate-500 font-mono whitespace-nowrap">{formatUaeDate(inv.issuedAt)}</td>
                                <td className="py-1.5 px-3 text-right">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      onClose();
                                      navigate(`/admin/invoices/${inv.id}`);
                                    }}
                                    className="h-6 text-[10px] px-2"
                                  >
                                    View
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No invoices recorded.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Linked Customer 360° Profile Modal */}
      {selectedCustomerId !== null && (
        <CustomerDetailModal
          customerId={selectedCustomerId}
          isOpen={selectedCustomerId !== null}
          onClose={() => setSelectedCustomerId(null)}
        />
      )}
    </Dialog>
  );
}
