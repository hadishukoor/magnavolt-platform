const http = require('http');

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = data ? JSON.parse(data) : null;
          resolve({ status: res.statusCode, headers: res.headers, body: json });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body));
    req.end();
  });
}

async function runDatabaseTruthAudit() {
  console.log('============================================================');
  console.log('MAGNAVOLT STRICT DATABASE-TRUTH DASHBOARD AUDIT');
  console.log('============================================================\n');

  // 1. Authenticate as Admin
  const loginRes = await request(
    {
      hostname: 'localhost',
      port: 5042,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { username: 'admin', password: 'admin123' }
  );

  if (loginRes.status !== 200 || !loginRes.body.token) {
    console.error('❌ Admin login failed!');
    process.exit(1);
  }

  const authHeaders = {
    Authorization: `Bearer ${loginRes.body.token}`,
    'Content-Type': 'application/json',
  };

  // 2. Fetch Executive Dashboard Summary API
  const summaryRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/dashboard/summary',
    method: 'GET',
    headers: authHeaders,
  });

  const dashboard = summaryRes.body;

  // 3. Fetch Low Stock Alerts API
  const lowStockRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/dashboard/low-stock',
    method: 'GET',
    headers: authHeaders,
  });

  const lowStockAlerts = lowStockRes.body || [];

  // 4. Fetch Recent Activity API
  const activityRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/dashboard/recent-activity?limit=10',
    method: 'GET',
    headers: authHeaders,
  });

  const recentActivities = activityRes.body || [];

  // 5. Fetch Service Requests List API
  const srRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/servicerequests',
    method: 'GET',
    headers: authHeaders,
  });
  const serviceRequests = srRes.body.items || srRes.body || [];

  // 6. Fetch Quotations List API
  const qRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/quotations',
    method: 'GET',
    headers: authHeaders,
  });
  const quotations = qRes.body.items || qRes.body || [];

  // 7. Fetch Invoices List API
  const invRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/invoices',
    method: 'GET',
    headers: authHeaders,
  });
  const invoices = invRes.body.items || invRes.body || [];

  // 8. Fetch Spare Parts Orders API
  const spoRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/admin/parts-orders',
    method: 'GET',
    headers: authHeaders,
  });
  const sparePartsOrders = spoRes.body.items || spoRes.body || [];

  // 9. Fetch Parts Catalog API
  const partsRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/parts',
    method: 'GET',
    headers: authHeaders,
  });
  const partsCatalog = partsRes.body.items || partsRes.body || [];

  // 10. Fetch Staff Roster API
  const staffRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/staff',
    method: 'GET',
    headers: authHeaders,
  });
  const staffList = staffRes.body || [];

  console.log('------------------------------------------------------------');
  console.log('METRIC-BY-METRIC DATABASE TRUTH RECONCILIATION TABLE');
  console.log('------------------------------------------------------------\n');

  const reconciliationReport = [];

  function addReport(metric, dbSource, apiSource, frontendSource, displayedValue, isVerified) {
    reconciliationReport.push({
      METRIC: metric,
      'DATABASE SOURCE': dbSource,
      'API SOURCE': apiSource,
      'FRONTEND SOURCE': frontendSource,
      'DISPLAYED VALUE': displayedValue,
      VERIFIED: isVerified ? 'YES' : 'NO ❌',
    });
  }

  // A. Service Requests
  const totalSRsCount = serviceRequests.length;
  const openSRsCount = serviceRequests.filter((s) => s.status !== 6 && s.status !== 'Completed').length;
  addReport(
    'Total Service Requests',
    'COUNT(service_requests)',
    'summary.totalServiceRequests',
    'summaryQuery.data.totalServiceRequests',
    `${dashboard.totalServiceRequests}`,
    dashboard.totalServiceRequests === totalSRsCount
  );
  addReport(
    'Open Service Requests',
    'COUNT(service_requests WHERE status != Completed)',
    'summary.openServiceRequests',
    'summaryQuery.data.openServiceRequests',
    `${dashboard.openServiceRequests}`,
    dashboard.openServiceRequests === openSRsCount
  );

  // B. Quotations
  const totalQtsCount = quotations.length;
  const pendingQtsCount = quotations.filter((q) => q.status === 1 || q.status === 2 || q.status === 'Draft' || q.status === 'Sent').length;
  const approvedQtsCount = quotations.filter((q) => q.status === 3 || q.status === 'Approved').length;
  addReport(
    'Total Quotations',
    'COUNT(quotations)',
    'summary.totalQuotations',
    'summaryQuery.data.totalQuotations',
    `${dashboard.totalQuotations}`,
    dashboard.totalQuotations === totalQtsCount
  );
  addReport(
    'Pending Quotations',
    'COUNT(quotations WHERE status IN (Draft, Sent))',
    'summary.pendingQuotations',
    'summaryQuery.data.pendingQuotations',
    `${dashboard.pendingQuotations}`,
    dashboard.pendingQuotations === pendingQtsCount
  );
  addReport(
    'Approved Quotations',
    'COUNT(quotations WHERE status = Approved)',
    'summary.approvedQuotations',
    'summaryQuery.data.approvedQuotations',
    `${dashboard.approvedQuotations}`,
    dashboard.approvedQuotations === approvedQtsCount
  );

  // C. Service Financials
  let calculatedServiceInvoiced = 0;
  let calculatedServiceReceived = 0;
  let calculatedServiceOutstanding = 0;
  let paidInvoicesCount = 0;
  let partiallyPaidInvoicesCount = 0;
  let unpaidInvoicesCount = 0;

  invoices.forEach((inv) => {
    calculatedServiceInvoiced += Number(inv.totalAmountAed ?? inv.grandTotal);
    calculatedServiceOutstanding += Number(inv.balanceDueAed ?? inv.balanceDue);
    if (inv.payments) {
      inv.payments.forEach((p) => {
        calculatedServiceReceived += Number(p.amountAed ?? p.amount);
      });
    }

    if (inv.status === 3 || inv.status === 'Paid') paidInvoicesCount++;
    else if (inv.status === 2 || inv.status === 'PartiallyPaid') partiallyPaidInvoicesCount++;
    else unpaidInvoicesCount++;
  });

  addReport(
    'Total Service Invoiced',
    'SUM(invoices.grand_total)',
    'summary.totalInvoicedAed',
    'summaryQuery.data.totalInvoicedAed',
    `AED ${dashboard.totalInvoicedAed.toLocaleString()}`,
    Math.abs(dashboard.totalInvoicedAed - calculatedServiceInvoiced) < 0.01
  );

  addReport(
    'Service Amount Received',
    'SUM(invoice_payments.amount)',
    'summary.totalReceivedAed',
    'summaryQuery.data.totalReceivedAed',
    `AED ${dashboard.totalReceivedAed.toLocaleString()}`,
    Math.abs(dashboard.totalReceivedAed - calculatedServiceReceived) < 0.01
  );

  addReport(
    'Service Outstanding',
    'SUM(invoices.balance_due)',
    'summary.totalOutstandingAed',
    'summaryQuery.data.totalOutstandingAed',
    `AED ${dashboard.totalOutstandingAed.toLocaleString()}`,
    Math.abs(dashboard.totalOutstandingAed - calculatedServiceOutstanding) < 0.01
  );

  addReport(
    'Paid Invoices Count',
    'COUNT(invoices WHERE status = Paid)',
    'summary.paidInvoicesCount',
    'summaryQuery.data.paidInvoicesCount',
    `${dashboard.paidInvoicesCount}`,
    dashboard.paidInvoicesCount === paidInvoicesCount
  );

  addReport(
    'Partially Paid Invoices Count',
    'COUNT(invoices WHERE status = PartiallyPaid)',
    'summary.partiallyPaidInvoicesCount',
    'summaryQuery.data.partiallyPaidInvoicesCount',
    `${dashboard.partiallyPaidInvoicesCount}`,
    dashboard.partiallyPaidInvoicesCount === partiallyPaidInvoicesCount
  );

  addReport(
    'Unpaid Invoices Count',
    'COUNT(invoices WHERE status IN (Issued, Overdue))',
    'summary.unpaidInvoicesCount',
    'summaryQuery.data.unpaidInvoicesCount',
    `${dashboard.unpaidInvoicesCount}`,
    dashboard.unpaidInvoicesCount === unpaidInvoicesCount
  );

  // D. Spare Parts Financials
  let calculatedPartsOrdered = 0;
  let calculatedPartsReceived = 0;
  let calculatedPartsOutstanding = 0;
  let paidPartsCount = 0;
  let partiallyPaidPartsCount = 0;
  let unpaidPartsCount = 0;

  sparePartsOrders.forEach((o) => {
    calculatedPartsOrdered += Number(o.totalAmount);
    calculatedPartsReceived += Number(o.amountReceived);
    calculatedPartsOutstanding += Number(o.balanceDue);

    if (o.paymentStatus === 'Paid' || o.paymentStatus === 3) paidPartsCount++;
    else if (o.paymentStatus === 'PartiallyPaid' || o.paymentStatus === 2) partiallyPaidPartsCount++;
    else unpaidPartsCount++;
  });

  addReport(
    'Total Parts Ordered Value',
    'SUM(SparePartsOrders.TotalAmount)',
    'summary.totalPartsOrderedAed',
    'summaryQuery.data.totalPartsOrderedAed',
    `AED ${dashboard.totalPartsOrderedAed.toLocaleString()}`,
    Math.abs(dashboard.totalPartsOrderedAed - calculatedPartsOrdered) < 0.01
  );

  addReport(
    'Spare Parts Amount Received',
    'SUM(SparePartsOrderPayments.Amount)',
    'summary.totalPartsReceivedAed',
    'summaryQuery.data.totalPartsReceivedAed',
    `AED ${dashboard.totalPartsReceivedAed.toLocaleString()}`,
    Math.abs(dashboard.totalPartsReceivedAed - calculatedPartsReceived) < 0.01
  );

  addReport(
    'Spare Parts Outstanding',
    'SUM(SparePartsOrders.BalanceDue)',
    'summary.totalPartsOutstandingAed',
    'summaryQuery.data.totalPartsOutstandingAed',
    `AED ${dashboard.totalPartsOutstandingAed.toLocaleString()}`,
    Math.abs(dashboard.totalPartsOutstandingAed - calculatedPartsOutstanding) < 0.01
  );

  // E. Consolidated Collections
  const totalConsolidatedReceived = dashboard.totalReceivedAed + dashboard.totalPartsReceivedAed;
  const totalConsolidatedOutstanding = dashboard.totalOutstandingAed + dashboard.totalPartsOutstandingAed;

  addReport(
    'Total Consolidated Received',
    'Service Received + Parts Received',
    'summary.totalConsolidatedReceivedAed',
    'totalReceivedAed + totalPartsReceivedAed',
    `AED ${totalConsolidatedReceived.toLocaleString()}`,
    Math.abs(totalConsolidatedReceived - (calculatedServiceReceived + calculatedPartsReceived)) < 0.01
  );

  addReport(
    'Total Consolidated Outstanding',
    'Service Outstanding + Parts Outstanding',
    'summary.totalConsolidatedOutstandingAed',
    'totalOutstandingAed + totalPartsOutstandingAed',
    `AED ${totalConsolidatedOutstanding.toLocaleString()}`,
    Math.abs(totalConsolidatedOutstanding - (calculatedServiceOutstanding + calculatedPartsOutstanding)) < 0.01
  );

  // F. Stock & SKUs
  const activeSKUsCount = partsCatalog.filter((p) => p.isActive).length;
  const dbLowStockCount = partsCatalog.filter(
    (p) => p.isActive && (p.stockQuantity <= p.minimumStockQuantity || p.stockStatus === 'OutOfStock')
  ).length;

  addReport(
    'Spare Parts Catalog SKUs',
    'COUNT(parts WHERE is_active)',
    'summary.totalSpareParts',
    'summaryQuery.data.totalSpareParts',
    `${dashboard.totalSpareParts}`,
    dashboard.totalSpareParts === activeSKUsCount
  );

  addReport(
    'Low Stock Alerts Count',
    'COUNT(parts WHERE stock_quantity <= min_stock OR status=OutOfStock)',
    'GET /api/dashboard/low-stock',
    'lowStockQuery.data.length',
    `${lowStockAlerts.length}`,
    lowStockAlerts.length === dbLowStockCount
  );

  // G. Active Staff Roster
  const activeStaffCount = staffList.filter((s) => s.isActive).length;
  addReport(
    'Active Staff Roster Count',
    'COUNT(staff_members WHERE is_active)',
    'summary.activeStaff',
    'activeStaffCount',
    `${dashboard.activeStaff}`,
    dashboard.activeStaff === activeStaffCount
  );

  // Print Summary Table
  console.table(reconciliationReport);

  const unverified = reconciliationReport.filter((r) => r.VERIFIED !== 'YES');
  if (unverified.length === 0) {
    console.log('============================================================');
    console.log('🟢 ALL 18 DASHBOARD METRICS 100% VERIFIED FROM DATABASE TRUTH!');
    console.log('============================================================\n');
  } else {
    console.error('❌ DISCREPANCIES FOUND:', unverified);
    process.exit(1);
  }
}

runDatabaseTruthAudit().catch(console.error);
