import { AlertTriangle, Clock, ShieldAlert } from 'lucide-react';
import { ServicePriority } from '../../types/serviceRequest.types';
import { getPriorityInfo } from '../../utils/priorityUtils';

interface PriorityBadgeProps {
  priority: ServicePriority | string | number | undefined | null;
  className?: string;
  showIcon?: boolean;
  size?: 'xs' | 'sm' | 'md';
}

export function PriorityBadge({
  priority,
  className = '',
  showIcon = true,
  size = 'sm',
}: PriorityBadgeProps) {
  const info = getPriorityInfo(priority);

  const sizeClasses = {
    xs: 'px-2 py-0.5 text-[9.5px] space-x-1',
    sm: 'px-3 py-1 text-xs space-x-1.5',
    md: 'px-3.5 py-1.5 text-xs space-x-2',
  }[size];

  const iconClass = size === 'xs' ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0';

  const renderIcon = () => {
    if (!showIcon) return null;
    switch (info.level) {
      case 'EMERGENCY':
        return <ShieldAlert className={`${iconClass} text-rose-600`} />;
      case 'HIGH':
        return <AlertTriangle className={`${iconClass} text-amber-700`} />;
      case 'MEDIUM':
        return <Clock className={`${iconClass} text-sky-600`} />;
      case 'LOW':
        return <Clock className={`${iconClass} text-emerald-600`} />;
    }
  };

  const getSoftPillClass = () => {
    switch (info.level) {
      case 'EMERGENCY':
        return 'bg-rose-50 border border-rose-200 text-rose-700';
      case 'HIGH':
        return 'bg-amber-50 border border-amber-200 text-amber-800';
      case 'MEDIUM':
        return 'bg-sky-50 border border-sky-200 text-sky-700';
      case 'LOW':
        return 'bg-emerald-50 border border-emerald-200 text-emerald-700';
    }
  };

  return (
    <div
      className={`inline-flex items-center rounded-md font-bold tracking-wide uppercase ${getSoftPillClass()} ${sizeClasses} ${className}`}
      title={`${info.label} Priority — ${info.fullDescription}`}
    >
      {renderIcon()}
      <span>{info.label} PRIORITY</span>
    </div>
  );
}
