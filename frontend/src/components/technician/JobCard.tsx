import { Link } from 'react-router-dom';
import {
  Wrench,
  ChevronRight,
  Clock,
  Phone,
  Calendar,
  Stethoscope,
  FileText,
  Receipt,
  Package,
  MapPin,
} from 'lucide-react';
import { ServiceRequestDto } from '../../types/serviceRequest.types';
import {
  formatPreferredVisitDate,
  formatPreferredVisitTime,
  formatPersistedTimestamp,
} from '../../utils/dateUtils';
import { PriorityBadge } from '../common/PriorityBadge';
import { WhatsAppIcon } from '../common/WhatsAppIcon';
import { QuickFixBadge } from '../common/QuickFixBadge';
import { isQuickFixJob } from '../../utils/quickFixUtils';

interface JobCardProps {
  job: ServiceRequestDto;
}

export function JobCard({ job }: JobCardProps) {
  const getStatusBadge = (status: any, diagnosticFindings?: string | null) => {
    const s = String(status).toLowerCase();
    switch (s) {
      case 'completed':
      case '6':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            COMPLETED
          </span>
        );
      case 'inprogress':
      case '4':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
            {diagnosticFindings ? 'DIAGNOSIS COMPLETED' : 'IN PROGRESS'}
          </span>
        );
      case 'onhold':
      case '5':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
            ON HOLD
          </span>
        );
      case 'quoted':
      case '3':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
            QUOTED
          </span>
        );
      case 'assigned':
      case 'inspectionrequired':
      case '2':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
            ASSIGNED
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            {String(status).toUpperCase()}
          </span>
        );
    }
  };

  const clientName = job.businessName || job.companyName || job.customerName;
  const contactName = job.contactPerson || job.customerName;
  const phone = job.customerPhone;
  const whatsapp = job.whatsAppNumber || job.customerPhone;

  // Operational status derivation
  const hasDiagnosis = !!job.diagnosticFindings?.trim();
  const partsCount = job.requiredParts?.length || 0;

  return (
    <div className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 flex flex-col justify-between transition-all shadow-xs hover:shadow-md group">
      <div>
        {/* 1. Unified Metadata Row (Ticket ID, Priority, Status Grouped at Top-Left) */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="font-mono font-bold text-xs sm:text-sm text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
            {job.referenceCode}
          </span>
          {isQuickFixJob(job) && <QuickFixBadge size="xs" />}
          <PriorityBadge priority={job.priority} size="xs" />
          {getStatusBadge(job.status, job.diagnosticFindings)}
        </div>

        {/* 2. Customer & Contact Info */}
        <div className="space-y-0.5 mb-3">
          <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-tight">
            {clientName}
          </h3>
          {contactName && contactName !== clientName && (
            <p className="text-xs text-slate-500 font-medium">
              Contact: {contactName}
            </p>
          )}
        </div>

        {/* 3. Problem Description Box */}
        <div className="border-l-4 border-slate-300 pl-3.5 py-1.5 bg-slate-50/60 rounded-r mb-3 space-y-1">
          <div className="text-[11px] font-bold text-slate-800 flex items-center space-x-1.5">
            <Wrench className="h-3.5 w-3.5 text-[#E09C47] shrink-0" />
            <span>
              {job.equipmentSummary ||
                (job.equipmentType
                  ? `${job.equipmentType} ${job.equipmentModel || ''}`.trim()
                  : 'Commercial Equipment')}
            </span>
          </div>
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {job.problemDescription}
          </p>
        </div>

        {/* 4. Service Location */}
        <div className="text-xs text-slate-600 mb-3 flex items-start space-x-1.5">
          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span className="line-clamp-1 font-medium">
            {job.serviceAddress || job.serviceLocation || 'Dubai, UAE'}
          </span>
        </div>

        {/* 5. Live Operational Status Overview (Diagnosis, Quotation, Invoice, Parts) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 mb-3 text-[11px]">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
              <Stethoscope className="h-3 w-3 text-purple-600" />
              <span>Diagnosis</span>
            </span>
            <span className={`font-bold mt-0.5 block ${hasDiagnosis ? 'text-emerald-700' : 'text-slate-500'}`}>
              {hasDiagnosis ? '✓ Completed' : 'Pending'}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
              <FileText className="h-3 w-3 text-blue-600" />
              <span>Quotation</span>
            </span>
            <span className="font-semibold text-slate-700 mt-0.5 block">
              {job.status === 'Quoted' || job.status === 3 || job.status === 'QuotationPending' || job.status === 'QuotationApproved' ? 'Created' : 'Not Created'}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
              <Receipt className="h-3 w-3 text-emerald-600" />
              <span>Invoice</span>
            </span>
            <span className={`font-semibold mt-0.5 block ${job.status === 'Completed' || job.status === 6 ? 'text-emerald-700 font-bold' : 'text-slate-700'}`}>
              {job.status === 'Completed' || job.status === 6 ? '✓ Paid' : 'Not Created'}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
              <Package className="h-3 w-3 text-amber-600" />
              <span>Parts</span>
            </span>
            <span className="font-bold text-slate-800 mt-0.5 block">
              {partsCount > 0 ? `${partsCount} ${partsCount === 1 ? 'item' : 'items'}` : '0 items'}
            </span>
          </div>
        </div>

        {/* 6. Date & Time Display */}
        <div className="grid grid-cols-2 gap-2 bg-slate-50/80 p-2.5 rounded-lg border border-slate-100 mb-4 text-[11px]">
          <div>
            <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
              Visit Date
            </span>
            <div className="font-bold text-slate-900 flex items-center space-x-1 mt-0.5">
              <Calendar className="h-3 w-3 text-slate-500 shrink-0" />
              <span>{formatPreferredVisitDate(job.preferredVisitDate)}</span>
            </div>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
              Visit Time
            </span>
            <div className="font-bold text-slate-900 flex items-center space-x-1 mt-0.5">
              <Clock className="h-3 w-3 text-slate-500 shrink-0" />
              <span>{formatPreferredVisitTime(job.preferredVisitDate).timeText}</span>
            </div>
          </div>
          <div className="col-span-2 pt-1 border-t border-slate-200/60 text-[10px] text-slate-500">
            Logged: {formatPersistedTimestamp(job.createdAt, true)}
          </div>
        </div>
      </div>

      {/* 7. Action Button Row */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center space-x-1.5">
          {phone && (
            <a
              href={`tel:${phone.replace(/[^\d+]/g, '')}`}
              className="h-10 w-10 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors active:scale-95 border border-slate-200"
              title={`Call ${phone}`}
            >
              <Phone className="h-4 w-4" />
            </a>
          )}
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(contactName || clientName)},%20this%20is%20MAGNAVOLT%20Technical%20Services%20regarding%20work%20order%20${encodeURIComponent(job.referenceCode)}.`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 w-10 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 flex items-center justify-center transition-colors active:scale-95 border border-emerald-200"
              title="WhatsApp Client"
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>
          )}
        </div>

        <Link
          to={`/tech/jobs/${job.id}`}
          className="flex-1 h-10 px-4 rounded-lg bg-brand-orange hover:bg-[#c98b3c] text-white font-bold text-xs flex items-center justify-center space-x-1 transition-all shadow-xs active:scale-98"
        >
          <span>Open Ticket</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
