import { useState } from 'react';
import {
  useStaff,
  useCreateStaff,
  useUpdateStaff,
  useDeactivateStaff,
  useReactivateStaff,
  useRevokeStaffSessions,
} from '../../features/staff/hooks/useStaff';
import { StaffMemberDto } from '../../types/staff.types';
import { PermanentDeleteStaffModal } from '../../components/staff/PermanentDeleteStaffModal';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonTable } from '../../components/ui/Skeleton';
import {
  Search,
  Plus,
  Users,
  AlertCircle,
  Phone,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  UserCheck,
  KeyRound,
  ShieldAlert,
  Wrench,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

export function StaffList() {
  const { data: staffList, isLoading, isError } = useStaff(true);
  const createMutation = useCreateStaff();
  const updateMutation = useUpdateStaff();
  const deactivateMutation = useDeactivateStaff();
  const reactivateMutation = useReactivateStaff();
  const revokeSessionsMutation = useRevokeStaffSessions();

  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<StaffMemberDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMemberDto | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<StaffMemberDto | null>(null);
  const [permanentDeleteTarget, setPermanentDeleteTarget] = useState<StaffMemberDto | null>(null);

  // Password Visibility States
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [showEditNewAccountPassword, setShowEditNewAccountPassword] = useState(false);

  // Forms
  const [createForm, setCreateForm] = useState({
    staffName: '',
    phoneNumber: '',
    expertise: 'Commercial Washers, VFD Inverters',
    remarks: '',
    isActive: true,
    createTechnicianAccount: false,
    username: '',
    email: '',
    password: '',
  });

  const [editForm, setEditForm] = useState({
    staffName: '',
    phoneNumber: '',
    expertise: '',
    remarks: '',
    isActive: true,
    createTechnicianAccount: false,
    username: '',
    email: '',
    password: '',
    isUserActive: true,
  });

  const filteredStaff = (staffList || []).filter((s) => {
    if (!s) return false;
    const term = (searchTerm || '').toLowerCase().trim();
    if (!term) return true;
    const name = s.staffName ? String(s.staffName).toLowerCase() : '';
    const phone = s.phoneNumber ? String(s.phoneNumber).toLowerCase() : '';
    const exp = s.expertise ? String(s.expertise).toLowerCase() : '';
    const rem = s.remarks ? String(s.remarks).toLowerCase() : '';
    const usr = s.username ? String(s.username).toLowerCase() : '';
    return name.includes(term) || phone.includes(term) || exp.includes(term) || rem.includes(term) || usr.includes(term);
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        staffName: createForm.staffName.trim(),
        phoneNumber: createForm.phoneNumber.trim(),
        expertise: createForm.expertise.trim(),
        remarks: createForm.remarks?.trim() || undefined,
        isActive: createForm.isActive,
        createTechnicianAccount: createForm.createTechnicianAccount,
        username: createForm.createTechnicianAccount && createForm.username?.trim() ? createForm.username.trim() : undefined,
        email: createForm.createTechnicianAccount && createForm.email?.trim() ? createForm.email.trim() : undefined,
        password: createForm.createTechnicianAccount && createForm.password?.trim() ? createForm.password.trim() : undefined,
      });
      setIsCreateOpen(false);
      setCreateForm({
        staffName: '',
        phoneNumber: '',
        expertise: 'Commercial Washers, VFD Inverters',
        remarks: '',
        isActive: true,
        createTechnicianAccount: false,
        username: '',
        email: '',
        password: '',
      });
      setShowCreatePassword(false);
    } catch {
      // Error handled by mutation toast
    }
  };

  const handleOpenEdit = (s: StaffMemberDto) => {
    setEditTarget(s);
    setShowEditPassword(false);
    setShowEditNewAccountPassword(false);
    setEditForm({
      staffName: s.staffName,
      phoneNumber: s.phoneNumber,
      expertise: s.expertise,
      remarks: s.remarks || '',
      isActive: s.isActive,
      createTechnicianAccount: false,
      username: s.username || '',
      email: s.email || '',
      password: '',
      isUserActive: s.isUserActive ?? true,
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    try {
      await updateMutation.mutateAsync({
        id: editTarget.id,
        data: {
          staffName: editForm.staffName.trim(),
          phoneNumber: editForm.phoneNumber.trim(),
          expertise: editForm.expertise.trim(),
          remarks: editForm.remarks?.trim() || undefined,
          isActive: editForm.isActive,
          createTechnicianAccount: editForm.createTechnicianAccount || undefined,
          username: editForm.username?.trim() || undefined,
          email: editForm.email?.trim() || undefined,
          password: editForm.password?.trim() ? editForm.password.trim() : undefined,
          isUserActive: editForm.isUserActive,
        },
      });
      setEditTarget(null);
    } catch {
      // Error handled by mutation toast
    }
  };

  const handleDeleteSubmit = async () => {
    if (!deleteTarget) return;
    try {
      await deactivateMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      // Error handled by mutation toast
    }
  };

  const handleReactivate = async (staff: StaffMemberDto) => {
    try {
      await reactivateMutation.mutateAsync(staff.id);
    } catch {
      // Error handled by mutation toast
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Engineering Staff Roster & Technician Directory"
        subtitle="On-Site Field Engineers, Workshop Specialists & Dispatch Roster"
        action={
          <Button
            onClick={() => { setIsCreateOpen(true); setShowCreatePassword(false); }}
            variant="accent"
            size="sm"
            className="w-full sm:w-auto min-h-[44px] sm:min-h-0 flex items-center justify-center font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg shadow-sm"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            <span>Register Staff Engineer</span>
          </Button>
        }
      />

      {/* Search Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white">
        <CardContent className="p-3 sm:p-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search engineer name, phone, login username..."
              className="pl-9 h-10 text-sm w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Table / Mobile Cards */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="pb-3 border-b border-slate-100">
          <CardTitle className="text-base font-bold text-slate-900">
            Engineering Roster ({filteredStaff.length})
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
              <p className="font-bold">Failed to load staff roster from backend host.</p>
            </div>
          ) : filteredStaff.length > 0 ? (
            <>
              {/* Mobile Card View (shown below lg viewport) */}
              <div className="block lg:hidden divide-y divide-slate-100">
                {filteredStaff.map((s) => (
                  <div key={s.id} className="p-4 space-y-3 hover:bg-slate-50/60 transition-colors">
                    {/* Top Row: Name, Assigned Badge, Status */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-slate-900 leading-snug break-words">
                          {s.staffName}
                        </h4>
                        {(s.assignedJobsCount ?? s.assignedActiveJobsCount ?? 0) > 0 && (
                          <div className="mt-1">
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                              <Wrench className="h-2.5 w-2.5 text-blue-600 shrink-0" />
                              <span>{s.assignedJobsCount ?? s.assignedActiveJobsCount} Assigned</span>
                              {(s.activeJobsCount ?? 0) > 0 && (
                                <span className="text-sky-700 bg-sky-100/80 px-1 rounded ml-1">({s.activeJobsCount} Active)</span>
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="shrink-0">
                        {s.isActive ? (
                          <Badge variant="success" className="inline-flex items-center text-[10px] uppercase font-bold">
                            <CheckCircle2 className="h-3 w-3 mr-1" /> Active
                          </Badge>
                        ) : (
                          <Badge variant="neutral" className="inline-flex items-center text-[10px] uppercase font-bold">
                            <XCircle className="h-3 w-3 mr-1" /> Inactive
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Contact & Account Row */}
                    <div className="bg-slate-50/80 rounded-lg p-2.5 space-y-2 border border-slate-100 text-xs">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="inline-flex items-center font-mono text-slate-800 font-semibold">
                          <Phone className="h-3.5 w-3.5 mr-1.5 text-slate-400 shrink-0" />
                          <a href={`tel:${s.phoneNumber.replace(/[^\d+]/g, '')}`} className="hover:underline">
                            {s.phoneNumber}
                          </a>
                        </span>

                        {s.hasAccount && s.username ? (
                          <div className="flex items-center space-x-1.5 shrink-0">
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded font-mono font-bold text-[11px] bg-amber-50 text-amber-900 border border-amber-200">
                              <UserCheck className="h-3 w-3 text-[#E09C47] shrink-0" />
                              <span>{s.username}</span>
                            </span>
                            {s.isUserActive === false && (
                              <span className="text-[10px] text-rose-600 font-bold bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 shrink-0">
                                Disabled
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center text-slate-400 text-[11px] shrink-0">
                            <XCircle className="h-3 w-3 mr-1 text-slate-300" />
                            No Account
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Engineering Expertise Tags */}
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Expertise</span>
                      <div className="flex flex-wrap gap-1">
                        {s.expertise.split(',').map((exp, idx) => (
                          <span
                            key={idx}
                            className="inline-block bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded text-[11px] border border-slate-200 break-words"
                          >
                            {exp.trim()}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className={`pt-2 border-t border-slate-100 grid ${s.isActive && (!s.hasAccount || !s.username) ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
                      {s.isActive ? (
                        <>
                          {s.hasAccount && s.username && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setRevokeTarget(s)}
                              className="min-h-[40px] px-2 text-[11px] font-semibold text-amber-700 border-amber-300 hover:bg-amber-50 flex items-center justify-center cursor-pointer shadow-2xs"
                              title="Revoke active sessions for this technician"
                            >
                              <KeyRound className="h-3.5 w-3.5 mr-1 text-amber-600 shrink-0" />
                              <span>Revoke Key</span>
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenEdit(s)}
                            className="min-h-[40px] px-2 text-[11px] font-semibold text-slate-700 hover:text-slate-900 border-slate-300 hover:bg-slate-100 flex items-center justify-center cursor-pointer shadow-2xs"
                            title="Edit Staff & Credentials"
                          >
                            <Edit className="h-3.5 w-3.5 mr-1 text-slate-500 shrink-0" />
                            <span>Edit Staff</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDeleteTarget(s)}
                            className="min-h-[40px] px-2 text-[11px] font-semibold text-amber-700 hover:text-amber-800 border-amber-300 hover:bg-amber-50 flex items-center justify-center cursor-pointer shadow-2xs"
                            title="Deactivate Staff Member"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1 text-amber-600 shrink-0" />
                            <span>Deactivate</span>
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReactivate(s)}
                            disabled={reactivateMutation.isPending}
                            className="min-h-[40px] px-2 text-[11px] font-semibold text-emerald-700 border-emerald-300 hover:bg-emerald-50 flex items-center justify-center cursor-pointer shadow-2xs"
                            title="Reactivate Technician"
                          >
                            <RotateCcw className="h-3.5 w-3.5 mr-1 text-emerald-600 shrink-0" />
                            <span>Reactivate</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenEdit(s)}
                            className="min-h-[40px] px-2 text-[11px] font-semibold text-slate-700 hover:text-slate-900 border-slate-300 hover:bg-slate-100 flex items-center justify-center cursor-pointer shadow-2xs"
                            title="Edit Staff & Credentials"
                          >
                            <Edit className="h-3.5 w-3.5 mr-1 text-slate-500 shrink-0" />
                            <span>Edit Staff</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setPermanentDeleteTarget(s)}
                            className="min-h-[40px] px-2 text-[11px] font-semibold text-rose-700 border-rose-300 hover:bg-rose-50 flex items-center justify-center cursor-pointer shadow-2xs"
                            title="Guarded Permanent Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1 text-rose-600 shrink-0" />
                            <span>Delete</span>
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View (shown on lg viewport and above) */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Engineer Name</th>
                      <th className="py-3 px-4">Contact Phone</th>
                      <th className="py-3 px-4">Field Login Account</th>
                      <th className="py-3 px-4">Engineering Expertise Tags</th>
                      <th className="py-3 px-3 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredStaff.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <span>{s.staffName}</span>
                            {(s.assignedJobsCount ?? s.assignedActiveJobsCount ?? 0) > 0 && (
                              <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200" title={`Assigned: ${s.assignedJobsCount ?? 0}, Active: ${s.activeJobsCount ?? 0}, Waiting: ${s.waitingJobsCount ?? 0}`}>
                                <Wrench className="h-2.5 w-2.5 text-blue-600" />
                                <span>{s.assignedJobsCount ?? s.assignedActiveJobsCount} Assigned</span>
                                {(s.activeJobsCount ?? 0) > 0 && (
                                  <span className="text-sky-700 bg-sky-100/80 px-1 rounded">({s.activeJobsCount} Active)</span>
                                )}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                          <span className="inline-flex items-center">
                            <Phone className="h-3 w-3 mr-1 text-slate-400" />
                            {s.phoneNumber}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {s.hasAccount && s.username ? (
                            <div className="flex items-center space-x-1.5">
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded font-mono font-bold text-[11px] bg-amber-50 text-amber-900 border border-amber-200">
                                <UserCheck className="h-3 w-3 text-[#E09C47]" />
                                <span>{s.username}</span>
                              </span>
                              {s.isUserActive === false && (
                                <span className="text-[10px] text-rose-600 font-bold bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                                  Disabled
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center text-slate-400 text-[11px]">
                              <XCircle className="h-3 w-3 mr-1 text-slate-300" />
                              No Account
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            {s.expertise.split(',').map((exp, idx) => (
                              <span key={idx} className="inline-block bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded text-[11px] border border-slate-200">
                                {exp.trim()}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          {s.isActive ? (
                            <Badge variant="success" className="inline-flex items-center">
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Active
                            </Badge>
                          ) : (
                            <Badge variant="neutral" className="inline-flex items-center">
                              <XCircle className="h-3 w-3 mr-1" /> Inactive
                            </Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right space-x-1">
                          {s.isActive ? (
                            <>
                              {s.hasAccount && s.username && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setRevokeTarget(s)}
                                  className="h-8 px-2 text-amber-700 hover:bg-amber-50"
                                  title="Revoke all active sessions for this technician"
                                >
                                  <KeyRound className="h-3.5 w-3.5" />
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleOpenEdit(s)}
                                className="h-8 px-2 text-slate-600 hover:text-slate-900"
                                title="Edit Staff & Credentials"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setDeleteTarget(s)}
                                className="h-8 px-2 text-amber-700 hover:bg-amber-50 hover:text-amber-800"
                                title="Deactivate Staff Member"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleReactivate(s)}
                                disabled={reactivateMutation.isPending}
                                className="h-8 px-2 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                                title="Reactivate Technician"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleOpenEdit(s)}
                                className="h-8 px-2 text-slate-600 hover:text-slate-900"
                                title="Edit Staff & Credentials"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setPermanentDeleteTarget(s)}
                                className="h-8 px-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                title="Guarded Permanent Delete"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <Users className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700">No Staff Members Found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal 1: Register Staff */}
      <Dialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Register Engineering Staff Member">
        <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Engineer Name</label>
            <Input
              type="text"
              required
              placeholder="e.g. Eng. Tariq Al-Mansoori"
              value={createForm.staffName}
              onChange={(e) => setCreateForm({ ...createForm, staffName: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone Number</label>
            <Input
              type="text"
              required
              placeholder="e.g. +971 50 123 4567"
              value={createForm.phoneNumber}
              onChange={(e) => setCreateForm({ ...createForm, phoneNumber: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Engineering Expertise Tags (Comma Separated)</label>
            <Input
              type="text"
              required
              placeholder="e.g. Washer Extraction, Steam Piping, Burner Systems"
              value={createForm.expertise}
              onChange={(e) => setCreateForm({ ...createForm, expertise: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Remarks & Notes (Optional)</label>
            <Input
              type="text"
              placeholder="e.g. Senior Field Engineer certified by Electrolux Professional"
              value={createForm.remarks}
              onChange={(e) => setCreateForm({ ...createForm, remarks: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          {/* Technician Account Provisioning Section */}
          <div className="pt-3 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <KeyRound className="h-4 w-4 text-[#E09C47]" />
                <span className="text-xs font-bold text-slate-900">Provision Technician Login Account</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={createForm.createTechnicianAccount}
                  onChange={(e) => setCreateForm({ ...createForm, createTechnicianAccount: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-slate-900"></div>
              </label>
            </div>

            {createForm.createTechnicianAccount && (
              <div className="space-y-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Username (Unique Technician Login)
                  </label>
                  <Input
                    type="text"
                    required={createForm.createTechnicianAccount}
                    placeholder="e.g. tech.tariq"
                    value={createForm.username}
                    onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                    className="h-8 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Corporate Email (Optional)
                  </label>
                  <Input
                    type="email"
                    placeholder="e.g. tariq@magnavoltuae.com"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    className="h-8 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Initial Password (Minimum 6 characters)
                  </label>
                  <div className="relative">
                    <Input
                      type={showCreatePassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required={createForm.createTechnicianAccount}
                      placeholder="••••••••"
                      value={createForm.password}
                      onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                      className="h-8 text-xs bg-white pr-9"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCreatePassword(!showCreatePassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors p-1 rounded"
                      tabIndex={-1}
                      aria-label={showCreatePassword ? 'Hide password' : 'Show password'}
                      title={showCreatePassword ? 'Hide password' : 'Show password'}
                    >
                      {showCreatePassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-[#E09C47]" />}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold" isLoading={createMutation.isPending}>
              Register Engineer
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Edit Staff */}
      <Dialog isOpen={!!editTarget} onClose={() => setEditTarget(null)} title={`Edit Staff Member — ${editTarget?.staffName || ''}`}>
        <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Engineer Name</label>
            <Input
              type="text"
              required
              value={editForm.staffName}
              onChange={(e) => setEditForm({ ...editForm, staffName: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone Number</label>
            <Input
              type="text"
              required
              value={editForm.phoneNumber}
              onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Engineering Expertise Tags</label>
            <Input
              type="text"
              required
              value={editForm.expertise}
              onChange={(e) => setEditForm({ ...editForm, expertise: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Remarks & Notes</label>
            <Input
              type="text"
              value={editForm.remarks}
              onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Staff Member Status</label>
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-xs text-slate-700 font-medium">
                {editForm.isActive ? 'Active Engineer (Available for Job Assignment)' : 'Inactive (Deactivated from Operations)'}
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.isActive}
                  onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>
          </div>

          {/* Account Status / Reset Section */}
          <div className="pt-3 border-t border-slate-200">
            {editTarget?.hasAccount ? (
              <div className="space-y-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                      <UserCheck className="h-4 w-4 text-[#E09C47]" />
                      <span>Linked Account: <code className="text-xs font-mono font-bold text-slate-900">{editTarget.username}</code></span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">Role: <span className="font-semibold text-slate-700">Technician (Field Access)</span></p>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                      {editForm.isUserActive ? 'Account Enabled' : 'Account Disabled'}
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editForm.isUserActive}
                        onChange={(e) => setEditForm({ ...editForm, isUserActive: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>
                </div>

                <div className="pt-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-1">
                      <Lock className="h-3 w-3 text-[#E09C47]" />
                      <span>RESET LOGIN PASSWORD</span>
                    </label>
                    <span className="text-[10px] text-slate-500 font-medium">Leave blank to keep current password</span>
                  </div>
                  <div className="relative">
                    <Input
                      type={showEditPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="New password (minimum 6 characters)..."
                      value={editForm.password}
                      onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                      className="h-8 text-xs bg-white pr-9"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditPassword(!showEditPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors p-1 rounded"
                      tabIndex={-1}
                      aria-label={showEditPassword ? 'Hide new password' : 'Show new password'}
                      title={showEditPassword ? 'Hide new password' : 'Show new password'}
                    >
                      {showEditPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-[#E09C47]" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Hashed securely with BCrypt. Passwords are never retrievable or displayed.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <KeyRound className="h-4 w-4 text-[#E09C47]" />
                    <span className="text-xs font-bold text-slate-900">Provision Technician Login Account</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.createTechnicianAccount}
                      onChange={(e) => setEditForm({ ...editForm, createTechnicianAccount: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-slate-900"></div>
                  </label>
                </div>

                {editForm.createTechnicianAccount && (
                  <div className="space-y-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Username (Unique Technician Login)
                      </label>
                      <Input
                        type="text"
                        required
                        placeholder="e.g. tech.username"
                        value={editForm.username}
                        onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                        className="h-8 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Initial Password (Minimum 6 characters)
                      </label>
                      <div className="relative">
                        <Input
                          type={showEditNewAccountPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          placeholder="••••••••"
                          value={editForm.password}
                          onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                          className="h-8 text-xs bg-white pr-9"
                        />
                        <button
                          type="button"
                          onClick={() => setShowEditNewAccountPassword(!showEditNewAccountPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors p-1 rounded"
                          tabIndex={-1}
                          aria-label={showEditNewAccountPassword ? 'Hide password' : 'Show password'}
                          title={showEditNewAccountPassword ? 'Hide password' : 'Show password'}
                        >
                          {showEditNewAccountPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-[#E09C47]" />}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold" isLoading={updateMutation.isPending}>
              Update Profile
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Deactivate Staff */}
      <Dialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title={`Deactivate Staff Member — ${deleteTarget?.staffName || ''}`}>
        <div className="space-y-4 pt-2">
          <div className="flex items-start space-x-3 p-3 bg-rose-50 border border-rose-200 rounded-lg">
            <ShieldAlert className="h-5 w-5 text-rose-600 mt-0.5 shrink-0" />
            <div className="text-xs text-rose-800">
              <p className="font-bold">Deactivating will also disable linked field login account.</p>
              <p className="mt-1">Historical service requests, quotations, and payments remain preserved.</p>
            </div>
          </div>
          <p className="text-xs text-slate-600">
            Are you sure you want to mark <strong className="text-slate-900">{deleteTarget?.staffName}</strong> as inactive?
          </p>
          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleDeleteSubmit}
              isLoading={deactivateMutation.isPending}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
            >
              Deactivate Engineer
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Modal 4: Guarded Permanent Delete */}
      <PermanentDeleteStaffModal
        staff={permanentDeleteTarget}
        isOpen={!!permanentDeleteTarget}
        onClose={() => setPermanentDeleteTarget(null)}
      />

      {/* Modal 4: Revoke Active Sessions */}
      <Dialog
        isOpen={!!revokeTarget}
        onClose={() => setRevokeTarget(null)}
        title={`Revoke Active Sessions — ${revokeTarget?.staffName || ''}`}
      >
        <div className="space-y-4 pt-2 text-xs">
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-3 text-amber-900">
            <AlertTriangle className="h-5 w-5 text-[#E09C47] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Force Remote Logout</p>
              <p className="mt-1 leading-relaxed">
                This will immediately invalidate all active mobile and browser sessions for <strong>{revokeTarget?.staffName}</strong> (username: <code className="font-mono bg-white px-1 py-0.5 rounded border border-amber-200">{revokeTarget?.username}</code>).
              </p>
              <p className="mt-1 text-[11px] text-amber-800">
                The technician will be required to re-authenticate with their password on their device.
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
              onClick={async () => {
                if (revokeTarget) {
                  await revokeSessionsMutation.mutateAsync(revokeTarget.id);
                  setRevokeTarget(null);
                }
              }}
              isLoading={revokeSessionsMutation.isPending}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
            >
              <LogOut className="h-3.5 w-3.5 mr-1" /> Revoke Sessions Now
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
