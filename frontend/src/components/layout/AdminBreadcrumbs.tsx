import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const routeNameMap: Record<string, string> = {
  admin: 'Admin',
  dashboard: 'Executive Dashboard',
  servicerequests: 'Service Requests',
  quotations: 'Quotations Engine',
  invoices: 'Billing Invoices',
  parts: 'Spare Parts Catalog',
  staff: 'Staff Directory',
  customers: 'Customers Directory',
  companies: 'Commercial Accounts',
  equipment: 'Equipment Fleet',
  auditlogs: 'Audit Activity Logs',
};

export function AdminBreadcrumbs() {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);

  return (
    <nav className="flex items-center space-x-1 text-xs text-slate-500 font-medium" aria-label="Breadcrumb">
      <Link to="/admin/dashboard" className="flex items-center hover:text-magnavolt-accent transition-colors">
        <Home className="h-3.5 w-3.5 mr-1" />
        <span>Admin</span>
      </Link>
      {pathSegments.slice(1).map((segment, index) => {
        const url = `/${pathSegments.slice(0, index + 2).join('/')}`;
        const isLast = index === pathSegments.length - 2;
        const displayName = routeNameMap[segment.toLowerCase()] || segment;

        return (
          <div key={url} className="flex items-center space-x-1">
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            {isLast ? (
              <span className="text-slate-900 font-semibold">{displayName}</span>
            ) : (
              <Link to={url} className="hover:text-magnavolt-accent transition-colors">
                {displayName}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
