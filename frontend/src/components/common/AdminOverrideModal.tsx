import React, { useState } from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { AlertTriangle, ShieldAlert } from 'lucide-react';

interface AdminOverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void> | void;
  actionTitle: string;
  actionDescription?: string;
  isLoading?: boolean;
  children?: React.ReactNode;
}

export function AdminOverrideModal({
  isOpen,
  onClose,
  onConfirm,
  actionTitle,
  actionDescription,
  isLoading = false,
  children,
}: AdminOverrideModalProps) {
  const [reason, setReason] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleClose = () => {
    setReason('');
    setValidationError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setValidationError('Please enter a valid justification reason for this administrative override.');
      return;
    }
    setValidationError('');
    await onConfirm(reason.trim());
    setReason('');
  };

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} title="Technician Workflow Override">
      <form onSubmit={handleSubmit} className="space-y-4 pt-1">
        {/* Warning Callout */}
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-300 flex items-start space-x-3 text-amber-900">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-extrabold uppercase tracking-wide text-amber-950">
              Administrative Field Service Intervention
            </p>
            <p className="leading-relaxed">
              You are about to perform an action normally executed by the assigned field technician (<strong>{actionTitle}</strong>).
              This action will be audited as an <strong>ADMIN OVERRIDE</strong> and recorded in the technician's operational history.
            </p>
            {actionDescription && (
              <p className="text-[11px] text-amber-800 italic pt-1 border-t border-amber-200">
                {actionDescription}
              </p>
            )}
          </div>
        </div>

        {/* Custom Body (if any extra inputs needed) */}
        {children}

        {/* Mandatory Reason Input */}
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1">
            Reason for Administrative Override <span className="text-rose-600">*</span>
          </label>
          <textarea
            required
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder="e.g. Technician reported diagnostic findings via phone call / Customer requested urgent completion due to line restart."
            className={`w-full p-2.5 text-xs rounded-lg border bg-white focus:outline-none focus:ring-2 ${
              validationError
                ? 'border-rose-400 focus:ring-rose-500 bg-rose-50/20'
                : 'border-slate-300 focus:ring-slate-900'
            }`}
          />
          {validationError && (
            <p className="text-[11px] text-rose-600 font-semibold mt-1">{validationError}</p>
          )}
          <p className="text-[10px] text-slate-500 mt-1">
            A clear reason is required by security policy to maintain transparent operational ownership.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={isLoading}
            className="text-xs"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            isLoading={isLoading}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center space-x-1"
          >
            <ShieldAlert className="h-3.5 w-3.5 mr-1" />
            <span>CONFIRM ADMIN OVERRIDE</span>
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
