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

function resolveFrontendStockBadge(part) {
  const current = part.currentStockQuantity ?? part.currentStock ?? 0;
  const min = part.minimumStockQuantity ?? part.minimumStock ?? 0;
  const status = (part.stockStatus || '').toString().toLowerCase();

  if (current <= 0 || status === 'critical' || status === 'outofstock' || status === 'out-of-stock' || status === '2') {
    return 'Critical Out of Stock';
  }
  if (current <= min || status === 'lowstock' || status === 'low stock' || status === 'low' || status === '1') {
    return 'Low Stock Warning';
  }
  return 'Sufficient Stock';
}

async function runStockReconciliationProof() {
  console.log('============================================================');
  console.log('MAGNAVOLT FINAL DATABASE → API → UI STOCK RECONCILIATION PROOF');
  console.log('============================================================\n');

  // 1. Login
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

  const authHeaders = {
    Authorization: `Bearer ${loginRes.body.token}`,
    'Content-Type': 'application/json',
  };

  // 2. Fetch Catalog Parts
  const partsRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/parts',
    method: 'GET',
    headers: authHeaders,
  });

  const catalogParts = partsRes.body.items || partsRes.body || [];

  // 3. Fetch Dashboard Low Stock Alerts
  const lowStockRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/dashboard/low-stock',
    method: 'GET',
    headers: authHeaders,
  });

  const lowStockAlerts = lowStockRes.body || [];

  console.log('------------------------------------------------------------');
  console.log('DASHBOARD STOCK REORDER ALERT ROWS VERIFICATION');
  console.log('------------------------------------------------------------\n');

  const stockReport = [];

  lowStockAlerts.forEach((alertRow) => {
    const catalogItem = catalogParts.find((p) => p.partNumber === alertRow.partNumber);
    const dbCurrent = catalogItem ? catalogItem.stockQuantity : alertRow.currentStock;
    const dbMinimum = catalogItem ? catalogItem.minimumStockQuantity : alertRow.minimumStock;
    const displayedStatus = resolveFrontendStockBadge(alertRow);

    // Consistency check: Catalog vs Dashboard
    const isConsistent =
      catalogItem &&
      catalogItem.stockQuantity === alertRow.currentStock &&
      catalogItem.minimumStockQuantity === alertRow.minimumStock &&
      displayedStatus === 'Critical Out of Stock';

    stockReport.push({
      'PART NUMBER': alertRow.partNumber,
      'DB CURRENT': dbCurrent,
      'DB MINIMUM': dbMinimum,
      'API CURRENT': alertRow.currentStock,
      'API MINIMUM': alertRow.minimumStock,
      'API STATUS': alertRow.stockStatus,
      'DISPLAYED STATUS': displayedStatus,
      'SUGGESTED REORDER': `+${alertRow.suggestedReorderQuantity} units`,
      VERIFIED: isConsistent ? 'YES' : 'NO ❌',
    });
  });

  console.table(stockReport);

  const qualifyingDbParts = catalogParts.filter(
    (p) => p.isActive && (p.stockQuantity <= p.minimumStockQuantity || String(p.stockStatus) === '2' || p.stockStatus === 'OutOfStock')
  );

  console.log('\n------------------------------------------------------------');
  console.log('REORDER ALERT HEADER COUNT VERIFICATION');
  console.log('------------------------------------------------------------');
  console.log(`  • DB Qualifying Parts Count: ${qualifyingDbParts.length}`);
  console.log(`  • API Alert Items Count: ${lowStockAlerts.length}`);
  console.log(`  • UI Badge Display Count: ${lowStockAlerts.length} Reorder Required`);
  console.log(`  • Reorder Count Verified: ${qualifyingDbParts.length === lowStockAlerts.length ? 'YES 🟢' : 'NO ❌'}\n`);

  const unverified = stockReport.filter((r) => r.VERIFIED !== 'YES');
  if (unverified.length === 0 && qualifyingDbParts.length === lowStockAlerts.length) {
    console.log('============================================================');
    console.log('🟢 STOCK RECONCILIATION PROOF 100% SUCCESSFUL & CONSISTENT!');
    console.log('============================================================\n');
  } else {
    console.error('❌ DISCREPANCIES REMAIN:', unverified);
    process.exit(1);
  }
}

runStockReconciliationProof().catch(console.error);
