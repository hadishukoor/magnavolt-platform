import { useState, useEffect } from 'react';
import {
  useCustomerHistory,
  useArchiveCustomer,
  useUnarchiveCustomer,
  usePermanentDeleteCustomer,
} from '../../features/customers/hooks/useCustomers';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import {
  Archive,
  RotateCcw,
  Trash2,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Info,
} from 'lucide-react';

interface ArchiveCustomerModalProps {
  customerId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function ArchiveCustomerModal({
  customerId,
  isOpen,
  onClose,
  onSuccess,
}: ArchiveCustomerModalProps) {
  const { data: history, isLoading } = useCustomerHistory(
    customerId ?? 0,
    isOpen && !!customerId
  );

  const archiveMutation = useArchiveCustomer();
  const unarchiveMutation = useUnarchiveCustomer();
  const deleteMutation = usePermanentDeleteCustomer();

  const [activeTab, setActiveTab] = useState<'archive' | 'delete'>('archive');
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  useEffect(() => {
    if (isOpen) {
      setActiveTab('archive');
      setDeleteConfirmationText('');
    }
  }, [isOpen]);

  if (!isOpen || !customerId) return null;

  const customer = history?.customer;
  const isArchived = customer?.isArchived ?? false;
  const canDelete = history?.canPermanentlyDelete ?? false;
  const customerName = customer?.fullName || `${customer?.firstName} ${customer?.lastName}`.trim() || 'Client';

  const handleArchive = async () => {
    try {
      await archiveMutation.mutateAsync(customerId);
      if (onSuccess) onSuccess();
      onClose();
    } catch {
      // Handled by hook toast
    }
  };

  const handleUnarchive = async () => {
    try {
      await unarchiveMutation.mutateAsync(customerId);
      if (onSuccess) onSuccess();
      onClose();
    } catch {
      // Handled by hook toast
    }
  };

  const handlePermanentDelete = async () => {
    if (!canDelete || deleteConfirmationText.trim().toUpperCase() !== 'DELETE') return;
    try {
      const targetId = customerId;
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
      title={isArchived ? 'Manage Archived Customer' : 'Customer Account Lifecycle'}
      className="max-w-xl max-h-[90vh] overflow-y-auto"
    >
      {isLoading ? (
        <div className="p-8 text-center text-xs text-slate-500 space-y-2">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#E09C47]"></div>
          <p className="font-semibold text-slate-600">Checking customer operational records...</p>
        </div>
      ) : (
        <div className="space-y-5 text-xs">
          {/* Header Customer Summary */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">{customerName}</h4>
              <p className="text-[11px] text-slate-500">
                {customer?.companyName || 'Individual Customer Account'} • {customer?.phone}
              </p>
            </div>
            {isArchived ? (
              <Badge variant="warning" className="text-[10px] uppercase font-bold tracking-wider">
                Archived
              </Badge>
            ) : (
              <Badge variant="success" className="text-[10px] uppercase font-bold tracking-wider">
                Active
              </Badge>
            )}
          </div>

          {/* Action Choice Tabs */}
          <div className="border-b border-slate-200 flex space-x-6 font-bold">
            <button
              onClick={() => setActiveTab('archive')}
              className={`pb-2.5 flex items-center space-x-1.5 transition-colors cursor-pointer border-b-2 ${
                activeTab === 'archive'
                  ? 'border-[#E09C47] text-[#E09C47]'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>{isArchived ? 'Reactivate Customer' : 'Archive / Deactivate (Safe)'}</span>
            </button>
            <button
              onClick={() => setActiveTab('delete')}
              className={`pb-2.5 flex items-center space-x-1.5 transition-colors cursor-pointer border-b-2 ${
                activeTab === 'delete'
                  ? 'border-rose-600 text-rose-600'
                  : 'border-transparent text-slate-500 hover:text-rose-600'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Permanent Delete</span>
            </button>
          </div>

          {/* Tab 1: Archive / Deactivate / Reactivate */}
          {activeTab === 'archive' && (
            <div className="space-y-4">
              {isArchived ? (
                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-start space-x-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h5 className="font-bold text-emerald-950 text-xs">Customer is Currently Archived</h5>
                      <p className="text-emerald-800 text-[11px] leading-relaxed">
                        Reactivating will restore this customer to the active customer directory and allow technicians to select them for new Job Cards and quotations.
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 flex justify-end">
                    <Button
                      onClick={handleUnarchive}
                      disabled={unarchiveMutation.isPending}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 rounded-lg shadow-sm flex items-center space-x-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 mr-1" />
                      <span>{unarchiveMutation.isPending ? 'Reactivating...' : 'Reactivate Customer'}</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 space-y-2">
                    <div className="flex items-start space-x-3">
                      <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h5 className="font-bold text-amber-950 text-xs">Recommended Action for Inactive Customers</h5>
                        <p className="text-amber-800 text-[11px] leading-relaxed">
                          Archiving hides this customer from active job card creation and default technician views, but strictly preserves all historical Service Requests ({history?.totalJobs ?? 0}), Quotations ({history?.totalQuotations ?? 0}), Tax Invoices ({history?.totalInvoices ?? 0}), and financial audit trails.
                        </p>
                      </div>
                    </div>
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
                      onClick={handleArchive}
                      disabled={archiveMutation.isPending}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 rounded-lg shadow-sm flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5 mr-1" />
                      <span>{archiveMutation.isPending ? 'Archiving...' : 'Archive Customer'}</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Permanent Delete (Strictly Guarded) */}
          {activeTab === 'delete' && (
            <div className="space-y-4">
              {!canDelete ? (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-start space-x-3">
                    <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div className="space-y-1.5">
                      <h5 className="font-bold text-rose-950 text-xs">
                        Permanent Deletion Strictly Prohibited
                      </h5>
                      <p className="text-rose-800 text-[11px] leading-relaxed">
                        {history?.deleteBlockedReason ||
                          'This customer has linked operational or financial records. For UAE tax compliance and audit integrity, customers with operational history cannot be permanently deleted.'}
                      </p>
                      <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                        <span className="bg-rose-100/70 px-2 py-1 rounded text-rose-900 font-semibold">
                          Jobs: {history?.totalJobs ?? 0}
                        </span>
                        <span className="bg-rose-100/70 px-2 py-1 rounded text-rose-900 font-semibold">
                          Quotes: {history?.totalQuotations ?? 0}
                        </span>
                        <span className="bg-rose-100/70 px-2 py-1 rounded text-rose-900 font-semibold">
                          Invoices: {history?.totalInvoices ?? 0}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-rose-200 flex items-center justify-between">
                    <span className="text-[11px] text-rose-700 font-medium">
                      Please use Archive to deactivate this client safely.
                    </span>
                    <Button
                      size="sm"
                      onClick={() => setActiveTab('archive')}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg"
                    >
                      Switch to Archive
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
                          This customer has <strong>0 operational records</strong> (0 job cards, 0 quotations, 0 invoices, 0 payments). Permanent deletion will remove this customer profile and registered locations from the database. Linked commercial company records will remain intact.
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
                        {deleteMutation.isPending ? 'Deleting...' : 'Permanently Delete Customer'}
                      </span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
}
