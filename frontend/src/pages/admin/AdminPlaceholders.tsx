import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Plus } from 'lucide-react';

export function ServiceRequests() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Service Requests"
        subtitle="Manage on-site technician inspections & machinery job tickets"
        action={
          <Button size="sm" className="text-xs bg-magnavolt-navy hover:bg-slate-800">
            <Plus className="h-4 w-4 mr-1" /> New Service Request
          </Button>
        }
      />
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Service Requests Tickets Ledger</CardTitle>
          <Badge variant="info">Module 2C Baseline</Badge>
        </CardHeader>
        <CardContent className="text-xs text-slate-600">
          Placeholder container for <code>GET /api/servicerequests</code> pipeline. Full feature implementation belongs to Phase 3F.
        </CardContent>
      </Card>
    </div>
  );
}

export function Quotations() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Quotations Engine"
        subtitle="Price override independence, revision chains & QuestPDF generation"
        action={
          <Button size="sm" className="text-xs bg-magnavolt-navy hover:bg-slate-800">
            <Plus className="h-4 w-4 mr-1" /> Create Quotation
          </Button>
        }
      />
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Quotations Ledger</CardTitle>
          <Badge variant="info">Module 2D Baseline</Badge>
        </CardHeader>
        <CardContent className="text-xs text-slate-600">
          Placeholder container for <code>GET /api/quotations</code> pipeline. Full feature implementation belongs to Phase 3G.
        </CardContent>
      </Card>
    </div>
  );
}

export function Invoices() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Billing Invoices"
        subtitle="100% Immutable financial snapshot records & payment tracking"
        action={
          <Button size="sm" className="text-xs bg-magnavolt-navy hover:bg-slate-800">
            <Plus className="h-4 w-4 mr-1" /> Issue Invoice
          </Button>
        }
      />
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Invoices Ledger</CardTitle>
          <Badge variant="info">Module 2E Baseline</Badge>
        </CardHeader>
        <CardContent className="text-xs text-slate-600">
          Placeholder container for <code>GET /api/invoices</code> pipeline. Full feature implementation belongs to Phase 3H.
        </CardContent>
      </Card>
    </div>
  );
}

export function Parts() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Spare Parts Catalog"
        subtitle="Master inventory stock levels, reorder alerts & soft delete"
        action={
          <Button size="sm" className="text-xs bg-magnavolt-navy hover:bg-slate-800">
            <Plus className="h-4 w-4 mr-1" /> Add New Part
          </Button>
        }
      />
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Spare Parts Inventory</CardTitle>
          <Badge variant="info">Module 2F Baseline</Badge>
        </CardHeader>
        <CardContent className="text-xs text-slate-600">
          Placeholder container for <code>GET /api/parts</code> pipeline. Full feature implementation belongs to Phase 3I.
        </CardContent>
      </Card>
    </div>
  );
}

export function Staff() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Staff Directory"
        subtitle="Technician staff roster, remarks & expertise tags"
        action={
          <Button size="sm" className="text-xs bg-magnavolt-navy hover:bg-slate-800">
            <Plus className="h-4 w-4 mr-1" /> Add Staff Member
          </Button>
        }
      />
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Technician Staff Roster</CardTitle>
          <Badge variant="info">Module 2G Baseline</Badge>
        </CardHeader>
        <CardContent className="text-xs text-slate-600">
          Placeholder container for <code>GET /api/staff</code> pipeline. Full feature implementation belongs to Phase 3J.
        </CardContent>
      </Card>
    </div>
  );
}

export function Customers() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Customers Directory"
        subtitle="Contact information, phone numbers & linked company accounts"
      />
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Customer Directory</CardTitle>
          <Badge variant="neutral">Directory</Badge>
        </CardHeader>
        <CardContent className="text-xs text-slate-600">
          Placeholder container for customer management directory.
        </CardContent>
      </Card>
    </div>
  );
}

export function Companies() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Commercial Accounts"
        subtitle="Master company accounts, TRN tax numbers & trade licenses"
      />
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Commercial Accounts Ledger</CardTitle>
          <Badge variant="neutral">Commercial Accounts</Badge>
        </CardHeader>
        <CardContent className="text-xs text-slate-600">
          Placeholder container for commercial company accounts.
        </CardContent>
      </Card>
    </div>
  );
}

export function Equipment() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Equipment Fleet"
        subtitle="Registered industrial washer, dryer, and ironer fleet units"
      />
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Registered Machinery Fleet Units</CardTitle>
          <Badge variant="neutral">Equipment Fleet</Badge>
        </CardHeader>
        <CardContent className="text-xs text-slate-600">
          Placeholder container for machinery equipment fleet units.
        </CardContent>
      </Card>
    </div>
  );
}

export function AuditLogs() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Audit Activity Logs"
        subtitle="Platform operational activity history & status transition audit feed"
      />
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Audit Trail Feed</CardTitle>
          <Badge variant="neutral">Audit Trail</Badge>
        </CardHeader>
        <CardContent className="text-xs text-slate-600">
          Placeholder container for <code>GET /api/dashboard/recent-activity</code>.
        </CardContent>
      </Card>
    </div>
  );
}
