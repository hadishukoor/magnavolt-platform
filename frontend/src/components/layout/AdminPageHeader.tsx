import React from 'react';
import { AdminBreadcrumbs } from './AdminBreadcrumbs';

interface AdminPageHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function AdminPageHeader({ title, subtitle, action }: AdminPageHeaderProps) {
  return (
    <div className="space-y-2.5 pb-5 border-b border-slate-200/90 mb-6">
      <AdminBreadcrumbs />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
        </div>
        {action && <div className="flex flex-wrap items-center gap-3 sm:shrink-0">{action}</div>}
      </div>
    </div>
  );
}

