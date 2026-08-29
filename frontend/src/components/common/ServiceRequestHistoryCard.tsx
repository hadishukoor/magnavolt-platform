import React from 'react';
import { useServiceRequestActivities } from '../../features/servicerequests/hooks/useServiceRequests';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { formatPersistedTimestamp } from '../../utils/dateUtils';
import {
  History,
  ShieldAlert,
  CheckCircle2,
  Clock,
  User,
  AlertCircle,
} from 'lucide-react';

interface ServiceRequestHistoryCardProps {
  serviceRequestId: number;
  className?: string;
}

export function ServiceRequestHistoryCard({
  serviceRequestId,
  className = '',
}: ServiceRequestHistoryCardProps) {
  const { data: activities, isLoading, isError } = useServiceRequestActivities(serviceRequestId);

  return (
    <Card className={`border-slate-200 shadow-xs bg-white ${className}`}>
      <CardHeader className="border-b border-slate-100 pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-bold text-slate-900 flex items-center space-x-2">
          <History className="h-4 w-4 text-slate-600" />
          <span>Operational Work History & Audit Trail</span>
        </CardTitle>
        {activities && activities.length > 0 && (
          <span className="text-[10px] font-mono text-slate-500 font-semibold bg-slate-100 px-2 py-0.5 rounded">
            {activities.length} Event{activities.length === 1 ? '' : 's'}
          </span>
        )}
      </CardHeader>

      <CardContent className="p-4 sm:p-5">
        {isLoading ? (
          <div className="space-y-3 py-3">
            <div className="h-10 bg-slate-100 rounded animate-pulse" />
            <div className="h-10 bg-slate-100 rounded animate-pulse" />
          </div>
        ) : isError ? (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded border border-red-200 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Failed to load operational history.</span>
          </div>
        ) : !activities || activities.length === 0 ? (
          <div className="flex items-center justify-between p-4 bg-slate-50 border border-dashed border-slate-300 rounded-lg">
            <div className="flex items-center space-x-2 text-slate-600 text-xs font-medium">
              <History className="h-4 w-4 text-slate-400 shrink-0" />
              <span>No operational events or audit entries recorded yet.</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Ledger Initialized</span>
          </div>
        ) : (
          <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {activities.map((act) => {
              const isOverride = act.isOverride;

              return (
                <div key={act.id} className="relative group">
                  {/* Timeline dot */}
                  <div
                    className={`absolute -left-6 top-1 w-5 h-5 rounded-full flex items-center justify-center border-2 bg-white ${
                      isOverride
                        ? 'border-amber-500 text-amber-600'
                        : 'border-slate-400 text-slate-500'
                    }`}
                  >
                    {isOverride ? (
                      <ShieldAlert className="w-2.5 h-2.5 fill-amber-500/20 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="w-2.5 h-2.5 text-slate-600" />
                    )}
                  </div>

                  {/* Activity Content Box */}
                  <div
                    className={`p-3 rounded-lg border transition-all ${
                      isOverride
                        ? 'bg-amber-50/50 border-amber-200 text-amber-950 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                      <div className="flex items-center space-x-2">
                        {isOverride && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-amber-200 text-amber-900 border border-amber-300">
                            <ShieldAlert className="w-2.5 h-2.5 mr-1 text-amber-800 shrink-0" />
                            Admin Override
                          </span>
                        )}
                        <span className="text-xs font-bold text-slate-900 flex items-center space-x-1">
                          <User className="w-3 h-3 text-slate-400" />
                          <span>{act.performedByUsername}</span>
                          <span className="text-[10px] text-slate-500 font-normal">
                            ({act.performedByRole})
                          </span>
                        </span>
                      </div>

                      <span className="text-[10px] font-mono text-slate-500 flex items-center space-x-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{formatPersistedTimestamp(act.createdAt, true)}</span>
                      </span>
                    </div>

                    <p className="text-xs font-medium leading-relaxed">{act.action}</p>

                    {act.overrideReason && (
                      <div className="mt-2 p-2 rounded bg-white border border-amber-300 text-xs font-mono text-amber-900">
                        <span className="text-[10px] uppercase font-bold text-amber-800 block mb-0.5">
                          Override Justification Reason:
                        </span>
                        <p className="italic">"{act.overrideReason}"</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
