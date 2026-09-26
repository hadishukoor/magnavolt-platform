import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '../../services/authService';
import { useToastStore } from '../../store/useToastStore';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { formatUaeDateTime } from '../../utils/dateUtils';
import { ActiveSessionDto } from '../../types/auth.types';
import {
  ShieldAlert,
  Search,
  Laptop,
  Smartphone,
  Globe,
  Clock,
  AlertTriangle,
  LogOut,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';

export function AdminSessionsList() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();
  const [searchTerm, setSearchTerm] = useState('');

  // Selected session for single termination
  const [revokeTarget, setRevokeTarget] = useState<ActiveSessionDto | null>(null);
  // Selected user for all sessions termination
  const [revokeUserTarget, setRevokeUserTarget] = useState<{ userId: number; username: string } | null>(null);

  const { data: sessions, isLoading, isError, refetch } = useQuery({
    queryKey: ['activeSessions'],
    queryFn: () => authService.getActiveSessions(),
    refetchInterval: 10000, // Refresh every 10s for live session monitoring
  });

  const revokeSessionMutation = useMutation({
    mutationFn: (sessionId: string) => authService.revokeSession(sessionId),
    onSuccess: (_, sessionId) => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
      addToast({
        type: 'success',
        title: 'Session Terminated',
        description: `Active session '${sessionId}' was revoked immediately.`,
      });
      setRevokeTarget(null);
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to terminate session.';
      addToast({ type: 'error', title: 'Revocation Failed', description: msg });
    },
  });

  const revokeUserSessionsMutation = useMutation({
    mutationFn: (userId: number) => authService.revokeUserSessions(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
      addToast({
        type: 'success',
        title: 'User Sessions Terminated',
        description: 'All active sessions for this account were revoked immediately.',
      });
      setRevokeUserTarget(null);
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to terminate user sessions.';
      addToast({ type: 'error', title: 'Revocation Failed', description: msg });
    },
  });

  const filteredSessions = (sessions || []).filter((s) => {
    if (!s) return false;
    const term = (searchTerm || '').toLowerCase().trim();
    if (!term) return true;
    const usr = (s.username || '').toLowerCase();
    const staff = (s.staffName || '').toLowerCase();
    const sid = (s.sessionId || '').toLowerCase();
    const ip = (s.createdByIp || '').toLowerCase();
    const role = (s.role || '').toLowerCase();
    return usr.includes(term) || staff.includes(term) || sid.includes(term) || ip.includes(term) || role.includes(term);
  });

  const totalSessions = sessions?.length || 0;
  const techSessions = (sessions || []).filter((s) => s.role.toLowerCase() === 'technician').length;
  const adminSessions = (sessions || []).filter((s) => s.role.toLowerCase() === 'admin').length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Active User Sessions & Security Access Control"
        subtitle="Live Authenticated Mobile Terminals & Browser Sessions Management"
        action={
          <Button size="sm" variant="outline" onClick={() => refetch()} className="w-full sm:w-auto min-h-[40px] text-xs">
            <Clock className="h-3.5 w-3.5 mr-1 text-slate-500" />
            <span>Refresh Live Sessions</span>
          </Button>
        }
      />

      {/* KPI Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Active Sessions</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{totalSessions}</div>
            </div>
            <div className="p-3 bg-slate-100 rounded-xl text-slate-700">
              <Globe className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card className="border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Technician Terminals</div>
              <div className="text-2xl font-black text-[#E09C47] mt-1">{techSessions}</div>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl text-[#E09C47]">
              <Smartphone className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card className="border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">Admin Portals</div>
              <div className="text-2xl font-black text-blue-900 mt-1">{adminSessions}</div>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl text-blue-700">
              <Laptop className="h-5 w-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* Search & Filter Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white">
        <CardContent className="p-3.5 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-3.5 sm:top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search user, technician, session ID, IP..."
              className="pl-9 h-11 sm:h-10 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-xs text-slate-500 font-mono flex items-center gap-1.5 self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
            <span>Auto-refreshing every 10 seconds</span>
          </div>
        </CardContent>
      </Card>

      {/* Sessions Table & Mobile Cards */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold text-slate-900 flex items-center justify-between">
            <span>Live Authenticated Sessions ({filteredSessions.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <SkeletonTable rows={5} />
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-xs text-rose-600 space-y-2">
              <AlertTriangle className="mx-auto h-8 w-8 text-rose-500" />
              <p className="font-bold">Failed to load active sessions from host.</p>
            </div>
          ) : filteredSessions.length > 0 ? (
            <>
              {/* DESKTOP TABLE: APPROVED BASELINE (Visible only on lg: screens >= 1024px) */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                    <tr>
                      <th className="py-3 px-4">User Account</th>
                      <th className="py-3 px-4">Role / Staff</th>
                      <th className="py-3 px-4">Session ID</th>
                      <th className="py-3 px-4">IP Address</th>
                      <th className="py-3 px-4">Established (UAE Time)</th>
                      <th className="py-3 px-4 text-right">Security Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredSessions.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <div className="h-7 w-7 rounded-full bg-slate-900 text-white font-black text-[11px] flex items-center justify-center">
                              {s.username.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <span className="font-mono">{s.username}</span>
                              {s.isCurrent && (
                                <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  This Session
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center space-x-1.5">
                            {s.role.toLowerCase() === 'admin' ? (
                              <Badge variant="info">Admin</Badge>
                            ) : (
                              <Badge variant="warning">Technician</Badge>
                            )}
                            {s.staffName && (
                              <span className="text-[11px] font-semibold text-slate-600">
                                ({s.staffName})
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-4 font-mono text-[11px] text-slate-500 max-w-[200px] truncate" title={s.sessionId}>
                          {s.sessionId}
                        </td>

                        <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                          <span className="inline-flex items-center space-x-1">
                            <Globe className="h-3 w-3 text-slate-400" />
                            <span>{s.createdByIp || '127.0.0.1'}</span>
                          </span>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-600">
                          <div>{formatUaeDateTime(s.createdAt)}</div>
                          {s.expiresAt && (
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              Expires: {formatUaeDateTime(s.expiresAt)}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => setRevokeTarget(s)}
                            className="h-7 text-xs text-rose-700 border-rose-200 bg-rose-50 hover:bg-rose-100 hover:text-rose-900"
                            title="Terminate this individual session"
                          >
                            <LogOut className="h-3 w-3 mr-1" />
                            <span>Terminate</span>
                          </Button>

                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => setRevokeUserTarget({ userId: s.userId, username: s.username })}
                            className="h-7 text-xs text-slate-700 border-slate-300 bg-white hover:bg-slate-100"
                            title="Revoke all active sessions for this account"
                          >
                            <KeyRound className="h-3 w-3 mr-1 text-slate-500" />
                            <span>Revoke All</span>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE SESSIONS CARDS: DEDICATED MOBILE UI (Visible only on < lg screens) */}
              <div className="block lg:hidden divide-y divide-slate-100">
                {filteredSessions.map((s) => (
                  <div key={s.id} className="p-4 space-y-3.5">
                    {/* Top Row: User Avatar, Username, 'This Session' badge, Role badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-9 w-9 rounded-full bg-slate-900 text-white font-black text-xs flex items-center justify-center shrink-0">
                          {s.username.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-bold text-slate-900 text-sm truncate">
                              {s.username}
                            </span>
                            {s.isCurrent && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                This Session
                              </span>
                            )}
                          </div>
                          {s.staffName && (
                            <div className="text-xs text-slate-500 truncate">
                              {s.staffName}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="shrink-0">
                        {s.role.toLowerCase() === 'admin' ? (
                          <Badge variant="info">Admin</Badge>
                        ) : (
                          <Badge variant="warning">Technician</Badge>
                        )}
                      </div>
                    </div>

                    {/* Session Details Box */}
                    <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-200/60 space-y-2 text-xs">
                      {/* Session ID */}
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-slate-400 font-medium shrink-0">Session ID:</span>
                        <span className="font-mono text-slate-700 font-semibold text-[11px] break-all text-right select-all" title={s.sessionId}>
                          {s.sessionId}
                        </span>
                      </div>

                      {/* IP Address */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400 font-medium shrink-0">IP Address:</span>
                        <span className="font-mono text-slate-700 font-semibold text-xs inline-flex items-center gap-1">
                          <Globe className="h-3 w-3 text-slate-400" />
                          <span>{s.createdByIp || '127.0.0.1'}</span>
                        </span>
                      </div>

                      {/* Established UAE Time */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400 font-medium shrink-0">Established:</span>
                        <span className="font-mono text-slate-700 font-semibold text-xs inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-slate-400" />
                          <span>{formatUaeDateTime(s.createdAt)}</span>
                        </span>
                      </div>

                      {/* Expiration UAE Time */}
                      {s.expiresAt && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-400 font-medium shrink-0">Expires:</span>
                          <span className="font-mono text-slate-500 font-medium text-xs">
                            {formatUaeDateTime(s.expiresAt)}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Security Actions: Full Touch Targets */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setRevokeTarget(s)}
                        className="min-h-[42px] text-xs font-bold text-rose-700 border-rose-200 bg-rose-50 hover:bg-rose-100 hover:text-rose-900 justify-center"
                        title="Terminate this individual session"
                      >
                        <LogOut className="h-3.5 w-3.5 mr-1 text-rose-600" />
                        <span>Terminate</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setRevokeUserTarget({ userId: s.userId, username: s.username })}
                        className="min-h-[42px] text-xs font-semibold text-slate-700 border-slate-300 bg-white hover:bg-slate-100 justify-center"
                        title="Revoke all active sessions for this account"
                      >
                        <KeyRound className="h-3.5 w-3.5 mr-1 text-slate-500" />
                        <span>Revoke All</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <CheckCircle2 className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700">No Matching Active Sessions</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal 1: Terminate Single Session Confirmation */}
      <Dialog
        isOpen={!!revokeTarget}
        onClose={() => setRevokeTarget(null)}
        title="Terminate User Session"
      >
        <div className="space-y-4 pt-2 text-xs">
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-3 text-amber-900">
            <AlertTriangle className="h-5 w-5 text-[#E09C47] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Immediate Remote Logout</p>
              <p className="mt-1 leading-relaxed">
                Terminating session <code className="font-mono bg-white px-1 py-0.5 rounded border border-amber-200">{revokeTarget?.sessionId}</code> for user <strong>{revokeTarget?.username}</strong> will immediately invalidate their authentication token on the server.
              </p>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRevokeTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => revokeTarget && revokeSessionMutation.mutate(revokeTarget.sessionId)}
              isLoading={revokeSessionMutation.isPending}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
            >
              <LogOut className="h-3.5 w-3.5 mr-1" /> Terminate Session Now
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Modal 2: Revoke ALL Sessions For User Confirmation */}
      <Dialog
        isOpen={!!revokeUserTarget}
        onClose={() => setRevokeUserTarget(null)}
        title={`Revoke All Sessions for ${revokeUserTarget?.username}`}
      >
        <div className="space-y-4 pt-2 text-xs">
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-3 text-rose-900">
            <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Complete Account Sign-Out</p>
              <p className="mt-1 leading-relaxed">
                This action will invalidate <strong>all active mobile terminals and browser sessions</strong> for account <strong className="font-mono">{revokeUserTarget?.username}</strong>. The user will be required to re-authenticate with their password on all devices.
              </p>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRevokeUserTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => revokeUserTarget && revokeUserSessionsMutation.mutate(revokeUserTarget.userId)}
              isLoading={revokeUserSessionsMutation.isPending}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
            >
              <KeyRound className="h-3.5 w-3.5 mr-1" /> Force Complete Sign-Out
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
