import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { useDeleteServiceRequest } from '../../features/servicerequests/hooks/useServiceRequests';
import { ServiceRequestDto } from '../../types/serviceRequest.types';
import { Trash2, X, ShieldAlert } from 'lucide-react';

import { ROUTES } from '../../app/routes';

interface DeleteServiceRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: ServiceRequestDto;
}

export const DeleteServiceRequestModal: React.FC<DeleteServiceRequestModalProps> = ({
  isOpen,
  onClose,
  request,
}) => {
  const navigate = useNavigate();
  const deleteMutation = useDeleteServiceRequest();

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(request.id);
    onClose();
    navigate(ROUTES.ADMIN.SERVICE_REQUESTS);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={`Delete Service Card — ${request.referenceCode}`}
    >
      <div className="space-y-4 pt-2">
        <div className="flex items-start space-x-3 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-950">
          <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-rose-900">
              Permanent Deletion Warning
            </p>
            <p className="text-rose-700 leading-relaxed">
              Are you sure you want to delete service card <strong>{request.referenceCode}</strong>? This action is permanent and cannot be undone. All intake logs, draft parts, and attachment files will be removed.
            </p>
          </div>
        </div>

        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5 text-slate-700">
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Service Ticket:</span>
            <span className="font-mono font-bold text-slate-900">{request.referenceCode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Customer / Site:</span>
            <span className="font-bold text-slate-900">{request.companyName || request.customerName || 'Direct Client'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Reported Issue:</span>
            <span className="text-slate-800 truncate max-w-[200px]">{request.problemDescription}</span>
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={deleteMutation.isPending}
          >
            <X className="h-3.5 w-3.5 mr-1" /> Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            {deleteMutation.isPending ? 'Deleting...' : 'Delete Service Card'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
