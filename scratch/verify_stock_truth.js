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

async function runStockAudit() {
  console.log('============================================================');
  console.log('MAGNAVOLT CRITICAL SPARE PARTS STOCK DATA CONSISTENCY AUDIT');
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

  const authHeaders = {
    Authorization: `Bearer ${loginRes.body.token}`,
    'Content-Type': 'application/json',
  };

  // 2. Fetch Catalog Parts API
  const partsRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/parts',
    method: 'GET',
    headers: authHeaders,
  });

  const catalogParts = partsRes.body.items || partsRes.body || [];

  // 3. Fetch Dashboard Low Stock API
  const lowStockRes = await request({
    hostname: 'localhost',
    port: 5042,
    path: '/api/dashboard/low-stock',
    method: 'GET',
    headers: authHeaders,
  });

  const lowStockAlerts = lowStockRes.body || [];

  console.log('[STEP 1] Inspecting Catalog Parts Data:');
  console.log(`  Total Active Parts in Catalog: ${catalogParts.length}`);

  const targetParts = ['PRT-GRB-005', 'PRT-JEN-012', 'ELX-SOL-220V', 'BCH-VALVE-12'];

  targetParts.forEach((pNum) => {
    const catalogItem = catalogParts.find((p) => p.partNumber === pNum);
    const dashboardItem = lowStockAlerts.find((p) => p.partNumber === pNum);

    console.log(`\n------------------------------------------------------------`);
    console.log(`PART NUMBER: ${pNum}`);
    if (catalogItem) {
      console.log(`  • Catalog Record: Name="${catalogItem.partName}", CurrentStock=${catalogItem.stockQuantity}, MinStock=${catalogItem.minimumStockQuantity}, StockStatus="${catalogItem.stockStatus}"`);
    } else {
      console.log(`  • Catalog Record: NOT FOUND IN CATALOG`);
    }

    if (dashboardItem) {
      console.log(`  • Dashboard Record: CurrentStock=${dashboardItem.currentStock}, MinStock=${dashboardItem.minimumStock}, StockStatus="${dashboardItem.stockStatus}", SuggestedReorder=${dashboardItem.suggestedReorderQuantity}`);
    } else {
      console.log(`  • Dashboard Record: NOT IN LOW STOCK ALERTS`);
    }
  });

  console.log('\n------------------------------------------------------------');
  console.log('[STEP 2] All Low Stock Alerts returned by Backend:');
  console.table(
    lowStockAlerts.map((a) => ({
      PartNumber: a.partNumber,
      PartName: a.partName,
      CurrentStock: a.currentStock,
      MinimumStock: a.minimumStock,
      StockStatus: a.stockStatus,
      SuggestedReorder: a.suggestedReorderQuantity,
    }))
  );
}

runStockAudit().catch(console.error);
