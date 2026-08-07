import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export function ServiceRequests() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Service Requests Lifecycle Tickets</h1>
          <p className="text-xs text-slate-500">Manage on-site technician inspections & machinery jobs</p>
        </div>
        <Badge variant="info">Module 2C Baseline</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Service Request Tickets Ledger</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Placeholder container for <code>GET /api/servicerequests</code> pipeline.
        </CardContent>
      </Card>
    </div>
  );
}

export function Quotations() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Commercial Quotation Engine</h1>
          <p className="text-xs text-slate-500">Price override independence, revision chains & QuestPDF generation</p>
        </div>
        <Badge variant="info">Module 2D Baseline</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Quotations Ledger</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Placeholder container for <code>GET /api/quotations</code> pipeline.
        </CardContent>
      </Card>
    </div>
  );
}

export function Invoices() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Billing & Snapshot Invoices</h1>
          <p className="text-xs text-slate-500">100% Immutable financial snapshot records</p>
        </div>
        <Badge variant="info">Module 2E Baseline</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Invoices Ledger</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Placeholder container for <code>GET /api/invoices</code> pipeline.
        </CardContent>
      </Card>
    </div>
  );
}

export function Parts() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Master Spare Parts Catalog</h1>
          <p className="text-xs text-slate-500">Inventory levels, low stock warnings & soft delete</p>
        </div>
        <Badge variant="info">Module 2F Baseline</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Spare Parts Inventory</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Placeholder container for <code>GET /api/parts</code> pipeline.
        </CardContent>
      </Card>
    </div>
  );
}

export function Staff() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Directory & Quick Dispatch</h1>
          <p className="text-xs text-slate-500">Technician staff profiles, remarks & expertise tags</p>
        </div>
        <Badge variant="info">Module 2G Baseline</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Technician Staff Roster</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Placeholder container for <code>GET /api/staff</code> pipeline.
        </CardContent>
      </Card>
    </div>
  );
}

export function Customers() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customer Directory</h1>
          <p className="text-xs text-slate-500">Contact information, phone numbers & email addresses</p>
        </div>
        <Badge variant="neutral">Customer Directory</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Customer Contacts</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Placeholder container for customer management directory.
        </CardContent>
      </Card>
    </div>
  );
}

export function Companies() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Commercial Account Accounts</h1>
          <p className="text-xs text-slate-500">Master TRN tax details & trade license records</p>
        </div>
        <Badge variant="neutral">Commercial Accounts</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Commercial Accounts Ledger</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Placeholder container for commercial company accounts.
        </CardContent>
      </Card>
    </div>
  );
}

export function Equipment() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Machinery Equipment Fleet</h1>
          <p className="text-xs text-slate-500">Industrial washer/dryer/ironer units & serial numbers</p>
        </div>
        <Badge variant="neutral">Equipment Fleet</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Registered Fleet Units</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Placeholder container for machinery equipment fleet ledger.
        </CardContent>
      </Card>
    </div>
  );
}

export function AuditLogs() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Audit Activity Logs</h1>
          <p className="text-xs text-slate-500">Platform operational activity & history tracking</p>
        </div>
        <Badge variant="neutral">Audit Trail</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Activity History</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Placeholder container for <code>GET /api/dashboard/recent-activity</code>.
        </CardContent>
      </Card>
    </div>
  );
}
