import { WorkHistoryReportItem } from '../../types/financial.types';
import { Download, Wrench, Calendar, User } from 'lucide-react';
import { Link } from 'react-router-dom';

interface WorkHistoryTabProps {
  workHistory: WorkHistoryReportItem[];
  onDownloadReport: () => void;
}

export function WorkHistoryTab({ workHistory, onDownloadReport }: WorkHistoryTabProps) {
  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h4 className="text-sm font-bold text-slate-900">Service Operations & Technical Traceability</h4>
          <p className="text-xs text-slate-500">
            Total Completed & Active Service Requests: <span className="font-bold text-slate-900">{workHistory.length} Jobs</span>
          </p>
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <button
            onClick={onDownloadReport}
            className="w-full sm:w-auto justify-center px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex items-center space-x-1.5 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Download Work History (PDF)</span>
          </button>
        </div>
      </div>

      {/* Mobile Work History Cards View (md:hidden) */}
      <div className="md:hidden space-y-3">
        {workHistory.length === 0 ? (
          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm text-center text-slate-400 text-xs">
            No service tickets recorded for this account.
          </div>
        ) : (
          workHistory.map((job) => (
            <div key={job.serviceRequestId} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-2.5">
              {/* Header: Job Ref & Service Type */}
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={`/admin/servicerequests/${job.serviceRequestId}`}
                  className="text-brand-orange hover:text-brand-orange-600 hover:underline font-mono font-bold text-xs inline-flex items-center space-x-1.5"
                >
                  <Wrench className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                  <span>{job.jobReference}</span>
                </Link>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-800 border border-slate-200 shrink-0">
                  {job.serviceType}
                </span>
              </div>

              {/* Date & Equipment */}
              <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 gap-1">
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  <span>{job.serviceDate ? job.serviceDate.slice(0, 10) : '-'}</span>
                </span>
                <span className="font-medium text-slate-800">
                  {job.equipmentSummary || 'General Equipment'}
                </span>
              </div>

              {/* Problem / Findings */}
              {job.problemDescription && (
                <div className="text-xs text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-150 break-words">
                  {job.problemDescription}
                </div>
              )}

              {/* Footer: Technician & Invoice Amount */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs">
                <div className="flex items-center space-x-1 text-slate-500">
                  <User className="w-3 h-3 text-slate-400" />
                  <span>{job.technicianName || 'Unassigned'}</span>
                </div>
                <div className="text-right">
                  {job.invoiceNumber && (
                    <div className="font-mono text-[10px] text-slate-400">Inv #{job.invoiceNumber}</div>
                  )}
                  {job.invoicedAmountAed !== undefined && job.invoicedAmountAed !== null ? (
                    <div className="font-mono font-bold text-slate-900">AED {job.invoicedAmountAed.toFixed(2)}</div>
                  ) : (
                    <div className="text-slate-300">-</div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table (hidden md:block) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-3">Job Reference</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Service Type</th>
                <th className="py-3 px-3">Equipment / Machinery</th>
                <th className="py-3 px-4">Reported Problem & Findings</th>
                <th className="py-3 px-3">Technician</th>
                <th className="py-3 px-3">Invoice #</th>
                <th className="py-3 px-3 text-right">Invoiced Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {workHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No service tickets recorded for this account.
                  </td>
                </tr>
              ) : (
                workHistory.map((job) => (
                  <tr key={job.serviceRequestId} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 whitespace-nowrap">
                      <Link
                        to={`/admin/servicerequests/${job.serviceRequestId}`}
                        className="text-brand-orange hover:text-brand-orange-600 hover:underline font-mono font-bold inline-flex items-center space-x-1.5 cursor-pointer"
                        title={`Open Service Request ${job.jobReference}`}
                      >
                        <Wrench className="w-3.5 h-3.5 text-brand-orange flex-shrink-0" />
                        <span>{job.jobReference}</span>
                      </Link>
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {job.serviceDate ? job.serviceDate.slice(0, 10) : '-'}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                        {job.serviceType}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-800 font-medium max-w-xs truncate">
                      {job.equipmentSummary || 'General'}
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                      {job.problemDescription || '-'}
                    </td>
                    <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                      {job.technicianName || '-'}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {job.invoiceNumber || '-'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {job.invoicedAmountAed !== undefined && job.invoicedAmountAed !== null ? (
                        <span>AED {job.invoicedAmountAed.toFixed(2)}</span>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
