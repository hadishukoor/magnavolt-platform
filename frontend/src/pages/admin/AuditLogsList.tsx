import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../../services/dashboardService';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { formatUaeDateTime } from '../../utils/dateUtils';
import {
  Search,
  History,
  AlertCircle,
  Clock,
  Activity,
  UserCheck,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export function AuditLogsList() {
  const { data: auditData, isLoading, isError, refetch } = useQuery({
    queryKey: ['auditlogs'],
    queryFn: () => dashboardService.getAuditLogs({ pageSize: 100 }),
    staleTime: 15000,
  });

  const activityLogs = auditData?.items || [];

  const [searchTerm, setSearchTerm] = useState('');

  const getModuleBadge = (moduleName?: string) => {
    const mod = (moduleName || '').toLowerCase();
    switch (mod) {
      case 'servicerequest':
      case 'service request':
        return <Badge variant="info">Service Request</Badge>;
      case 'quotation':
        return <Badge variant="warning">Quotation Engine</Badge>;
      case 'invoice':
        return <Badge variant="success">Invoice Billing</Badge>;
      case 'part':
      case 'sparepart':
        return <Badge variant="neutral">Spare Parts</Badge>;
      case 'staff':
      case 'staffmember':
        return <Badge variant="neutral">Staff Roster</Badge>;
      default:
        return <Badge variant="neutral">{moduleName || 'System'}</Badge>;
    }
  };

  const formatReferenceId = (entityName?: string, entityId?: number | string, timestamp?: string | Date) => {
    if (!entityId && entityId !== 0) return 'N/A';
    const idStr = String(entityId).trim();
    if (!idStr) return 'N/A';

    // If already formatted (e.g., "SR-2026-0001", "QT-2026-0001", "INV-2026-0001", "PRT-0001")
    if (/^[A-Z]{2,4}-\d{4}-\d{4}/i.test(idStr) || /^[A-Z]{2,4}-\d{3,6}/i.test(idStr)) {
      return idStr.toUpperCase();
    }

    const year = timestamp ? new Date(timestamp).getFullYear() : new Date().getFullYear();
    const mod = (entityName || '').toLowerCase();
    const num = parseInt(idStr, 10);
    const padded4 = !isNaN(num) ? String(num).padStart(4, '0') : idStr;

    if (mod.includes('servicerequest') || mod.includes('service request') || mod === 'sr') {
      return `SR-${year}-${padded4}`;
    }
    if (mod.includes('quotation') || mod === 'qt') {
      return `QT-${year}-${padded4}`;
    }
    if (mod.includes('invoice') || mod === 'inv') {
      return `INV-${year}-${padded4}`;
    }
    if (mod.includes('part') || mod === 'sparepart' || mod === 'prt') {
      return `PRT-${padded4}`;
    }
    if (mod.includes('customer') || mod === 'cust') {
      return `CUST-${padded4}`;
    }
    if (mod.includes('company') || mod === 'comp') {
      return `COMP-${padded4}`;
    }

    return !isNaN(num) ? `#${num}` : idStr;
  };

  const filteredLogs = (activityLogs || []).filter((log) => {
    if (!log) return false;
    const term = (searchTerm || '').toLowerCase().trim();
    if (!term) return true;

    const moduleName = String(log.entityName || log.entityType || '').toLowerCase();
    const action = String(log.actionText || log.action || '').toLowerCase();
    const refId = String(log.entityId || '').toLowerCase();
    const user = String(log.performedByUsername || log.performedBy || '').toLowerCase();
    const role = String(log.performedByRole || '').toLowerCase();

    return (
      moduleName.includes(term) ||
      action.includes(term) ||
      refId.includes(term) ||
      user.includes(term) ||
      role.includes(term)
    );
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Audit Activity & Event History Logs"
        subtitle="System Audit Ledger & Administrative Security Event History"
      />

      {/* Search Bar & Summary Card */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardContent className="p-3.5 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-3.5 sm:top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by module, action, reference ID, or user..."
              className="pl-9 h-11 sm:h-10 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center space-x-2 text-xs text-emerald-800 bg-emerald-50/80 border border-emerald-200/80 px-3 py-2 rounded-xl font-semibold uppercase tracking-wider self-start md:self-auto">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span className="text-[11px] leading-tight">Audit Logging Active (Immutable System Records)</span>
          </div>
        </CardContent>
      </Card>

      {/* Audit Log Table & Mobile Cards */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="p-3.5 sm:p-4 sm:pb-3 flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-sm sm:text-base font-bold text-slate-900 flex items-center space-x-2">
            <History className="h-4 w-4 text-magnavolt-navy shrink-0" />
            <span>Audit Trail Records ({filteredLogs.length})</span>
          </CardTitle>
          <button
            onClick={() => refetch()}
            className="text-xs text-slate-600 hover:text-slate-900 font-semibold flex items-center space-x-1.5 px-3 py-2 min-h-[36px] rounded-lg border border-slate-200 sm:border-transparent hover:bg-slate-50 transition-colors"
          >
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            <span>Refresh Ledger</span>
          </button>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <SkeletonTable rows={6} />
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-xs text-red-600 space-y-2">
              <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
              <p className="font-bold">Failed to load system audit logs from backend.</p>
            </div>
          ) : filteredLogs.length > 0 ? (
            <>
              {/* DESKTOP TABLE: APPROVED BASELINE (Visible only on lg: screens >= 1024px) */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">User / Role</th>
                      <th className="py-3 px-3">Module</th>
                      <th className="py-3 px-3">Reference ID</th>
                      <th className="py-3 px-4">Action Performed</th>
                      <th className="py-3 px-4 text-center">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredLogs.map((log) => (
                      <tr key={log.id || Math.random()} className="hover:bg-slate-50/80 transition-colors">
                        {/* Date & Time */}
                        <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                          <span className="inline-flex items-center">
                            <Clock className="h-3.5 w-3.5 mr-1.5 text-slate-400" />
                            {log.createdAt || log.timestamp
                              ? formatUaeDateTime(log.createdAt || log.timestamp!)
                              : 'N/A'}
                          </span>
                        </td>

                        {/* User & Role */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 flex items-center">
                              <UserCheck className="h-3.5 w-3.5 mr-1 text-magnavolt-navy" />
                              {log.performedByUsername || log.performedBy || 'admin'}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {log.performedByRole || 'System Admin'}
                            </span>
                          </div>
                        </td>

                        {/* Module */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          {getModuleBadge(log.entityName || log.entityType)}
                        </td>

                        {/* Reference ID */}
                        <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                          {formatReferenceId(log.entityName || log.entityType, log.entityId, log.createdAt || log.timestamp)}
                        </td>

                        {/* Action Performed */}
                        <td className="py-3 px-4 text-slate-800 font-semibold max-w-md">
                          {log.actionText || log.action || 'System Action Recorded'}
                        </td>

                        {/* Result */}
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
                            Success
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE AUDIT LOG CARDS: DEDICATED MOBILE UI (Visible only on < lg screens) */}
              <div className="block lg:hidden divide-y divide-slate-100">
                {filteredLogs.map((log) => (
                  <div key={log.id || Math.random()} className="p-4 space-y-2.5">
                    {/* Top Row: Module Badge + Reference ID + Result Badge */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {getModuleBadge(log.entityName || log.entityType)}
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                          {formatReferenceId(log.entityName || log.entityType, log.entityId, log.createdAt || log.timestamp)}
                        </span>
                      </div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
                        Success
                      </span>
                    </div>

                    {/* Action Performed: Full description with natural multi-line wrapping */}
                    <div className="text-sm font-semibold text-slate-800 leading-snug break-words">
                      {log.actionText || log.action || 'System Action Recorded'}
                    </div>

                    {/* Bottom Row: User & Role + UAE Timestamp */}
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <UserCheck className="h-3.5 w-3.5 text-magnavolt-navy shrink-0" />
                        <span className="font-bold text-slate-900 truncate">
                          {log.performedByUsername || log.performedBy || 'admin'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          ({log.performedByRole || 'Admin'})
                        </span>
                      </div>

                      <div className="font-mono text-[11px] text-slate-500 inline-flex items-center shrink-0">
                        <Clock className="h-3 w-3 mr-1 text-slate-400" />
                        <span>
                          {log.createdAt || log.timestamp
                            ? formatUaeDateTime(log.createdAt || log.timestamp!)
                            : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <Activity className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700">No Audit Events Match Search Criteria</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
