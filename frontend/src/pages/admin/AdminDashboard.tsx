import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { RefreshCw } from 'lucide-react';

export function AdminDashboard() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Executive Dashboard"
        subtitle="Commercial Operations & KPI Analytics Overview"
        action={
          <Button size="sm" variant="outline" className="text-xs">
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Refresh KPIs
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-xs border-slate-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Service Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">3</div>
            <p className="text-xs text-slate-500 mt-1">2 Open Tickets Pending</p>
          </CardContent>
        </Card>

        <Card className="shadow-xs border-slate-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pending Quotations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">1</div>
            <p className="text-xs text-slate-500 mt-1">1 Approved Quotation</p>
          </CardContent>
        </Card>

        <Card className="shadow-xs border-slate-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Revenue Paid
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-emerald-600">756.00 AED</div>
            <p className="text-xs text-slate-500 mt-1">1 Paid Invoice</p>
          </CardContent>
        </Card>

        <Card className="shadow-xs border-slate-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Outstanding Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">0.00 AED</div>
            <p className="text-xs text-slate-500 mt-1">0 Overdue Invoices</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-bold text-slate-900">Admin Shell Baseline Status</CardTitle>
          <Badge variant="success">v1.3-admin-layout Shell Active</Badge>
        </CardHeader>
        <CardContent className="text-xs text-slate-600 space-y-2">
          <p>
            The reusable <strong>Admin Application Shell</strong> is rendering all 10 management navigation items,
            dynamic breadcrumbs, responsive sidebar drawer, user profile pill, and legal footer.
          </p>
          <p>
            Full executive dashboard analytics will be integrated with <code>GET /api/dashboard/*</code> APIs in Phase 3E.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
