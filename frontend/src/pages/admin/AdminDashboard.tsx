import { useQueryClient, useQuery } from '@tanstack/react-query';
import {
  useDashboardSummary,
  useLowStockParts,
  useRecentActivity,
} from '../../features/dashboard/hooks/useDashboardData';
import { staffService } from '../../services/staffService';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { SkeletonCard, SkeletonTable } from '../../components/ui/Skeleton';
import {
  Wrench,
  FileText,
  Receipt,
  Package,
  Users,
  AlertTriangle,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';

export function AdminDashboard() {
  const queryClient = useQueryClient();
  const summaryQuery = useDashboardSummary();
  const lowStockQuery = useLowStockParts();
  const activityQuery = useRecentActivity(10);
  const staffQuery = useQuery({
    queryKey: ['staff'],
    queryFn: () => staffService.getAll(true),
  });

  const isRefreshing = summaryQuery.isFetching || lowStockQuery.isFetching || activityQuery.isFetching;

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['staff'] });
  };

  const getStockBadge = (part: { stockStatus: string; currentStockQuantity?: number; currentStock?: number; minimumStockQuantity?: number; minimumStock?: number }) => {
    const current = part.currentStockQuantity ?? part.currentStock ?? 0;
    const min = part.minimumStockQuantity ?? part.minimumStock ?? 0;
    const status = (part.stockStatus || '').toString().toLowerCase();

    if (current <= 0 || status === 'critical' || status === 'outofstock' || status === 'out-of-stock' || status === '2') {
      return <Badge variant="destructive">Critical Out of Stock</Badge>;
    }
    if (current <= min || status === 'lowstock' || status === 'low stock' || status === 'low' || status === '1') {
      return <Badge variant="warning">Low Stock Warning</Badge>;
    }
    return <Badge variant="success">Sufficient Stock</Badge>;
  };

  const getEntityBadge = (entityType: string) => {
    switch (entityType?.toLowerCase()) {
      case 'servicerequest':
        return <Badge variant="info">Service Ticket</Badge>;
      case 'quotation':
        return <Badge variant="warning">Quotation</Badge>;
      case 'invoice':
        return <Badge variant="success">Invoice</Badge>;
      case 'part':
        return <Badge variant="neutral">Part Catalog</Badge>;
      case 'staffmember':
      case 'staff':
        return <Badge variant="neutral">Staff Roster</Badge>;
      default:
        return <Badge variant="neutral">{entityType || 'System'}</Badge>;
    }
  };

  const formatDate = (isoString: string) => {
    if (!isoString) return 'Just now';
    try {
      const date = new Date(isoString);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const activeStaffCount = staffQuery.data
    ? staffQuery.data.filter((s) => s.isActive).length
    : (summaryQuery.data?.activeStaffCount ?? 0);

  return (
    <div className="space-y-6">
      {/* Top Page Header */}
      <AdminPageHeader
        title="Executive Dashboard"
        subtitle="Live Commercial Operations, Financial Indicators & Asset Analytics"
        action={
          <Button
            size="sm"
            variant="outline"
            onClick={handleRefresh}
            isLoading={isRefreshing}
            disabled={isRefreshing}
            className="text-xs bg-white hover:bg-slate-50 border-slate-300"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Analytics</span>
          </Button>
        }
      />

      {/* Global Error Banner */}
      {summaryQuery.isError && (
        <Card className="border-red-200 bg-red-50 text-red-900 shadow-xs">
          <CardContent className="p-4 flex items-center space-x-3">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
            <div className="text-xs">
              <p className="font-bold">Backend Communication Notice</p>
              <p className="text-red-700 mt-0.5">
                Unable to fetch live dashboard summary data from <code>http://localhost:5042</code>. Please verify backend API host is running.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* High-Level Executive Operational KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Service Requests */}
        <Card className="shadow-xs border-slate-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Service Requests
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Wrench className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono tracking-tight">
              {summaryQuery.data?.openServiceRequests ?? 0}
              <span className="text-xs font-semibold text-slate-400 font-sans">
                {' '}/ {summaryQuery.data?.totalServiceRequests ?? 0} Total
              </span>
            </div>
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-500 mt-2">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
              <span>Active Maintenance Job Tickets</span>
            </div>
          </CardContent>
        </Card>

        {/* KPI 2: Quotations */}
        <Card className="shadow-xs border-slate-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pending Quotations
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <FileText className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono tracking-tight">
              {summaryQuery.data?.pendingQuotations ?? 0}
              <span className="text-xs font-semibold text-slate-400 font-sans">
                {' '}/ {summaryQuery.data?.approvedQuotations ?? 0} Approved
              </span>
            </div>
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-500 mt-2">
              <span className="inline-block h-2 w-2 rounded-full bg-purple-500" />
              <span>Commercial Quotes Sent</span>
            </div>
          </CardContent>
        </Card>

        {/* KPI 3: Spare Parts Catalog */}
        <Card className="shadow-xs border-slate-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Spare Parts Catalog
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Package className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono tracking-tight">
              {summaryQuery.data?.totalSpareParts ?? 0}
              <span className="text-xs font-semibold text-slate-400 font-sans"> SKUs</span>
            </div>
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-500 mt-2">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              <span>Active Part Products</span>
            </div>
          </CardContent>
        </Card>

        {/* KPI 4: Active Engineering Roster */}
        <Card className="shadow-xs border-slate-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Staff Engineers
            </CardTitle>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Users className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono tracking-tight">
              {activeStaffCount}
              <span className="text-xs font-semibold text-slate-400 font-sans"> Active</span>
            </div>
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-500 mt-2">
              <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
              <span>Certified Technicians</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* DEDICATED FINANCIAL OVERVIEW SECTION */}
      <div className="space-y-4 pt-2">
        <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900 uppercase tracking-wide flex items-center space-x-2">
              <Receipt className="h-5 w-5 text-magnavolt-navy" />
              <span>Financial Overview</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Revenue received, outstanding balances and commercial collection status
            </p>
          </div>
        </div>

        {/* Section A: Service Operations Financials */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 mb-4 gap-2">
            <div>
              <div className="flex items-center space-x-2">
                <Wrench className="h-5 w-5 text-amber-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Service Operations / Service Invoices</h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Job ticket billing, partial payments & remaining client balances</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                {summaryQuery.data?.paidInvoicesCount ?? summaryQuery.data?.paidInvoices ?? 0} Paid Invoices
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                {summaryQuery.data?.partiallyPaidInvoicesCount ?? 0} Partially Paid
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-700 text-slate-300 font-semibold border border-slate-600">
                {summaryQuery.data?.unpaidInvoicesCount ?? summaryQuery.data?.outstandingInvoices ?? 0} Unpaid / Issued
              </span>
              <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 font-semibold border border-blue-500/30">
                {summaryQuery.data?.totalServiceRequests ?? 0} Total Service Jobs
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Total Service Invoiced */}
            <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/60">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Service Invoiced</p>
              <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-1">
                {(summaryQuery.data?.totalInvoicedAed ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-slate-400 font-sans">AED</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Sum of all valid issued service commercial invoices</p>
            </div>

            {/* Service Amount Received */}
            <div className="bg-slate-800/80 rounded-xl p-4 border border-emerald-900/50">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Service Amount Received</p>
              <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-300 mt-1">
                {(summaryQuery.data?.totalReceivedAed ?? summaryQuery.data?.totalRevenuePaidAED ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-emerald-400/70 font-sans">AED</span>
              </div>
              <p className="text-[10px] text-emerald-400/80 mt-1">Sum of actual recorded invoice payment transactions</p>
            </div>

            {/* Service Outstanding */}
            <div className="bg-slate-800/80 rounded-xl p-4 border border-amber-900/50">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Service Outstanding</p>
              <div className="text-2xl sm:text-3xl font-black font-mono text-amber-300 mt-1">
                {(summaryQuery.data?.totalOutstandingAed ?? summaryQuery.data?.outstandingAmountAED ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-amber-400/70 font-sans">AED</span>
              </div>
              <p className="text-[10px] text-amber-400/80 mt-1">Sum of pending service invoice balances due</p>
            </div>
          </div>
        </div>

        {/* Section B: Spare Parts Financial Overview */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 mb-4 gap-2">
            <div>
              <div className="flex items-center space-x-2">
                <Package className="h-5 w-5 text-emerald-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Spare Parts Orders Financials</h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Part order sales, customer payments & outstanding balances</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                {summaryQuery.data?.paidPartsOrdersCount ?? 0} Paid Orders
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                {summaryQuery.data?.partiallyPaidPartsOrdersCount ?? 0} Partially Paid
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-700 text-slate-300 font-semibold border border-slate-600">
                {summaryQuery.data?.unpaidPartsOrdersCount ?? 0} Pending / Unpaid
              </span>
              <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 font-semibold border border-purple-500/30">
                {summaryQuery.data?.totalSparePartsOrders ?? 0} Total Orders
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Total Order Value */}
            <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/60">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Order Value</p>
              <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-1">
                {(summaryQuery.data?.totalPartsOrderedAed ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-slate-400 font-sans">AED</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Sum of actual spare-parts order totals</p>
            </div>

            {/* Amount Received */}
            <div className="bg-slate-800/80 rounded-xl p-4 border border-emerald-900/50">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Amount Received</p>
              <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-300 mt-1">
                {(summaryQuery.data?.totalPartsReceivedAed ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-emerald-400/70 font-sans">AED</span>
              </div>
              <p className="text-[10px] text-emerald-400/80 mt-1">Sum of recorded spare-parts order payments</p>
            </div>

            {/* Outstanding */}
            <div className="bg-slate-800/80 rounded-xl p-4 border border-amber-900/50">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Outstanding</p>
              <div className="text-2xl sm:text-3xl font-black font-mono text-amber-300 mt-1">
                {(summaryQuery.data?.totalPartsOutstandingAed ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-amber-400/70 font-sans">AED</span>
              </div>
              <p className="text-[10px] text-amber-400/80 mt-1">Sum of pending spare-parts order balances</p>
            </div>
          </div>
        </div>

        {/* Section C: Consolidated Financial Collections Summary */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                <span>Total Business Collections (Consolidated)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Combined service and spare parts revenue collections</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Total Received (Consolidated) */}
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Total Received (Consolidated)</p>
                <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-900 mt-1">
                  {(summaryQuery.data?.totalConsolidatedReceivedAed ?? (summaryQuery.data?.totalReceivedAed ?? 0) + (summaryQuery.data?.totalPartsReceivedAed ?? 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                  <span className="text-xs font-bold text-emerald-700 font-sans">AED</span>
                </div>
                <p className="text-[11px] text-emerald-700 mt-1 font-medium">
                  Service ({((summaryQuery.data?.totalReceivedAed ?? 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED) + Parts ({((summaryQuery.data?.totalPartsReceivedAed ?? 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED)
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
                ✓
              </div>
            </div>

            {/* Total Outstanding (Consolidated) */}
            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">Total Outstanding (Consolidated)</p>
                <div className="text-2xl sm:text-3xl font-black font-mono text-amber-900 mt-1">
                  {(summaryQuery.data?.totalConsolidatedOutstandingAed ?? (summaryQuery.data?.totalOutstandingAed ?? 0) + (summaryQuery.data?.totalPartsOutstandingAed ?? 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                  <span className="text-xs font-bold text-amber-700 font-sans">AED</span>
                </div>
                <p className="text-[11px] text-amber-700 mt-1 font-medium">
                  Service ({((summaryQuery.data?.totalOutstandingAed ?? 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED) + Parts ({((summaryQuery.data?.totalPartsOutstandingAed ?? 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED)
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold">
                !
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Quick Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center space-x-3 shadow-xs">
          <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
            <Receipt className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-semibold uppercase">Total Invoices</p>
            <p className="text-base font-bold text-slate-900 font-mono">{summaryQuery.data?.totalInvoices ?? 0}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center space-x-3 shadow-xs">
          <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
            <Package className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-semibold uppercase">Spare Parts Catalog</p>
            <p className="text-base font-bold text-slate-900 font-mono">{summaryQuery.data?.totalSpareParts ?? 0} SKUs</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center space-x-3 shadow-xs">
          <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-semibold uppercase">Active Staff Roster</p>
            <p className="text-base font-bold text-slate-900 font-mono">{activeStaffCount} Engineers</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center space-x-3 shadow-xs">
          <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-semibold uppercase">Low Stock Alerts</p>
            <p className="text-base font-bold text-slate-900 font-mono">{lowStockQuery.data?.length ?? 0} Items</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Low Stock Table (Left 7 Cols) & Recent Activity Feed (Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Low Stock Alerts Table Section */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base font-bold text-slate-900 flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span>Spare Parts Stock Reorder Alerts</span>
                </CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Parts operating below safety minimum threshold quantities
                </p>
              </div>
              <Badge variant="warning">{lowStockQuery.data?.length ?? 0} Reorder Required</Badge>
            </CardHeader>
            <CardContent className="p-0">
              {lowStockQuery.isLoading ? (
                <div className="p-4">
                  <SkeletonTable rows={4} />
                </div>
              ) : lowStockQuery.data && lowStockQuery.data.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                      <tr>
                        <th className="py-2.5 px-4">Part Name</th>
                        <th className="py-2.5 px-3">Part #</th>
                        <th className="py-2.5 px-3 text-center">Current</th>
                        <th className="py-2.5 px-3 text-center">Min Stock</th>
                        <th className="py-2.5 px-3 text-center">Status</th>
                        <th className="py-2.5 px-4 text-right">Suggested Reorder</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {lowStockQuery.data.map((part) => (
                        <tr key={part.partId} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4 text-slate-900 font-semibold">{part.partName}</td>
                          <td className="py-3 px-3 text-slate-500 font-mono whitespace-nowrap">{part.partNumber}</td>
                          <td className="py-3 px-3 text-center font-bold text-red-600 font-mono whitespace-nowrap">{part.currentStockQuantity ?? part.currentStock ?? 0}</td>
                          <td className="py-3 px-3 text-center text-slate-500 font-mono whitespace-nowrap">{part.minimumStockQuantity ?? part.minimumStock ?? 0}</td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">{getStockBadge(part)}</td>
                          <td className="py-3 px-4 text-right font-bold text-slate-900 font-mono whitespace-nowrap">
                            +{part.suggestedReorderQuantity} units
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center space-y-2">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
                  <p className="text-sm font-semibold text-slate-800">All Stock Levels Sufficient</p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    No spare parts are currently operating below their required minimum safety threshold.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity Audit Feed Section */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <Clock className="h-4 w-4 text-magnavolt-accent" />
                <span>Recent Audit Activity</span>
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">Chronological system action feed</p>
            </CardHeader>
            <CardContent className="p-4 pt-2">
              {activityQuery.isLoading ? (
                <div className="space-y-3">
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : activityQuery.data && activityQuery.data.length > 0 ? (
                <div className="relative border-l-2 border-slate-200 ml-3 space-y-5 py-2">
                  {activityQuery.data.map((act) => (
                    <div key={act.id} className="relative pl-6">
                      <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white border-2 border-magnavolt-accent" />
                      <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                        {getEntityBadge(act.entityName || act.entityType || 'System')}
                        <span className="text-[10px] text-slate-400 font-medium font-mono">
                          {formatDate(act.createdAt || act.timestamp || '')}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-900">{act.actionText || act.action || 'System Action'}</p>
                      <p className="text-[10px] text-slate-400 mt-1 font-medium">
                        By: {act.performedByUsername || act.performedBy || 'admin'} ({act.performedByRole || 'System Admin'})
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-slate-500">
                  No recent audit activity records found.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
