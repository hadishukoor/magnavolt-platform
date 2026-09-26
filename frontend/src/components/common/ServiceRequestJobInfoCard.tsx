import React from 'react';
import {
  Wrench,
  Layers,
  Tag,
  Cpu,
  Hash,
  MapPin,
  AlertTriangle,
  Flame,
  Shield,
  FileText,
  Clock,
  Calendar,
  Pencil,
  Lock,
} from 'lucide-react';
import { parseServiceRequestJobInfo } from '../../utils/serviceRequestParser';
import { getPriorityInfo } from '../../utils/priorityUtils';

interface ServiceRequestJobInfoCardProps {
  request: any;
  title?: string;
  className?: string;
  showLocation?: boolean;
  showSchedule?: boolean;
  visitScheduleNode?: React.ReactNode;
  onEdit?: () => void;
  canEdit?: boolean;
  isLocked?: boolean;
  lockReason?: string;
}

export const ServiceRequestJobInfoCard: React.FC<ServiceRequestJobInfoCardProps> = ({
  request,
  title = 'Job Ticket Problem Description & Equipment Details',
  className = '',
  showLocation = false,
  showSchedule = false,
  visitScheduleNode,
  onEdit,
  canEdit = false,
  isLocked = false,
  lockReason,
}) => {
  if (!request) return null;

  const parsed = parseServiceRequestJobInfo(request);
  const priorityInfo = getPriorityInfo(parsed.priority);

  const priorityBadge = (
    <span
      className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${priorityInfo.badgeClass}`}
    >
      {priorityInfo.level === 'EMERGENCY' ? (
        <AlertTriangle className="h-3 w-3 text-rose-600 shrink-0" />
      ) : priorityInfo.level === 'HIGH' ? (
        <Flame className="h-3 w-3 text-amber-600 shrink-0" />
      ) : (
        <Shield className="h-3 w-3 text-blue-600 shrink-0" />
      )}
      <span>{priorityInfo.label}</span>
    </span>
  );

  return (
    <div className={`bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden ${className}`}>
      {/* Header Banner */}
      <div className="bg-slate-50/90 px-4 sm:px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <div className="p-1 rounded bg-slate-100 text-slate-500 border border-slate-200">
            <Wrench className="h-3.5 w-3.5 text-slate-500" />
          </div>
          <h3 className="text-xs font-bold text-slate-800 tracking-wide uppercase">
            {title}
          </h3>
        </div>
        <div className="flex items-center space-x-2">
          {isLocked ? (
            <span
              className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200"
              title={lockReason || 'Service details locked'}
            >
              <Lock className="h-2.5 w-2.5 text-slate-400" />
              <span>Details Locked</span>
            </span>
          ) : canEdit && onEdit ? (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-xs font-bold text-brand-orange hover:text-[#CD832A] hover:bg-orange-50/80 transition-colors border border-orange-200/60 cursor-pointer"
              title="Edit Service Scope & Equipment"
            >
              <Pencil className="h-3 w-3" />
              <span>Edit Details</span>
            </button>
          ) : null}
          {priorityBadge}
        </div>
      </div>

      <div className="p-4 sm:p-5">
        {/* 1. FLATTENED REPORTED ISSUE BLOCK */}
        <div className="border-b border-slate-100 pb-4 mb-4">
          <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1.5 space-x-1.5">
            <FileText className="h-3.5 w-3.5 text-slate-400" />
            <span>Reported Issue</span>
          </span>
          <p className="text-sm text-slate-700 leading-relaxed font-sans">
            {parsed.reportedIssue}
          </p>
        </div>

        {/* 2. DE-BOXED READABILITY-FIRST MOBILE / 3-COLUMN DESKTOP SPECIFICATIONS GRID */}
        <div>
          <span className="text-[10px] sm:text-[11px] font-black text-slate-500 uppercase tracking-wider block mb-3 font-mono">
            Job & Equipment Specifications
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 sm:gap-y-6 gap-x-4 w-full">
            {/* Equipment Type */}
            <div>
              <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                <Layers className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>Equipment</span>
              </span>
              <p className="text-sm text-slate-900 font-medium break-words" title={parsed.equipmentType || 'Commercial Equipment'}>
                {parsed.equipmentType || 'Commercial Equipment'}
              </p>
            </div>

            {/* Service Type */}
            <div>
              <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                <Wrench className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>Service Type</span>
              </span>
              <p className="text-sm text-slate-900 font-medium break-words" title={parsed.serviceType || 'Standard Service'}>
                {parsed.serviceType || 'Standard Service'}
              </p>
            </div>

            {/* Brand */}
            <div>
              <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                <Tag className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>Brand</span>
              </span>
              <p className="text-sm text-slate-900 font-medium break-words" title={parsed.brand || 'Unspecified / OEM'}>
                {parsed.brand || <span className="text-slate-400 font-normal italic font-sans">Unspecified</span>}
              </p>
            </div>

            {/* Model */}
            <div>
              <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                <Cpu className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>Model / Spec</span>
              </span>
              <p className="text-sm text-slate-900 font-medium break-words" title={parsed.model || 'Standard'}>
                {parsed.model || <span className="text-slate-400 font-normal italic font-sans">Standard</span>}
              </p>
            </div>

            {/* Serial Number */}
            <div>
              <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                <Hash className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>Serial Number</span>
              </span>
              <p className="text-sm text-slate-900 font-mono font-medium break-words" title={parsed.serialNumber || 'N/A'}>
                {parsed.serialNumber || <span className="text-slate-400 font-normal italic font-sans">N/A</span>}
              </p>
            </div>

            {/* Optional Location inside grid if enabled */}
            {showLocation && parsed.location && (
              <div className="col-span-1 sm:col-span-2 md:col-span-1">
                <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#E09C47] shrink-0" />
                  <span>Location</span>
                </span>
                <p className="text-sm text-slate-900 font-medium leading-snug break-words">
                  {parsed.location}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 3. OPTIONAL VISIT SCHEDULE / AUDIT DETAILS */}
        {showSchedule && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 mt-4 border-t border-slate-100 text-xs">
            <div>
              <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#E09C47] shrink-0" />
                <span>Preferred Visit Date</span>
              </span>
              <p className="font-medium text-slate-900 text-sm">
                {request.preferredVisitDate
                  ? new Date(request.preferredVisitDate).toLocaleDateString('en-AE', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })
                  : 'Flexible / Standard'}
              </p>
            </div>

            <div>
              <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>Scheduled Time</span>
              </span>
              <p className="font-medium text-slate-900 text-sm">
                {request.preferredVisitDate
                  ? new Date(request.preferredVisitDate).toLocaleTimeString('en-AE', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Pending Dispatch'}
              </p>
            </div>

            <div>
              <span className="flex items-center text-xs text-slate-500 uppercase tracking-wider mb-1 space-x-1.5">
                <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>Ticket Created</span>
              </span>
              <p className="font-medium text-slate-700 text-sm">
                {request.createdAt
                  ? new Date(request.createdAt).toLocaleDateString('en-AE', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })
                  : 'N/A'}
              </p>
            </div>
          </div>
        )}

        {/* Custom visit schedule node override if provided */}
        {visitScheduleNode}
      </div>
    </div>
  );
};

export default ServiceRequestJobInfoCard;
