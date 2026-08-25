/**
 * MAGNAVOLT LLC-SPC UAE — End-to-End Service Workflow Lifecycle & Role Verification Suite
 * ======================================================================================
 * Tests all 12 authoritative canonical scenarios:
 * 
 * Case 1:  Scenario 1 — Newly Created Unassigned Request (SR-2026-0001)
 * Case 2:  Scenario 2 — Assigned Request Inspection Required (SR-2026-0002)
 * Case 3:  Scenario 3 — Diagnostics / Work In Progress (SR-2026-0003)
 * Case 4:  Scenario 4 — One Active Technician-Created Quotation (SR-2026-0004 → QT-2026-0001)
 * Case 5:  Scenario 5 — One Quotation Family with Revisions (SR-2026-0005 → QT-2026-0002 [R0] → R1 → R2 [Active])
 * Case 6:  Scenario 6 — Approved Quotation / Repair In Progress (SR-2026-0006 → QT-2026-0003 [Approved])
 * Case 7:  Scenario 7 — Admin Override Quotation (SR-2026-0007 → QT-2026-0004)
 * Case 8:  Scenario 8 — Completed Job Awaiting Final Invoice (SR-2026-0008 → QT-2026-0005)
 * Case 9:  Scenario 9 — Technician-Created Invoice Paid in Full (SR-2026-0009 → QT-2026-0006 → INV-2026-0001)
 * Case 10: Scenario 10 — Technician-Created Invoice Unpaid on Terms (SR-2026-0010 → QT-2026-0007 → INV-2026-0002)
 * Case 11: Scenario 11 — Admin-Created Invoice via Admin Override (SR-2026-0011 → QT-2026-0008 → INV-2026-0003)
 * Case 12: Scenario 12 — Standalone Commercial Proposal Independence (CQ-2026-0017)
 * Case 13: Premature & Duplicate Invariant Guards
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

async function runSuite() {
  console.log('='.repeat(80));
  console.log('MAGNAVOLT 12-SCENARIO SERVICE WORKFLOW & ROLE INTEGRITY AUDIT SUITE');
  console.log('='.repeat(80));

  // Step 0: Authentication
  const adminLogin = await request('/auth/login', 'POST', { username: 'admin', password: 'admin123' });
  assert(adminLogin.status === 200 && adminLogin.body.token, 'Admin authentication successful');
  const adminToken = adminLogin.body.token;

  const techLogin = await request('/auth/login', 'POST', { username: 'tech.ahmed', password: 'admin123' });
  assert(techLogin.status === 200 && techLogin.body.token, 'Technician authentication successful');

  // Fetch all Service Requests, Quotations, and Invoices
  const srRes = await request('/servicerequests?pageSize=100', 'GET', null, adminToken);
  const srs = Array.isArray(srRes.body) ? srRes.body : (srRes.body?.items || []);
  assert(srRes.status === 200 && srs.length > 0, `Fetched service requests list (${srs.length} items)`);

  const qRes = await request('/quotations?pageSize=100', 'GET', null, adminToken);
  const quotes = Array.isArray(qRes.body) ? qRes.body : (qRes.body?.items || []);
  assert(qRes.status === 200 && quotes.length > 0, `Fetched quotations list (${quotes.length} items)`);

  const invRes = await request('/invoices?pageSize=100', 'GET', null, adminToken);
  const invoices = Array.isArray(invRes.body) ? invRes.body : (invRes.body?.items || []);
  assert(invRes.status === 200 && invoices.length > 0, `Fetched invoices list (${invoices.length} items)`);

  // -------------------------------------------------------------
  // TEST CASE 1: Scenario 1 — Unassigned Request (SR-2026-0001)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 1: Scenario 1 — Unassigned Request (SR-2026-0001) ---');
  const sr1 = srs.find((s) => s.referenceCode === 'SR-2026-0001');
  assert(sr1 !== undefined, 'Found SR-2026-0001 in service requests ledger');
  assert(sr1.assignedStaffMemberId === null || sr1.assignedStaffMemberId === undefined, 'Technician is explicitly UNASSIGNED (null)');
  assert(!sr1.assignedStaffName, 'Technician name is empty/unassigned');
  assert(sr1.status === 'PendingReview' || sr1.status === 1, `Status is PendingReview / Awaiting Technician (actual: ${sr1.status})`);
  assert(!sr1.hasQuotation && !sr1.primaryQuotationId, 'Quotation is NOT created on unassigned ticket');
  assert(!sr1.hasInvoice && !sr1.primaryInvoiceId, 'Invoice is NOT created on unassigned ticket');

  // -------------------------------------------------------------
  // TEST CASE 2: Scenario 2 — Assigned Request Inspection Required (SR-2026-0002)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 2: Scenario 2 — Assigned Request Inspection Required (SR-2026-0002) ---');
  const sr2 = srs.find((s) => s.referenceCode === 'SR-2026-0002');
  assert(sr2 !== undefined, 'Found SR-2026-0002 in service requests ledger');
  assert(sr2.assignedStaffMemberId === 1, 'Assigned Staff ID is 1 (Ahmed Rahman)');
  assert(sr2.assignedStaffName === 'Ahmed Rahman', 'Assigned Technician name is Ahmed Rahman');
  assert(sr2.status === 'InspectionRequired' || sr2.status === 2, `Status is InspectionRequired (actual: ${sr2.status})`);
  assert(!sr2.hasQuotation && !sr2.primaryQuotationId, 'Quotation is NOT yet created');
  assert(!sr2.hasInvoice && !sr2.primaryInvoiceId, 'Invoice is NOT created');

  // -------------------------------------------------------------
  // TEST CASE 3: Scenario 3 — Diagnostics / Work In Progress (SR-2026-0003)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 3: Scenario 3 — Work In Progress with Diagnosis (SR-2026-0003) ---');
  const sr3 = srs.find((s) => s.referenceCode === 'SR-2026-0003');
  assert(sr3 !== undefined, 'Found SR-2026-0003 in service requests ledger');
  assert(sr3.assignedStaffMemberId === 1, 'Assigned Staff ID is 1 (Ahmed Rahman)');
  assert(sr3.status === 'InProgress' || sr3.status === 4, `Status is InProgress (actual: ${sr3.status})`);
  assert(Boolean(sr3.diagnosticFindings), 'Diagnostic findings recorded on ticket');
  assert(!sr3.hasQuotation && !sr3.primaryQuotationId, 'Quotation is NOT yet created (in diagnostic phase)');

  // -------------------------------------------------------------
  // TEST CASE 4: Scenario 4 — One Active Technician-Created Quotation (SR-2026-0004 → QT-2026-0001)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 4: Scenario 4 — One Active Technician Quotation (SR-2026-0004 → QT-2026-0001) ---');
  const sr4 = srs.find((s) => s.referenceCode === 'SR-2026-0004');
  assert(sr4 !== undefined, 'Found SR-2026-0004 in service requests ledger');
  assert(sr4.assignedStaffName === 'Ahmed Rahman', 'Assigned Technician is Ahmed Rahman');
  assert(sr4.status === 'Quoted' || sr4.status === 3, `Status is Quoted (actual: ${sr4.status})`);

  const q1 = quotes.find((q) => q.quotationNumber === 'QT-2026-0001');
  assert(q1 !== undefined, 'Found QT-2026-0001 in quotations ledger');
  assert(q1.createdByName === 'Ahmed Rahman', `Document Creator is actual technician 'Ahmed Rahman' (actual: ${q1.createdByName})`);
  assert(q1.preparedByStaffRole === 'Senior Technician — Steam Systems', `Prepared By Role is authentic staff expertise (actual: ${q1.preparedByStaffRole})`);
  assert(q1.leadEngineerName === 'Ahmed Rahman', `Lead Specialist is assigned technician 'Ahmed Rahman' (actual: ${q1.leadEngineerName})`);
  assert(q1.signatoryName === 'Mohammed Al-Amri', `Management Signatory is 'Mohammed Al-Amri' (actual: ${q1.signatoryName})`);
  assert(q1.isAdminOverride === false, 'IsAdminOverride is FALSE for technician-created quotation');

  // -------------------------------------------------------------
  // TEST CASE 5: Scenario 5 — One Quotation Family with Revisions (SR-2026-0005 → QT-2026-0002)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 5: Scenario 5 — One Quotation Family with Revisions (SR-2026-0005) ---');
  const sr5 = srs.find((s) => s.referenceCode === 'SR-2026-0005');
  assert(sr5 !== undefined, 'Found SR-2026-0005 in service requests ledger');

  const sr5Quotes = quotes.filter((q) => q.serviceRequestId === sr5.id);
  assert(sr5Quotes.length === 3, `Found exactly 3 revisions in QT-2026-0002 family (actual: ${sr5Quotes.length})`);

  const q2_rev0 = sr5Quotes.find((q) => q.quotationNumber === 'QT-2026-0002');
  const q2_rev1 = sr5Quotes.find((q) => q.quotationNumber === 'QT-2026-0002-R1');
  const q2_rev2 = sr5Quotes.find((q) => q.quotationNumber === 'QT-2026-0002-R2');

  assert(q2_rev0 !== undefined, 'Original QT-2026-0002 exists');
  assert(q2_rev0.status === 'Revised' || String(q2_rev0.status) === '5', 'Original QT-2026-0002 status is Revised / Superseded');

  assert(q2_rev1 !== undefined, 'Revision QT-2026-0002-R1 exists');
  assert(q2_rev1.status === 'Revised' || String(q2_rev1.status) === '5', 'Revision QT-2026-0002-R1 status is Revised / Superseded');

  assert(q2_rev2 !== undefined, 'Revision QT-2026-0002-R2 exists');
  assert(q2_rev2.status === 'Draft' || String(q2_rev2.status) === '1', 'Revision QT-2026-0002-R2 status is Draft / ACTIVE');

  const sr5ActiveQuotes = sr5Quotes.filter((q) => q.status !== 'Revised' && String(q.status) !== '5' && q.status !== 'Rejected');
  assert(sr5ActiveQuotes.length === 1, `Exactly ONE active quotation in family (actual: ${sr5ActiveQuotes.length})`);
  assert(sr5ActiveQuotes[0].quotationNumber === 'QT-2026-0002-R2', 'Active quotation is latest revision QT-2026-0002-R2');

  // -------------------------------------------------------------
  // TEST CASE 6: Scenario 6 — Approved Quotation / InProgress (SR-2026-0006 → QT-2026-0003)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 6: Scenario 6 — Approved Quotation / Repair In Progress (SR-2026-0006) ---');
  const sr6 = srs.find((s) => s.referenceCode === 'SR-2026-0006');
  assert(sr6 !== undefined, 'Found SR-2026-0006 in ledger');
  assert(sr6.status === 'InProgress' || sr6.status === 4, `Service Request status is InProgress (actual: ${sr6.status})`);
  const q3 = quotes.find((q) => q.quotationNumber === 'QT-2026-0003');
  assert(q3 !== undefined, 'Found QT-2026-0003 in ledger');
  assert(q3.status === 'Approved' || String(q3.status) === '3', `Quotation status is Approved (actual: ${q3.status})`);

  // -------------------------------------------------------------
  // TEST CASE 7: Scenario 7 — Admin Override Quotation (SR-2026-0007 → QT-2026-0004)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 7: Scenario 7 — Admin Override Quotation (SR-2026-0007) ---');
  const sr7 = srs.find((s) => s.referenceCode === 'SR-2026-0007');
  assert(sr7 !== undefined, 'Found SR-2026-0007 in ledger');
  const q4 = quotes.find((q) => q.quotationNumber === 'QT-2026-0004');
  assert(q4 !== undefined, 'Found QT-2026-0004 in quotations ledger');
  assert(q4.createdByName === 'admin', `Quotation Creator is 'admin' (actual: ${q4.createdByName})`);
  assert(q4.preparedByStaffRole === 'Administrator', `Quotation Prepared By Role is 'Administrator' (actual: ${q4.preparedByStaffRole})`);

  // -------------------------------------------------------------
  // TEST CASE 8: Scenario 8 — Completed Job Awaiting Final Invoice (SR-2026-0008)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 8: Scenario 8 — Completed Job Awaiting Invoice (SR-2026-0008) ---');
  const sr8 = srs.find((s) => s.referenceCode === 'SR-2026-0008');
  assert(sr8 !== undefined, 'Found SR-2026-0008 in ledger');
  assert(sr8.status === 'Completed' || sr8.status === 6, `Service Request status is Completed (actual: ${sr8.status})`);
  const invOnSr8 = invoices.find((i) => i.serviceRequestId === sr8.id);
  assert(!invOnSr8, 'Zero invoices on SR-2026-0008 (awaiting invoice generation)');

  // -------------------------------------------------------------
  // TEST CASE 9: Scenario 9 — Tech Final Invoice Paid in Full (SR-2026-0009 → INV-2026-0001)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 9: Scenario 9 — Tech Final Invoice Paid in Full (SR-2026-0009) ---');
  const sr9 = srs.find((s) => s.referenceCode === 'SR-2026-0009');
  assert(sr9 !== undefined, 'Found SR-2026-0009 in ledger');
  const inv1 = invoices.find((i) => i.invoiceNumber === 'INV-2026-0001');
  assert(inv1 !== undefined, 'Found INV-2026-0001 in invoices ledger');
  assert(inv1.createdByName === 'Ahmed Rahman', `Invoice Creator is authentic technician 'Ahmed Rahman' (actual: ${inv1.createdByName})`);
  assert(inv1.status === 'Paid' || inv1.status === 3, `Invoice status is Paid (actual: ${inv1.status})`);
  assert(inv1.balanceDueAed === 0.0, `Balance due is AED 0.00 (actual: ${inv1.balanceDueAed})`);

  // -------------------------------------------------------------
  // TEST CASE 10: Scenario 10 — Tech Invoice Unpaid on Terms (SR-2026-0010 → INV-2026-0002)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 10: Scenario 10 — Tech Invoice Unpaid on Terms (SR-2026-0010) ---');
  const sr10 = srs.find((s) => s.referenceCode === 'SR-2026-0010');
  assert(sr10 !== undefined, 'Found SR-2026-0010 in ledger');
  const inv2 = invoices.find((i) => i.invoiceNumber === 'INV-2026-0002');
  assert(inv2 !== undefined, 'Found INV-2026-0002 in invoices ledger');
  assert(inv2.status === 'Issued' || inv2.status === 1, `Invoice status is Issued / Unpaid (actual: ${inv2.status})`);
  assert(inv2.paymentTerms === 'Net 30 Days', `Payment terms match explicitly selected 'Net 30 Days' (actual: ${inv2.paymentTerms})`);
  assert(inv2.balanceDueAed === 892.50, `Balance due is full grand total AED 892.50 (actual: ${inv2.balanceDueAed})`);

  // -------------------------------------------------------------
  // TEST CASE 11: Scenario 11 — Admin Override Paid Invoice (SR-2026-0011 → INV-2026-0003)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 11: Scenario 11 — Admin Override Paid Invoice (SR-2026-0011) ---');
  const sr11 = srs.find((s) => s.referenceCode === 'SR-2026-0011');
  assert(sr11 !== undefined, 'Found SR-2026-0011 in ledger');
  const inv3 = invoices.find((i) => i.invoiceNumber === 'INV-2026-0003');
  assert(inv3 !== undefined, 'Found INV-2026-0003 in invoices ledger');
  assert(inv3.createdByName === 'admin', `Invoice Creator is 'admin' (actual: ${inv3.createdByName})`);
  assert(inv3.status === 'Paid' || inv3.status === 3, `Invoice status is Paid (actual: ${inv3.status})`);
  assert(inv3.balanceDueAed === 0.0, `Balance due is AED 0.00 (actual: ${inv3.balanceDueAed})`);

  // -------------------------------------------------------------
  // TEST CASE 12: Scenario 12 — Standalone Commercial Proposal (CQ-2026-0017)
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 12: Scenario 12 — Standalone Commercial Proposal (CQ-2026-0017) ---');
  const cq17 = quotes.find((q) => q.quotationNumber === 'CQ-2026-0017');
  assert(cq17 !== undefined, 'Found standalone commercial proposal CQ-2026-0017');
  assert(cq17.quotationType === 'Commercial' || cq17.quotationType === 2, `Quotation type is Commercial (actual: ${cq17.quotationType})`);
  assert(cq17.serviceRequestId === null || cq17.serviceRequestId === undefined, 'Commercial quotation has NO serviceRequestId');
  assert(cq17.customerName === 'AL SARAB LAUNDRY', `Customer name is AL SARAB LAUNDRY (actual: ${cq17.customerName})`);
  assert(cq17.createdByName === 'admin', `Created By is 'admin' (actual: ${cq17.createdByName})`);

  // -------------------------------------------------------------
  // TEST CASE 13: Premature & Duplicate Invariants
  // -------------------------------------------------------------
  console.log('\n--- TEST CASE 13: Premature & Duplicate Invariants ---');
  const invOnSr1 = invoices.find((i) => i.serviceRequestId === sr1.id);
  const invOnSr2 = invoices.find((i) => i.serviceRequestId === sr2.id);
  const invOnSr3 = invoices.find((i) => i.serviceRequestId === sr3.id);
  const invOnSr4 = invoices.find((i) => i.serviceRequestId === sr4.id);
  const invOnSr5 = invoices.find((i) => i.serviceRequestId === sr5.id);
  const invOnSr6 = invoices.find((i) => i.serviceRequestId === sr6.id);
  const invOnSr7 = invoices.find((i) => i.serviceRequestId === sr7.id);
  assert(!invOnSr1, 'Zero premature invoice on SR-2026-0001 (unassigned)');
  assert(!invOnSr2, 'Zero premature invoice on SR-2026-0002 (inspection required)');
  assert(!invOnSr3, 'Zero premature invoice on SR-2026-0003 (in-progress)');
  assert(!invOnSr4, 'Zero premature invoice on SR-2026-0004 (quoted)');
  assert(!invOnSr5, 'Zero premature invoice on SR-2026-0005 (revisions in-progress)');
  assert(!invOnSr6, 'Zero premature invoice on SR-2026-0006 (repair in progress)');
  assert(!invOnSr7, 'Zero premature invoice on SR-2026-0007 (quoted)');

  // -------------------------------------------------------------
  // QuestPDF Generation Verification for All Documents
  // -------------------------------------------------------------
  console.log('\n--- QuestPDF Binary Generation Verification ---');
  const pdfCq = await request(`/quotations/${cq17.id}/pdf`, 'GET', null, adminToken);
  assert(pdfCq.status === 200, `CQ-2026-0017 PDF returned HTTP 200`);
  assert(pdfCq.length > 50000, `CQ-2026-0017 PDF binary size is ${pdfCq.length} bytes (>50KB)`);

  const pdfQ1 = await request(`/quotations/${q1.id}/pdf`, 'GET', null, adminToken);
  assert(pdfQ1.status === 200, `QT-2026-0001 (Tech) PDF returned HTTP 200`);
  assert(pdfQ1.length > 50000, `QT-2026-0001 PDF binary size is ${pdfQ1.length} bytes (>50KB)`);

  const pdfQ2_rev2 = await request(`/quotations/${q2_rev2.id}/pdf`, 'GET', null, adminToken);
  assert(pdfQ2_rev2.status === 200, `QT-2026-0002-R2 (Active Rev) PDF returned HTTP 200`);
  assert(pdfQ2_rev2.length > 50000, `QT-2026-0002-R2 PDF binary size is ${pdfQ2_rev2.length} bytes (>50KB)`);

  const pdfInv1 = await request(`/invoices/${inv1.id}/pdf`, 'GET', null, adminToken);
  assert(pdfInv1.status === 200, `INV-2026-0001 (Tech) PDF returned HTTP 200`);
  assert(pdfInv1.length > 50000, `INV-2026-0001 PDF binary size is ${pdfInv1.length} bytes (>50KB)`);

  const pdfInv2 = await request(`/invoices/${inv2.id}/pdf`, 'GET', null, adminToken);
  assert(pdfInv2.status === 200, `INV-2026-0002 (Tech Terms) PDF returned HTTP 200`);
  assert(pdfInv2.length > 50000, `INV-2026-0002 PDF binary size is ${pdfInv2.length} bytes (>50KB)`);

  const pdfInv3 = await request(`/invoices/${inv3.id}/pdf`, 'GET', null, adminToken);
  assert(pdfInv3.status === 200, `INV-2026-0003 (Admin) PDF returned HTTP 200`);
  assert(pdfInv3.length > 50000, `INV-2026-0003 PDF binary size is ${pdfInv3.length} bytes (>50KB)`);

  // -------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------
  console.log('\n' + '='.repeat(80));
  console.log(`TOTAL AUDIT ASSERTIONS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('='.repeat(80));

  if (failed > 0) {
    process.exit(1);
  }
}

runSuite().catch((err) => {
  console.error('Fatal error during suite execution:', err);
  process.exit(1);
});
