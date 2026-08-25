/**
 * MAGNAVOLT LLC-SPC UAE — Unsupported Terms & Boilerplate Purge Verification
 * =========================================================================
 * Confirms that zero unsupported boilerplates (Net 30, 90 Days warranty)
 * are injected by default, and verifies PDF binary generation for all document types.
 */

import http from 'http';

const API_BASE = 'http://localhost:5042/api';

function request(endpoint, method = 'GET', data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${API_BASE}${endpoint}`);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const body = data ? JSON.stringify(data) : null;
    const req = http.request(
      url,
      { method, headers },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const buffer = Buffer.concat(chunks);
          const contentType = res.headers['content-type'] || '';
          if (contentType.includes('application/json')) {
            try {
              resolve({ status: res.statusCode, body: JSON.parse(buffer.toString('utf-8')) });
            } catch {
              resolve({ status: res.statusCode, raw: buffer.toString('utf-8') });
            }
          } else {
            resolve({ status: res.statusCode, buffer, length: buffer.length, contentType });
          }
        });
      }
    );

    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passed++;
  } else {
    console.error(`  [FAIL] ${message}`);
    failed++;
  }
}

async function runTermsAuditVerification() {
  console.log('=== MAGNAVOLT UNSUPPORTED TERMS & BOILERPLATE AUDIT VERIFICATION ===\n');

  // 1. Authenticate Admin
  const adminLogin = await request('/auth/login', 'POST', { username: 'admin', password: 'admin123' });
  assert(adminLogin.status === 200 && adminLogin.body.token, 'Admin authenticated successfully');
  const token = adminLogin.body.token;

  // 2. Fetch live quotes and invoices
  const quotesRes = await request('/quotations?pageSize=100', 'GET', null, token);
  const quotes = quotesRes.body;
  const invRes = await request('/invoices?pageSize=100', 'GET', null, token);
  const invoices = invRes.body;

  const cq17 = quotes.find((q) => q.quotationNumber === 'CQ-2026-0017');
  const q1 = quotes.find((q) => q.quotationNumber === 'QT-2026-0001');
  const q2 = quotes.find((q) => q.quotationNumber === 'QT-2026-0002');
  const inv1 = invoices.find((i) => i.invoiceNumber === 'INV-2026-0001');
  const inv2 = invoices.find((i) => i.invoiceNumber === 'INV-2026-0002');

  // --- 1. Commercial Quotation (CQ-2026-0017) ---
  console.log(`\n--- 1. Commercial Quotation (CQ-2026-0017 / ID: ${cq17?.id}) ---`);
  assert(cq17 && (cq17.quotationType === 'Commercial' || cq17.quotationType === 2), 'Quotation Type is Commercial (2)');
  assert(cq17 && cq17.createdByName === 'admin', "Creator is 'admin'");
  assert(cq17 && cq17.preparedByStaffRole === 'Administrator', "Prepared By Role is 'Administrator'");
  assert(cq17 && cq17.leadEngineerName === '', 'Zero assigned specialist on standalone commercial proposal');

  // --- 1b. Create New Commercial Quotation Without Specifying Terms ---
  console.log('\n--- 1b. Create New Commercial Quotation Without Specifying Terms ---');
  const newCommPayload = {
    customerName: 'Audit Test Commercial Entity',
    projectName: 'Purge Verification Project',
    items: [
      { itemName: 'Test Machine', itemDescription: 'Audit test description', quantity: 1, unitPriceAed: 5000.0 }
    ]
  };
  const newCommRes = await request('/quotations/commercial', 'POST', newCommPayload, token);
  assert(newCommRes.status === 201, `Commercial Quotation created successfully (HTTP ${newCommRes.status}, ID: ${newCommRes.body?.id})`);
  assert(!newCommRes.body?.paymentTerms, `Newly created quote has 0 injected payment terms (actual: '${newCommRes.body?.paymentTerms || ''}')`);
  assert(newCommRes.body?.warrantyDuration === 0, `Newly created quote has 0 injected warranty duration (actual: ${newCommRes.body?.warrantyDuration})`);
  assert(!newCommRes.body?.warrantyDescription, `Newly created quote has 0 injected warranty description (actual: '${newCommRes.body?.warrantyDescription || ''}')`);

  // --- 2. Service Quotation (QT-2026-0001) ---
  console.log(`\n--- 2. Service Quotation (QT-2026-0001 / ID: ${q1?.id}) ---`);
  assert(q1 && q1.createdByName === 'Ahmed Rahman', "Creator is 'Ahmed Rahman'");
  assert(q1 && q1.preparedByStaffRole === 'Senior Technician — Steam Systems', 'Prepared By Role is authentic staff expertise');
  assert(q1 && q1.leadEngineerName === 'Ahmed Rahman', "Assigned Specialist is 'Ahmed Rahman'");

  // --- 3. Service Quotation Unassigned Admin Override (QT-2026-0002) ---
  console.log(`\n--- 3. Service Quotation Unassigned Admin Override (QT-2026-0002 / ID: ${q2?.id}) ---`);
  assert(q2 && q2.createdByName === 'admin', "Creator is 'admin'");
  assert(q2 && q2.preparedByStaffRole === 'Administrator', "Prepared By Role is 'Administrator'");
  assert(q2 && q2.leadEngineerName === 'Unassigned', "Assigned Specialist is explicitly 'Unassigned'");

  // --- 4. Tax Invoice (INV-2026-0001) ---
  console.log(`\n--- 4. Tax Invoice (INV-2026-0001 / ID: ${inv1?.id}) ---`);
  assert(inv1 && inv1.invoiceNumber === 'INV-2026-0001', "Invoice number is 'INV-2026-0001'");
  assert(inv1 && inv1.createdByName === 'Ahmed Rahman', "Creator is 'Ahmed Rahman'");
  assert(inv1 && inv1.preparedByStaffRole === 'Senior Technician — Steam Systems', "Prepared By Role is 'Senior Technician — Steam Systems'");
  assert(inv1 && inv1.totalAmountAed > 0, `Total Amount AED is positive (${inv1?.totalAmountAed})`);

  // --- 5. Admin Tax Invoice (INV-2026-0002) ---
  console.log(`\n--- 5. Admin Tax Invoice (INV-2026-0002 / ID: ${inv2?.id}) ---`);
  assert(inv2 && inv2.createdByName === 'admin', "Creator is 'admin'");
  assert(inv2 && inv2.preparedByStaffRole === 'Administrator', "Prepared By Role is 'Administrator'");
  assert(inv2 && inv2.totalAmountAed > 0, `Invoice Total is positive (${inv2?.totalAmountAed})`);

  // --- 6. QuestPDF Binary Generation Verification ---
  console.log('\n--- 6. QuestPDF Binary Generation Verification ---');
  const pdf1 = await request(`/quotations/${cq17.id}/pdf`, 'GET', null, token);
  assert(pdf1.status === 200, 'Commercial Quotation CQ-2026-0017 HTTP status 200');
  assert(pdf1.length > 50000, `Commercial Quotation CQ-2026-0017 binary size ${pdf1.length} bytes (>50KB)`);

  const pdf2 = await request(`/quotations/${q1.id}/pdf`, 'GET', null, token);
  assert(pdf2.status === 200, 'Service Quotation QT-2026-0001 HTTP status 200');
  assert(pdf2.length > 50000, `Service Quotation QT-2026-0001 binary size ${pdf2.length} bytes (>50KB)`);

  const pdf3 = await request(`/quotations/${q2.id}/pdf`, 'GET', null, token);
  assert(pdf3.status === 200, 'Service Quotation Unassigned QT-2026-0002 HTTP status 200');
  assert(pdf3.length > 50000, `Service Quotation Unassigned QT-2026-0002 binary size ${pdf3.length} bytes (>50KB)`);

  const pdf4 = await request(`/invoices/${inv1.id}/pdf`, 'GET', null, token);
  assert(pdf4.status === 200, 'Standard Tax Invoice INV-2026-0001 HTTP status 200');
  assert(pdf4.length > 50000, `Standard Tax Invoice INV-2026-0001 binary size ${pdf4.length} bytes (>50KB)`);

  const pdf5 = await request(`/invoices/${inv2.id}/pdf`, 'GET', null, token);
  assert(pdf5.status === 200, 'Admin Tax Invoice INV-2026-0002 HTTP status 200');
  assert(pdf5.length > 50000, `Admin Tax Invoice INV-2026-0002 binary size ${pdf5.length} bytes (>50KB)`);

  console.log(`\n========================================`);
  console.log(`TOTAL AUDIT ASSERTIONS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTermsAuditVerification().catch((err) => {
  console.error(err);
  process.exit(1);
});
