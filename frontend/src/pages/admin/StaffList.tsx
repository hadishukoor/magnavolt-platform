import { useState } from 'react';
import {
  useStaff,
  useCreateStaff,
  useUpdateStaff,
  useDeleteStaff,
} from '../../features/staff/hooks/useStaff';
import { StaffMemberDto } from '../../types/staff.types';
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
} from 'lucide-react';

export function StaffList() {
  const { data: staffList, isLoading, isError } = useStaff(true);
  const createMutation = useCreateStaff();
  const updateMutation = useUpdateStaff();
  const deleteMutation = useDeleteStaff();

  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<StaffMemberDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMemberDto | null>(null);

  // Forms
  const [createForm, setCreateForm] = useState({
    staffName: '',
    phoneNumber: '',
    expertise: 'Commercial Washers, VFD Inverters',
    remarks: '',
    isActive: true,
  });

  const [editForm, setEditForm] = useState({
    staffName: '',
    phoneNumber: '',
    expertise: '',
    remarks: '',
    isActive: true,
  });

  const filteredStaff = (staffList || []).filter((s) => {
    if (!s) return false;
    const term = (searchTerm || '').toLowerCase().trim();
    if (!term) return true;
    const name = s.staffName ? String(s.staffName).toLowerCase() : '';
    const phone = s.phoneNumber ? String(s.phoneNumber).toLowerCase() : '';
    const exp = s.expertise ? String(s.expertise).toLowerCase() : '';
    const rem = s.remarks ? String(s.remarks).toLowerCase() : '';
    return name.includes(term) || phone.includes(term) || exp.includes(term) || rem.includes(term);
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createMutation.mutateAsync({
      staffName: createForm.staffName,
      phoneNumber: createForm.phoneNumber,
      expertise: createForm.expertise,
      remarks: createForm.remarks || undefined,
      isActive: createForm.isActive,
    });
    setIsCreateOpen(false);
    setCreateForm({
      staffName: '',
      phoneNumber: '',
      expertise: 'Commercial Washers, VFD Inverters',
      remarks: '',
      isActive: true,
    });
  };

  const handleOpenEdit = (s: StaffMemberDto) => {
    setEditTarget(s);
    setEditForm({
      staffName: s.staffName,
      phoneNumber: s.phoneNumber,
      expertise: s.expertise,
      remarks: s.remarks || '',
      isActive: s.isActive,
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    await updateMutation.mutateAsync({
      id: editTarget.id,
      data: {
        staffName: editForm.staffName,
        phoneNumber: editForm.phoneNumber,
        expertise: editForm.expertise,
        remarks: editForm.remarks || undefined,
        isActive: editForm.isActive,
      },
    });
    setEditTarget(null);
  };

  const handleDeleteSubmit = async () => {
    if (!deleteTarget) return;
    await deleteMutation.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Engineering Staff Roster & Technician Directory"
        subtitle="On-Site Field Engineers, Workshop Specialists & Dispatch Roster"
        action={
          <Button onClick={() => setIsCreateOpen(true)} className="bg-magnavolt-accent hover:bg-amber-600 text-white">
            <Plus className="h-4 w-4 mr-1.5" /> Register Staff Engineer
          </Button>
        }
      />

      {/* Search Bar */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search engineer name, phone, expertise..."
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
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Engineer Name</th>
                    <th className="py-3 px-4">Contact Phone</th>
                    <th className="py-3 px-4">Engineering Expertise Tags</th>
                    <th className="py-3 px-4">Remarks & Notes</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredStaff.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">{s.staffName}</td>
                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                        <span className="inline-flex items-center">
                          <Phone className="h-3 w-3 mr-1 text-slate-400" />
                          {s.phoneNumber}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {s.expertise.split(',').map((exp, idx) => (
                            <span key={idx} className="inline-block bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded text-[11px] border border-blue-100">
                              {exp.trim()}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 truncate max-w-xs">{s.remarks || '—'}</td>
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
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenEdit(s)}
                          className="h-8 px-2 text-slate-600 hover:text-slate-900"
                          title="Edit Staff Member"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteTarget(s)}
                          className="h-8 px-2 text-red-600 hover:bg-red-50"
                          title="Deactivate Staff Member"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={createMutation.isPending}>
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

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={updateMutation.isPending}>
              Update Profile
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Deactivate Staff */}
      <Dialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title={`Deactivate Staff Member — ${deleteTarget?.staffName || ''}`}>
        <div className="space-y-4 pt-2">
          <p className="text-xs text-slate-600">
            Are you sure you want to mark <strong className="text-slate-900">{deleteTarget?.staffName}</strong> as inactive?
          </p>
          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDeleteSubmit} isLoading={deleteMutation.isPending}>
              Deactivate Engineer
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
