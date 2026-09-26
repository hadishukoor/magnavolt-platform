import { useState, useEffect } from 'react';
import { useStaffLifecycle, usePermanentDeleteStaff } from '../../features/staff/hooks/useStaff';
import { StaffMemberDto } from '../../types/staff.types';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import {
  Trash2,
  AlertTriangle,
  ShieldAlert,
  UserCheck,
  XCircle,
  Phone,
  Wrench,
  FileText,
  Receipt,
  Layers,
  Clock,
} from 'lucide-react';

interface PermanentDeleteStaffModalProps {
  staff: StaffMemberDto | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function PermanentDeleteStaffModal({
  staff,
  isOpen,
  onClose,
  onSuccess,
}: PermanentDeleteStaffModalProps) {
  const { data: status, isLoading } = useStaffLifecycle(
    staff?.id ?? null,
    isOpen && !!staff
  );

  const deleteMutation = usePermanentDeleteStaff();
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDeleteConfirmationText('');
    }
  }, [isOpen]);

  if (!isOpen || !staff) return null;

  const canDelete = status?.canPermanentlyDelete ?? false;
  const staffName = staff.staffName || 'Technician';

  const handlePermanentDelete = async () => {
    if (!canDelete || deleteConfirmationText.trim().toUpperCase() !== 'DELETE') return;
    try {
      const targetId = staff.id;
      onClose();
      await deleteMutation.mutateAsync(targetId);
      if (onSuccess) onSuccess();
    } catch {
      // Handled by hook toast
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Guarded Technician Deletion"
      className="max-w-xl max-h-[90vh] overflow-y-auto"
    >
      {isLoading ? (
        <div className="p-8 text-center text-xs text-slate-500 space-y-2">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-rose-600"></div>
          <p className="font-semibold text-slate-600">Checking technician operational records...</p>
        </div>
      ) : (
        <div className="space-y-5 text-xs">
          {/* Header Technician Summary */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 flex items-center justify-between">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 text-sm">{staffName}</h4>
              <div className="flex items-center space-x-2 text-[11px] text-slate-500">
                <span className="inline-flex items-center">
                  <Phone className="w-3 h-3 mr-1 text-slate-400" />
                  {staff.phoneNumber}
                </span>
                <span>•</span>
                {staff.hasAccount && staff.username ? (
                  <span className="inline-flex items-center text-amber-800 font-mono font-semibold">
                    <UserCheck className="w-3 h-3 mr-1 text-[#E09C47]" />
                    {staff.username}
                  </span>
                ) : (
                  <span className="inline-flex items-center text-slate-400">
                    <XCircle className="w-3 h-3 mr-1 text-slate-300" />
                    No Login Account
                  </span>
                )}
              </div>
            </div>
            {staff.isActive ? (
              <Badge variant="success" className="text-[10px] uppercase font-bold tracking-wider">
                Active
              </Badge>
            ) : (
              <Badge variant="neutral" className="text-[10px] uppercase font-bold tracking-wider">
                Inactive
              </Badge>
            )}
          </div>

          {/* Conditional Content: Blocked vs Allowed */}
          {!canDelete ? (
            <div className="space-y-4">
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-3">
                <div className="flex items-start space-x-3">
                  <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="space-y-2 flex-1">
                    <h5 className="font-bold text-rose-950 text-xs">
                      Permanent Deletion Blocked
                    </h5>
                    <p className="text-rose-800 text-[11px] leading-relaxed">
                      {status?.deleteBlockedReason ||
                        'This technician has linked operational, quotation, or invoice history. For system integrity and audit compliance, technicians with operational history cannot be permanently deleted.'}
                    </p>

                    {/* Operational Dependency Counts Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                      <div className="bg-rose-100/70 p-2 rounded text-rose-900 flex items-center space-x-1.5">
                        <Wrench className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>Jobs: {status?.assignedJobsCount ?? 0}</span>
                      </div>
                      <div className="bg-rose-100/70 p-2 rounded text-rose-900 flex items-center space-x-1.5">
                        <FileText className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>Quotes: {status?.quotationsCount ?? 0}</span>
                      </div>
                      <div className="bg-rose-100/70 p-2 rounded text-rose-900 flex items-center space-x-1.5">
                        <Receipt className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>Invoices: {status?.invoicesCount ?? 0}</span>
                      </div>
                      <div className="bg-rose-100/70 p-2 rounded text-rose-900 flex items-center space-x-1.5">
                        <Clock className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>History: {status?.equipmentServiceHistoryCount ?? 0}</span>
                      </div>
                      <div className="bg-rose-100/70 p-2 rounded text-rose-900 flex items-center space-x-1.5">
                        <Layers className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>Stock: {status?.stockMovementsCount ?? 0}</span>
                      </div>
                      <div className="bg-rose-100/70 p-2 rounded text-rose-900 flex items-center space-x-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>Financial: {status?.financialTransactionsCount ?? 0}</span>
                      </div>
                    </div>

                    {status?.blockedReasons && status.blockedReasons.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-rose-200/80">
                        <p className="text-[10px] font-bold text-rose-900 uppercase tracking-wider mb-1">
                          Blocking Reasons:
                        </p>
                        <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-rose-900">
                          {status.blockedReasons.map((reason, idx) => (
                            <li key={idx}>{reason}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 flex items-center justify-between">
                <span className="text-[11px] text-amber-900 font-medium">
                  This technician must remain <strong>Deactivated</strong> to preserve operational and audit records.
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onClose}
                  className="text-xs font-semibold px-4 py-1.5"
                >
                  Close
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-2">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-bold text-rose-950 text-xs">
                      Warning: Permanent Deletion Cannot Be Undone
                    </h5>
                    <p className="text-rose-800 text-[11px] leading-relaxed">
                      This technician has <strong>0 operational dependencies</strong> (0 job cards, 0 quotations, 0 invoices, 0 stock movements). Permanent deletion will completely remove this staff profile and dedicated authentication login (<code className="font-mono bg-rose-100 px-1 py-0.5 rounded text-rose-900 font-semibold">{staff.username || 'No Account'}</code>) from the database.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-700 font-bold text-xs">
                  Type <span className="font-mono text-rose-600">DELETE</span> to confirm permanent deletion:
                </label>
                <Input
                  type="text"
                  value={deleteConfirmationText}
                  onChange={(e) => setDeleteConfirmationText(e.target.value)}
                  placeholder="Type DELETE"
                  className="font-mono text-xs border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-200">
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="text-xs font-semibold px-4 py-2 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handlePermanentDelete}
                  disabled={
                    deleteConfirmationText.trim().toUpperCase() !== 'DELETE' ||
                    deleteMutation.isPending
                  }
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 rounded-lg shadow-sm flex items-center space-x-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  <span>
                    {deleteMutation.isPending ? 'Deleting...' : 'Permanently Delete Technician'}
                  </span>
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
}
