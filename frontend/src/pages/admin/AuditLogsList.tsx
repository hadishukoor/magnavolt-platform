import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../../services/dashboardService';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { SkeletonTable } from '../../components/ui/Skeleton';
import {
  Search,
  History,
  AlertCircle,
  Clock,
  Activity,
  User,
} from 'lucide-react';

export function AuditLogsList() {
  const { data: activityLogs, isLoading, isError } = useQuery({
    queryKey: ['auditlogs'],
    queryFn: () => dashboardService.getRecentActivity(50),
    staleTime: 30000,
  });

  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = (activityLogs || []).filter((log) => {
    if (!log) return false;
    const term = (searchTerm || '').toLowerCase().trim();
    if (!term) return true;

    const entityType = log.entityType ? String(log.entityType).toLowerCase() : '';
    const action = log.action ? String(log.action).toLowerCase() : '';
    const entityId = log.entityId != null ? String(log.entityId).toLowerCase() : '';
    const performedBy = log.performedBy ? String(log.performedBy).toLowerCase() : '';
    const details = log.details ? String(log.details).toLowerCase() : '';

    return (
      entityType.includes(term) ||
      action.includes(term) ||
      entityId.includes(term) ||
      performedBy.includes(term) ||
      details.includes(term)
    );
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Audit Activity & Event History Logs"
        subtitle="System Audit Ledger & Administrative Security Event History"
      />

      {/* Search Bar */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search audit entity, action, user..."
              className="pl-9 h-9 text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <History className="h-4 w-4 text-magnavolt-navy" />
            <span>Audit Trail Event Logs ({filteredLogs.length})</span>
          </CardTitle>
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
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Event ID</th>
                    <th className="py-3 px-4">Entity Type</th>
                    <th className="py-3 px-3">Entity ID</th>
                    <th className="py-3 px-4">Action Summary</th>
                    <th className="py-3 px-4">Performed By</th>
                    <th className="py-3 px-4 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredLogs.map((log) => (
                    <tr key={log.id || Math.random()} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-500 font-bold whitespace-nowrap">#{log.id ?? '-'}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-block bg-slate-100 text-slate-900 font-bold px-2 py-0.5 rounded text-[11px] uppercase tracking-wider">
                          {log.entityType || 'System'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">#{log.entityId ?? '-'}</td>
                      <td className="py-3 px-4 text-slate-800 font-semibold">{log.action || 'System Action'}</td>
                      <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                        <span className="inline-flex items-center">
                          <User className="h-3 w-3 mr-1 text-slate-400" />
                          {log.performedBy || 'System'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-500 whitespace-nowrap">
                        <span className="inline-flex items-center">
                          <Clock className="h-3 w-3 mr-1 text-slate-400" />
                          {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Recent'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <Activity className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700">No Audit Events Logged</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
