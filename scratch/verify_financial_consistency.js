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

async function runFinancialConsistencyAudit() {
  console.log('============================================================');
  console.log('MAGNAVOLT RULE 17 — CRITICAL FINANCIAL CONSISTENCY AUDIT');
  console.log('============================================================\n');

  // 1. Admin Login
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

  // 2. Fetch Dashboard Summary API Response
  const summaryRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/dashboard/summary',
    method: 'GET',
    headers: authHeaders,
  });

  const dashboard = summaryRes.body;
  console.log('[STEP 1] Current Dashboard Summary Metrics:');
  console.log('  • Service Total Invoiced:', dashboard.totalInvoicedAed, 'AED');
  console.log('  • Service Total Received:', dashboard.totalReceivedAed, 'AED');
  console.log('  • Service Outstanding:', dashboard.totalOutstandingAed, 'AED');
  console.log('  • Service Paid Count:', dashboard.paidInvoicesCount);
  console.log('  • Service Partially Paid Count:', dashboard.partiallyPaidInvoicesCount);
  console.log('  • Service Unpaid Count:', dashboard.unpaidInvoicesCount);
  console.log('  • Spare Parts Total Ordered:', dashboard.totalPartsOrderedAed, 'AED');
  console.log('  • Spare Parts Total Received:', dashboard.totalPartsReceivedAed, 'AED');
  console.log('  • Spare Parts Outstanding:', dashboard.totalPartsOutstandingAed, 'AED\n');

  // 3. Fetch Invoices and calculate independent sums
  console.log('[STEP 2] Performing Independent Invoice Calculations...');
  const invRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/invoices',
    method: 'GET',
    headers: authHeaders,
  });

  const invoices = Array.isArray(invRes.body) ? invRes.body : invRes.body.items || [];
  let sumGrandTotal = 0;
  let sumAmountPaid = 0;
  let sumBalanceDue = 0;
  let sumPayments = 0;
  let paidCount = 0;
  let partiallyPaidCount = 0;
  let unpaidCount = 0;

  invoices.forEach((inv) => {
    const total = Number(inv.totalAmountAed ?? inv.grandTotal);
    const paid = Number(inv.amountPaidAed ?? inv.amountPaid);
    const balance = Number(inv.balanceDueAed ?? inv.balanceDue);

    sumGrandTotal += total;
    sumAmountPaid += paid;
    sumBalanceDue += balance;

    if (inv.status === 3 || inv.status === 'Paid') paidCount++;
    else if (inv.status === 2 || inv.status === 'PartiallyPaid') partiallyPaidCount++;
    else unpaidCount++;

    if (inv.payments && Array.isArray(inv.payments)) {
      inv.payments.forEach((p) => {
        sumPayments += Number(p.amountAed ?? p.amount);
      });
    }
  });

  console.log('  • Independent SUM(Invoice.GrandTotal) =', sumGrandTotal, 'AED');
  console.log('  • Independent SUM(InvoicePayment.Amount) =', sumPayments, 'AED');
  console.log('  • Independent SUM(Invoice.BalanceDue) =', sumBalanceDue, 'AED');
  console.log('  • Formula Check (GrandTotal - Received) =', sumGrandTotal - sumPayments, 'AED\n');

  // 4. Mathematical Equation Verification
  const formulaDiff = Math.abs(sumBalanceDue - (sumGrandTotal - sumPayments));
  const dashboardInvoicedDiff = Math.abs(dashboard.totalInvoicedAed - sumGrandTotal);
  const dashboardReceivedDiff = Math.abs(dashboard.totalReceivedAed - sumPayments);
  const dashboardOutstandingDiff = Math.abs(dashboard.totalOutstandingAed - sumBalanceDue);

  console.log('[STEP 3] Comparing Independent Calculations against Dashboard API:');
  console.log(`  1. Total Invoiced Match: ${dashboardInvoicedDiff < 0.01 ? '🟢 PASS' : '❌ FAIL'}`);
  console.log(`  2. Total Received Match: ${dashboardReceivedDiff < 0.01 ? '🟢 PASS' : '❌ FAIL'}`);
  console.log(`  3. Outstanding Match: ${dashboardOutstandingDiff < 0.01 ? '🟢 PASS' : '❌ FAIL'}`);
  console.log(`  4. Formula Balance Check (Outstanding == Invoiced - Received): ${formulaDiff < 0.01 ? '🟢 PASS' : '❌ FAIL'}\n`);

  // 5. Fetch Spare Parts Orders and calculate independent sums
  console.log('[STEP 4] Performing Independent Spare Parts Calculations...');
  const spoRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/admin/parts-orders',
    method: 'GET',
    headers: authHeaders,
  });

  const orders = Array.isArray(spoRes.body) ? spoRes.body : spoRes.body.items || [];
  let partsTotal = 0;
  let partsReceived = 0;
  let partsBalance = 0;

  orders.forEach((o) => {
    partsTotal += Number(o.totalAmount);
    partsReceived += Number(o.amountReceived);
    partsBalance += Number(o.balanceDue);
  });

  console.log('  • Independent SUM(SparePartsOrder.TotalAmount) =', partsTotal, 'AED');
  console.log('  • Independent SUM(SparePartsOrder.AmountReceived) =', partsReceived, 'AED');
  console.log('  • Independent SUM(SparePartsOrder.BalanceDue) =', partsBalance, 'AED');
  console.log('  • Formula Check (Ordered - Received) =', partsTotal - partsReceived, 'AED\n');

  const partsOrderedDiff = Math.abs(dashboard.totalPartsOrderedAed - partsTotal);
  const partsReceivedDiff = Math.abs(dashboard.totalPartsReceivedAed - partsReceived);
  const partsOutstandingDiff = Math.abs(dashboard.totalPartsOutstandingAed - partsBalance);

  console.log('[STEP 5] Spare Parts Dashboard Match:');
  console.log(`  1. Parts Ordered Match: ${partsOrderedDiff < 0.01 ? '🟢 PASS' : '❌ FAIL'}`);
  console.log(`  2. Parts Received Match: ${partsReceivedDiff < 0.01 ? '🟢 PASS' : '❌ FAIL'}`);
  console.log(`  3. Parts Outstanding Match: ${partsOutstandingDiff < 0.01 ? '🟢 PASS' : '❌ FAIL'}\n`);

  if (
    formulaDiff < 0.01 &&
    dashboardInvoicedDiff < 0.01 &&
    dashboardReceivedDiff < 0.01 &&
    dashboardOutstandingDiff < 0.01 &&
    partsOrderedDiff < 0.01 &&
    partsReceivedDiff < 0.01 &&
    partsOutstandingDiff < 0.01
  ) {
    console.log('============================================================');
    console.log('🟢 FINANCIAL CONSISTENCY AUDIT 100% SUCCESSFUL!');
    console.log('============================================================');
  } else {
    console.error('❌ FINANCIAL CONSISTENCY AUDIT FAILED!');
    process.exit(1);
  }
}

runFinancialConsistencyAudit().catch(console.error);
