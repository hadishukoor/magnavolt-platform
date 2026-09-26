import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCustomerHistory } from '../../features/customers/hooks/useCustomers';
import { Dialog } from '../ui/Dialog';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { WhatsAppIcon } from '../common/WhatsAppIcon';
import { formatUaeDate } from '../../utils/dateUtils';
import {
  Building,
  Phone,
  Mail,
  MapPin,
  FileText,
  FileSpreadsheet,
  Receipt,
  ExternalLink,
  Plus,
  Edit2,
  Archive,
  RotateCcw,
  AlertTriangle,
  CreditCard,
  ArrowRight,
} from 'lucide-react';

interface CustomerDetailModalProps {
  customerId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (customerId: number) => void;
  onArchive?: (customerId: number) => void;
  onReactivate?: (customerId: number) => void;
}

export function CustomerDetailModal({
  customerId,
  isOpen,
  onClose,
  onEdit,
  onArchive,
  onReactivate,
}: CustomerDetailModalProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'locations' | 'jobs' | 'quotations' | 'invoices'>('locations');

  const { data: history, isLoading, isError } = useCustomerHistory(
    customerId ?? 0,
    isOpen && !!customerId
  );

  if (!isOpen || !customerId) return null;

  const customer = history?.customer;
  const phoneClean = (customer?.phone || '').replace(/[^\d+]/g, '');
  const hasValidPhone = phoneClean.length >= 7;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={customer ? (customer.fullName || `${customer.firstName} ${customer.lastName}`.trim()) : 'Customer 360° Profile'}
      className="max-w-5xl max-h-[90vh] overflow-y-auto p-4 sm:p-6"
    >
      {isLoading ? (
        <div className="p-8 text-center text-xs text-slate-500 space-y-3">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#E09C47]"></div>
          <p className="font-semibold text-slate-600">Loading complete 360° customer profile...</p>
        </div>
      ) : isError || !customer ? (
        <div className="p-8 text-center text-xs text-red-600 space-y-2">
          <AlertTriangle className="mx-auto h-8 w-8 text-red-500" />
          <p className="font-bold">Failed to load customer profile details from backend.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-start sm:items-center space-x-3">
                  <div className="w-11 h-11 rounded-xl bg-magnavolt-accent text-white flex items-center justify-center font-bold text-lg shadow-sm shrink-0">
                    {(customer.firstName[0] || 'C').toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-900 leading-tight break-words">
                        {customer.fullName || `${customer.firstName} ${customer.lastName}`.trim()}
                      </h3>
                      {customer.isArchived ? (
                        <Badge variant="warning" className="text-[10px] uppercase font-bold tracking-wider shrink-0">
                          Archived
                        </Badge>
                      ) : (
                        <Badge variant="success" className="text-[10px] uppercase font-bold tracking-wider shrink-0">
                          Active Account
                        </Badge>
                      )}
                    </div>
                    {customer.companyName ? (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 mt-0.5">
                        <span className="font-semibold flex items-center text-slate-800 break-words">
                          <Building className="w-3.5 h-3.5 mr-1 text-magnavolt-accent shrink-0" />
                          {customer.companyName}
                        </span>
                        {customer.trnNumber && (
                          <span className="font-mono text-slate-500 text-[11px] whitespace-nowrap">
                            TRN: {customer.trnNumber}
                          </span>
                        )}
                        {customer.tradeLicenseNumber && (
                          <span className="font-mono text-slate-400 text-[11px] whitespace-nowrap">
                            TL: {customer.tradeLicenseNumber}
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic">Individual Account</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    onClose();
                    navigate(`/admin/servicerequests?newForCustomer=${customer.id}`);
                  }}
                  className="bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold text-xs uppercase tracking-wider px-3 py-2 rounded-lg shadow-2xs flex items-center space-x-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 mr-1 text-white shrink-0" />
                  <span>New Job</span>
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    onClose();
                    const targetId = customer.companyId || customer.id;
                    const targetType = customer.companyId ? 'Company' : 'Customer';
                    navigate(`/admin/financial/accounts/${targetId}?type=${targetType}`);
                  }}
                  className="bg-white hover:bg-slate-100 text-slate-700 border-slate-300 font-bold text-xs px-3 py-2 rounded-lg shadow-2xs flex items-center space-x-1 cursor-pointer whitespace-nowrap"
                  title="View Statement of Account & Financial Ledgers"
                >
                  <CreditCard className="w-3.5 h-3.5 mr-1 text-slate-600 shrink-0" />
                  <span>Statement of Account</span>
                  <ExternalLink className="w-3 h-3 ml-0.5 text-slate-400 shrink-0" />
                </Button>

                {onEdit && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onEdit(customer.id)}
                    className="bg-white hover:bg-slate-100 text-slate-700 border-slate-300 font-semibold text-xs px-2.5 py-2 rounded-lg shadow-2xs flex items-center cursor-pointer whitespace-nowrap"
                    title="Edit Customer Details"
                  >
                    <Edit2 className="w-3.5 h-3.5 mr-1 text-slate-600 shrink-0" />
                    <span>Edit</span>
                  </Button>
                )}

                {customer.isArchived && onReactivate && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onReactivate(customer.id)}
                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-300 font-semibold text-xs px-2.5 py-2 rounded-lg shadow-2xs flex items-center cursor-pointer whitespace-nowrap"
                    title="Reactivate Customer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1 text-emerald-600 shrink-0" />
                    <span>Reactivate</span>
                  </Button>
                )}

                {!customer.isArchived && onArchive && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onArchive(customer.id)}
                    className="bg-white hover:bg-amber-50 text-amber-700 border-amber-300 font-semibold text-xs px-2.5 py-2 rounded-lg shadow-2xs flex items-center cursor-pointer whitespace-nowrap"
                    title="Archive / Deactivate Customer"
                  >
                    <Archive className="w-3.5 h-3.5 mr-1 text-amber-600 shrink-0" />
                    <span>Archive</span>
                  </Button>
                )}
              </div>
            </div>

            {/* Quick Contact & Location Ribbon */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-200/80 text-xs">
              <div className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {hasValidPhone ? (
                  <div className="flex items-center space-x-2">
                    <a
                      href={`tel:${phoneClean}`}
                      className="font-mono text-slate-700 hover:text-slate-900 hover:underline"
                    >
                      {customer.phone}
                    </a>
                    <a
                      href={`https://wa.me/${phoneClean.replace(/[^\d]/g, '')}?text=Hello%20${encodeURIComponent(customer.fullName || customer.firstName)},%20this%20is%20MAGNAVOLT%20Technical%20Services.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#25D366] hover:opacity-80"
                      title="Message via WhatsApp"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ) : (
                  <span className="text-slate-400 font-mono">No phone recorded</span>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {customer.email ? (
                  <a
                    href={`mailto:${customer.email}`}
                    className="font-mono text-blue-600 hover:underline truncate"
                  >
                    {customer.email}
                  </a>
                ) : (
                  <span className="text-slate-400 font-mono">No email recorded</span>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-slate-700 truncate" title={customer.primaryAddress || `${customer.primaryArea || ''} ${customer.primaryCity || ''}`}>
                  {customer.primaryAddress || `${customer.primaryArea || 'Dubai'}, ${customer.primaryCity || 'Dubai'}`}
                </span>
              </div>
            </div>
          </div>

          {/* Operational & Financial Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Service Tickets</span>
              <span className="text-lg font-bold text-slate-900 font-mono">{history.totalJobs}</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Quotations</span>
              <span className="text-lg font-bold text-slate-900 font-mono">{history.totalQuotations}</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Tax Invoices</span>
              <span className="text-lg font-bold text-slate-900 font-mono">{history.totalInvoices}</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Invoiced</span>
              <span className="text-base font-bold text-slate-900 font-mono">
                {history.totalInvoicedAmount.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED
              </span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Balance Due</span>
              <span className={`text-base font-bold font-mono ${history.totalOutstandingBalance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {history.totalOutstandingBalance.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="border-b border-slate-200 overflow-x-auto no-scrollbar">
            <div className="flex space-x-4 sm:space-x-6 text-xs font-bold min-w-max pb-px">
              <button
                onClick={() => setActiveTab('locations')}
                className={`pb-2.5 flex items-center space-x-1.5 transition-colors cursor-pointer border-b-2 whitespace-nowrap ${
                  activeTab === 'locations'
                    ? 'border-[#E09C47] text-[#E09C47]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Facilities & Locations ({customer.locations.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('jobs')}
                className={`pb-2.5 flex items-center space-x-1.5 transition-colors cursor-pointer border-b-2 whitespace-nowrap ${
                  activeTab === 'jobs'
                    ? 'border-[#E09C47] text-[#E09C47]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Job Cards ({history.serviceRequests.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('quotations')}
                className={`pb-2.5 flex items-center space-x-1.5 transition-colors cursor-pointer border-b-2 whitespace-nowrap ${
                  activeTab === 'quotations'
                    ? 'border-[#E09C47] text-[#E09C47]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Quotations ({history.quotations.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('invoices')}
                className={`pb-2.5 flex items-center space-x-1.5 transition-colors cursor-pointer border-b-2 whitespace-nowrap ${
                  activeTab === 'invoices'
                    ? 'border-[#E09C47] text-[#E09C47]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Invoices ({history.invoices.length})</span>
              </button>
            </div>
          </div>

          {/* Tab Contents */}
          <div className="min-h-[220px]">
            {/* Tab: Facilities & Locations */}
            {activeTab === 'locations' && (
              <div className="space-y-3">
                {customer.locations.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {customer.locations.map((loc) => (
                      <div
                        key={loc.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-2 relative"
                      >
                        <div className="flex items-start justify-between">
                          <span className="font-bold text-slate-900 text-xs flex items-center">
                            <MapPin className="w-3.5 h-3.5 mr-1 text-[#E09C47]" />
                            {loc.locationName}
                          </span>
                          {loc.isPrimary && (
                            <Badge variant="info" className="text-[10px]">
                              Primary Facility
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-slate-600">{loc.address}</p>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {loc.area ? `${loc.area}, ` : ''}{loc.city}
                        </div>
                        {loc.contactPerson && (
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                            <span>Contact: {loc.contactPerson}</span>
                            {loc.contactPhone && <span className="font-mono">{loc.contactPhone}</span>}
                          </div>
                        )}
                        {loc.landmarkNotes && (
                          <p className="text-[11px] text-slate-400 italic bg-slate-50 p-1.5 rounded-md">
                            Note: {loc.landmarkNotes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <MapPin className="mx-auto h-6 w-6 text-slate-300 mb-1" />
                    No registered facility locations found.
                  </div>
                )}
              </div>
            )}

            {/* Tab: Job Cards */}
            {activeTab === 'jobs' && (
              <div className="space-y-3">
                {history.serviceRequests.length > 0 ? (
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">Job Reference</th>
                          <th className="py-2.5 px-3">Equipment</th>
                          <th className="py-2.5 px-3">Problem Description</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3">Date</th>
                          <th className="py-2.5 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {history.serviceRequests.map((sr) => (
                          <tr key={sr.id} className="hover:bg-slate-50/80">
                            <td className="py-2 px-3 font-mono font-bold text-slate-900">
                              {sr.referenceCode}
                            </td>
                            <td className="py-2 px-3 text-slate-700">
                              {sr.equipmentSummary || 'General Machine'}
                            </td>
                            <td className="py-2 px-3 text-slate-600 max-w-xs truncate" title={sr.problemDescription}>
                              {sr.problemDescription}
                            </td>
                            <td className="py-2 px-3">
                              <Badge variant="outline" className="text-[10px]">
                                {sr.status}
                              </Badge>
                            </td>
                            <td className="py-2 px-3 text-slate-500 font-mono whitespace-nowrap">
                              {formatUaeDate(sr.createdAt)}
                            </td>
                            <td className="py-2 px-3 text-right">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  onClose();
                                  navigate(`/admin/servicerequests/${sr.id}`);
                                }}
                                className="h-6 text-[11px] px-2"
                              >
                                View Ticket
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <FileText className="mx-auto h-6 w-6 text-slate-300 mb-1" />
                    No Job Cards or service tickets recorded for this customer.
                  </div>
                )}
              </div>
            )}

            {/* Tab: Quotations */}
            {activeTab === 'quotations' && (
              <div className="space-y-3">
                {history.quotations.length > 0 ? (
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">Quotation #</th>
                          <th className="py-2.5 px-3">Type</th>
                          <th className="py-2.5 px-3 text-right">Grand Total</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3">Date</th>
                          <th className="py-2.5 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {history.quotations.map((q) => (
                          <tr key={q.id} className="hover:bg-slate-50/80">
                            <td className="py-2 px-3 font-mono font-bold text-slate-900">
                              {q.quotationNumber}
                            </td>
                            <td className="py-2 px-3 text-slate-600">{q.quotationType}</td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                              {q.grandTotal.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {q.currencyCode}
                            </td>
                            <td className="py-2 px-3">
                              <Badge variant="outline" className="text-[10px]">
                                {q.status}
                              </Badge>
                            </td>
                            <td className="py-2 px-3 text-slate-500 font-mono whitespace-nowrap">
                              {formatUaeDate(q.createdAt)}
                            </td>
                            <td className="py-2 px-3 text-right">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  onClose();
                                  navigate(`/admin/quotations/${q.id}`);
                                }}
                                className="h-6 text-[11px] px-2"
                              >
                                View Quote
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <FileSpreadsheet className="mx-auto h-6 w-6 text-slate-300 mb-1" />
                    No quotations generated for this customer.
                  </div>
                )}
              </div>
            )}

            {/* Tab: Invoices */}
            {activeTab === 'invoices' && (
              <div className="space-y-3">
                {history.invoices.length > 0 ? (
                  <>
                    {/* Mobile Invoices Card List (md:hidden) */}
                    <div className="md:hidden space-y-3">
                      {history.invoices.map((inv) => (
                        <div
                          key={inv.id}
                          className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs space-y-3"
                        >
                          {/* Invoice Number & Workflow Type / Status */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <span className="font-mono font-bold text-sm text-slate-900 break-words block">
                                {inv.invoiceNumber}
                              </span>
                              {inv.invoiceType && (
                                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 mt-1">
                                  {inv.invoiceType}
                                </span>
                              )}
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                                Status
                              </span>
                              <Badge variant="outline" className="text-[10px] font-semibold">
                                {inv.status}
                              </Badge>
                            </div>
                          </div>

                          {/* Total Prominent Section */}
                          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-150 flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                              Total
                            </span>
                            <span className="text-sm font-bold font-mono text-slate-900">
                              AED {inv.grandTotal.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>

                          {/* Compact 2-Column Financial Section: Paid vs Balance Due */}
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-150">
                              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                                Paid
                              </span>
                              <span className="font-mono font-bold text-emerald-600 block mt-0.5">
                                AED {inv.amountPaid.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            </div>
                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-150">
                              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                                Balance Due
                              </span>
                              <span className={`font-mono font-bold block mt-0.5 ${inv.balanceDue > 0 ? 'text-rose-600' : 'text-slate-600'}`}>
                                AED {inv.balanceDue.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            </div>
                          </div>

                          {/* Footer: Issued Date & View Invoice Button */}
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                            <div>
                              <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">
                                Issued Date
                              </span>
                              <span className="text-xs font-mono font-medium text-slate-700">
                                {formatUaeDate(inv.issuedAt)}
                              </span>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                onClose();
                                navigate(`/admin/invoices/${inv.id}`);
                              }}
                              className="h-8 text-xs px-3 whitespace-nowrap font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border-slate-300 shadow-2xs inline-flex items-center space-x-1 shrink-0 cursor-pointer"
                            >
                              <span>View Invoice</span>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop Invoice Table (hidden md:block) */}
                    <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3">Invoice #</th>
                            <th className="py-2.5 px-3">Type</th>
                            <th className="py-2.5 px-3 text-right">Total</th>
                            <th className="py-2.5 px-3 text-right">Paid</th>
                            <th className="py-2.5 px-3 text-right">Balance Due</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3">Issued Date</th>
                            <th className="py-2.5 px-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {history.invoices.map((inv) => (
                            <tr key={inv.id} className="hover:bg-slate-50/80">
                              <td className="py-2 px-3 font-mono font-bold text-slate-900">
                                {inv.invoiceNumber}
                              </td>
                              <td className="py-2 px-3 text-slate-600">{inv.invoiceType}</td>
                              <td className="py-2 px-3 text-right font-mono text-slate-900">
                                {inv.grandTotal.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-emerald-600">
                                {inv.amountPaid.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                              <td className={`py-2 px-3 text-right font-mono font-bold ${inv.balanceDue > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                {inv.balanceDue.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                              <td className="py-2 px-3">
                                <Badge variant="outline" className="text-[10px]">
                                  {inv.status}
                                </Badge>
                              </td>
                              <td className="py-2 px-3 text-slate-500 font-mono whitespace-nowrap">
                                {formatUaeDate(inv.issuedAt)}
                              </td>
                              <td className="py-2 px-3 text-right">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    onClose();
                                    navigate(`/admin/invoices/${inv.id}`);
                                  }}
                                  className="h-6 text-[11px] px-2 whitespace-nowrap"
                                >
                                  View Invoice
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
                    <Receipt className="mx-auto h-6 w-6 text-slate-300 mb-1" />
                    No invoices recorded for this customer.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
