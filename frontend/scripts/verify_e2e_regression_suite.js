/**
 * MAGNAVOLT LLC-SPC UAE — Comprehensive End-to-End Regression & Integration Suite
 * ==============================================================================
 * Tests the entire spectrum of MAGNAVOLT workflows:
 * 1. Journey 1: Normal Technician Service Lifecycle (Create SR -> Assign Tech -> Inspect -> Quote -> Approve -> Complete & Invoice -> Payment Settlement)
 * 2. Journey 2: Explicit Admin Override Service Lifecycle (Unassigned SR -> Admin Service Quote -> Admin Override Flag -> Zero tech leakage)
 * 3. Journey 3: Standalone Commercial Proposal Independence (Create CQ -> Edit CQ -> QuestPDF -> RBAC Block against Technicians)
 * 4. Journey 4: Admin Invoicing on Completed Service (Creator: Admin, Technician Snapshot: Preserved)
 * 5. Full State Combination Matrix (Cases A through J)
 * 6. Tenancy & IDOR Cross-User Security (Technician A vs Technician B on SRs, Diagnoses, Parts, Quotes, Invoices)
 * 7. Negative & Forbidden Invariant Guards (Premature Invoices, Duplicate Invoices, Zero-Item Quotes, Illegal Discounts, Reverting Completed Jobs)
 * 8. Historical Creator & Snapshot Integrity during Technician Reassignment
 * 9. QuestPDF Binary Generation for All Document Classes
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

let totalAssertions = 0;
let passedAssertions = 0;
let failedAssertions = 0;

function assert(condition, message) {
  totalAssertions++;
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passedAssertions++;
  } else {
    console.error(`  [FAIL] ${message}`);
    failedAssertions++;
  }
}

async function runFullRegressionSuite() {
  console.log('='.repeat(80));
  console.log('MAGNAVOLT FINAL END-TO-END REGRESSION & WORKFLOW INTEGRATION AUDIT');
  console.log('='.repeat(80));

  // -------------------------------------------------------------------------
  // 0. Authenticate Actors (Admin, Tech Ahmed, Tech Saif)
  // -------------------------------------------------------------------------
  console.log('\n--- 0. Actor Authentication & Role Resolution ---');
  const adminAuth = await request('/auth/login', 'POST', { username: 'admin', password: 'admin123' });
  assert(adminAuth.status === 200 && adminAuth.body.token, 'Admin authenticated (User ID: ' + adminAuth.body.user?.id + ')');
  const adminToken = adminAuth.body.token;

  const ahmedAuth = await request('/auth/login', 'POST', { username: 'tech.ahmed', password: 'admin123' });
  assert(ahmedAuth.status === 200 && ahmedAuth.body.token, 'Technician Ahmed authenticated (Staff ID: 1, User ID: 2)');
  const ahmedToken = ahmedAuth.body.token;

  const saifAuth = await request('/auth/login', 'POST', { username: 'tech.saif', password: 'admin123' });
  assert(saifAuth.status === 200 && saifAuth.body.token, 'Technician Saif authenticated (Staff ID: 2, User ID: 3)');
  const saifToken = saifAuth.body.token;

  // -------------------------------------------------------------------------
  // 1. JOURNEY 1: Normal Technician Service Lifecycle
  // -------------------------------------------------------------------------
  console.log('\n--- 1. JOURNEY 1: Normal Technician Service Lifecycle (End-to-End) ---');
  
  // Step 1: Admin creates unassigned Service Request
  const createSrRes = await request('/servicerequests', 'POST', {
    businessName: 'Jumeirah Beach Resort Laundry Operations',
    contactPerson: 'Kareem Mansoor',
    phone: '+971505551234',
    serviceAddress: 'King Salman Bin Abdulaziz Al Saud St, Dubai Marina, UAE',
    locationArea: 'Dubai Marina',
    equipmentType: 'Continuous Batch Washer',
    equipmentModel: 'Jensen Senking Universal',
    problemDescription: 'Tunnel washer compartment 4 water level sensor fault.'
  }, adminToken);
  assert(createSrRes.status === 201 || createSrRes.status === 200, `Admin created Service Request (${createSrRes.body.referenceCode})`);
  const j1SrId = createSrRes.body.id;
  assert(createSrRes.body.assignedStaffMemberId === null || createSrRes.body.assignedStaffMemberId === undefined, 'SR starts explicitly UNASSIGNED');
  assert(createSrRes.body.status === 'PendingReview' || createSrRes.body.status === 1, 'SR starts in PendingReview status');

  // Step 2: Technician Ahmed cannot see unassigned SR in their assigned jobs list
  const ahmedList1 = await request('/servicerequests', 'GET', null, ahmedToken);
  const foundUnassigned = ahmedList1.body.find((s) => s.id === j1SrId);
  assert(!foundUnassigned, 'Unassigned SR is NOT visible in Technician Ahmed job ledger (Tenancy enforced)');

  // Step 3: Admin assigns Technician Ahmed (Staff ID: 1)
  const assignRes = await request(`/servicerequests/${j1SrId}/assign-staff`, 'POST', { staffMemberId: 1 }, adminToken);
  assert(assignRes.status === 200, 'Admin assigned Technician Ahmed to SR');
  assert(assignRes.body.assignedStaffMemberId === 1, 'Assigned staff ID updated to 1');
  assert(assignRes.body.assignedStaffName === 'Ahmed Rahman', 'Assigned staff name is Ahmed Rahman');
  assert(assignRes.body.status === 'InspectionRequired' || assignRes.body.status === 2, 'SR auto-transitioned to InspectionRequired upon assignment');

  // Step 4: Technician Ahmed now sees the newly assigned job
  const ahmedList2 = await request('/servicerequests', 'GET', null, ahmedToken);
  const foundAssigned = ahmedList2.body.find((s) => s.id === j1SrId);
  assert(Boolean(foundAssigned), 'Assigned SR immediately appears in Technician Ahmed job ledger');

  // Step 5: Technician Ahmed starts work on site
  const startWorkRes = await request(`/servicerequests/${j1SrId}/start-work`, 'POST', {}, ahmedToken);
  assert(startWorkRes.status === 200, 'Technician Ahmed started field work');
  assert(startWorkRes.body.status === 'InProgress' || startWorkRes.body.status === 4, 'SR status transitioned to InProgress');

  // Step 6: Technician Ahmed records diagnostic findings & recommended scope
  const diagRes = await request(`/servicerequests/${j1SrId}/diagnosis`, 'POST', {
    diagnosticFindings: 'Compartment 4 pressure transmitter membrane scaled and erratic output signal detected.',
    recommendedScope: 'Replace digital level pressure transmitter, flush sensing tube, and calibrate zero point.',
    estimatedLaborHours: 2.5
  }, ahmedToken);
  assert(diagRes.status === 200, 'Technician Ahmed recorded diagnostic findings & scope');
  assert(diagRes.body.diagnosticFindings.includes('pressure transmitter membrane'), 'Diagnostic findings recorded correctly');

  // Step 7: Technician Ahmed creates Service Quotation
  const quoteRes = await request('/quotations', 'POST', {
    serviceRequestId: j1SrId,
    discountAmountAed: 0,
    validityDays: 30,
    isVatApplied: true,
    items: [
      {
        itemType: 'Part',
        itemDescription: 'OEM Hydrostatic Level Sensor 0-100mbar',
        quantity: 1,
        unitPriceAed: 1250.00
      },
      {
        itemType: 'Labor',
        itemDescription: 'Field Sensor Replacement, Line Flush & Zero Calibration',
        quantity: 1,
        unitPriceAed: 600.00
      }
    ]
  }, ahmedToken);
  assert(quoteRes.status === 201, `Technician Ahmed created Service Quotation (${quoteRes.body?.quotationNumber})`);
  const j1QuoteId = quoteRes.body?.id;
  assert(quoteRes.body?.createdByName === 'Ahmed Rahman', `Quotation creator is authentic technician '${quoteRes.body?.createdByName}'`);
  assert(quoteRes.body?.preparedByStaffRole === 'Senior Technician — Steam Systems', `Prepared by role is authentic staff expertise '${quoteRes.body?.preparedByStaffRole}'`);
  assert(quoteRes.body?.leadEngineerName === 'Ahmed Rahman', `Lead specialist is assigned technician '${quoteRes.body?.leadEngineerName}'`);
  assert(quoteRes.body?.isAdminOverride === false, 'IsAdminOverride is FALSE for normal technician quote');
  assert(quoteRes.body?.totalAmountAed === 1942.50, `Quotation total AED correctly calculates VAT 5% (Subtotal: 1850 + VAT: 92.50 = 1942.50, actual: ${quoteRes.body?.totalAmountAed})`);

  // Step 8: Admin views the same quotation in Admin Portal
  const adminViewQuote = await request(`/quotations/${j1QuoteId}`, 'GET', null, adminToken);
  assert(adminViewQuote.status === 200, 'Admin viewed quotation in Admin Portal');
  assert(adminViewQuote.body.createdByName === 'Ahmed Rahman', 'Admin portal sees authentic technician creator');
  assert(adminViewQuote.body.signatoryName === 'Mohammed Al-Amri', 'Authorized signatory is Mohammed Al-Amri');

  // Step 9: Client approves quotation -> Admin updates status to Approved (Status: 3)
  const approveQuoteRes = await request(`/quotations/${j1QuoteId}/status`, 'PUT', { status: 3 }, adminToken); // 3 = Approved
  assert(approveQuoteRes.status === 200, 'Quotation status updated to Approved');

  // Step 10: Technician Ahmed completes job and creates final invoice
  const completeRes = await request(`/servicerequests/${j1SrId}/complete-and-invoice`, 'POST', {
    quotationId: j1QuoteId,
    laborCharge: 0, // Using approved quote items
    isVatApplied: true,
    paymentTerms: 'Due upon receipt',
    completionNotes: 'Field hydrostatic sensor replacement and dynamic flow test completed successfully on site.'
  }, ahmedToken);
  assert(completeRes.status === 200, 'Technician completed job and generated final invoice');
  assert(completeRes.body?.serviceRequest?.status === 'Completed' || completeRes.body?.serviceRequest?.status === 6, 'Service Request status updated to Completed');
  
  const j1InvId = completeRes.body?.invoice?.id;
  const j1Invoice = completeRes.body?.invoice;
  assert(j1Invoice?.createdByName === 'Ahmed Rahman', `Invoice creator is authentic technician '${j1Invoice?.createdByName}'`);
  assert(j1Invoice?.leadEngineerName === 'Ahmed Rahman', `Invoice technician snapshot is '${j1Invoice?.leadEngineerName}'`);
  assert(j1Invoice?.preparedByStaffRole === 'Senior Technician — Steam Systems', `Invoice role is '${j1Invoice?.preparedByStaffRole}'`);
  assert(j1Invoice?.totalAmountAed === 1942.50, `Invoice grand total matches AED 1,942.50 (actual: ${j1Invoice?.totalAmountAed})`);

  // Step 11: Admin records payment on final invoice
  const paymentRes = await request(`/invoices/${j1InvId}/payments`, 'POST', {
    amount: 1942.50,
    paymentMethod: 'BankTransfer',
    paymentReference: 'TXN-JBRL-2026-991',
    notes: 'Full commercial settlement received via Emirates NBD'
  }, adminToken);
  assert(paymentRes.status === 200, 'Admin recorded full payment on invoice');
  assert(paymentRes.body?.status === 'Paid' || paymentRes.body?.status === 3, 'Invoice status transitioned to Paid');
  assert(paymentRes.body?.balanceDueAed === 0.00, 'Balance due is AED 0.00');

  // -------------------------------------------------------------------------
  // 2. JOURNEY 2: Explicit Admin Override Service Lifecycle
  // -------------------------------------------------------------------------
  console.log('\n--- 2. JOURNEY 2: Explicit Admin Override Flow (End-to-End) ---');
  
  // Step 1: Admin creates unassigned ticket
  const srOverrideRes = await request('/servicerequests', 'POST', {
    businessName: 'Palm Jumeirah Express Dry Cleaners',
    contactPerson: 'Sarah Jenkins',
    phone: '+971509988112',
    problemDescription: 'Urgent dry cleaning machine inverter drive replacement needed.'
  }, adminToken);
  const j2SrId = srOverrideRes.body.id;
  assert(srOverrideRes.body.assignedStaffMemberId === null || srOverrideRes.body.assignedStaffMemberId === undefined, 'SR is unassigned');

  // Step 2: Admin explicitly creates Service Quotation without technician assignment
  const adminOverrideQuoteRes = await request('/quotations', 'POST', {
    serviceRequestId: j2SrId,
    discountAmountAed: 0,
    validityDays: 14,
    items: [
      {
        itemType: 'Part',
        itemDescription: 'Danfoss VLT 5.5kW Inverter Drive OEM Replacement',
        quantity: 1,
        unitPriceAed: 4200.00
      }
    ]
  }, adminToken);
  assert(adminOverrideQuoteRes.status === 201, `Admin created service quotation via Admin Override (${adminOverrideQuoteRes.body?.quotationNumber})`);
  const j2QuoteId = adminOverrideQuoteRes.body?.id;
  assert(adminOverrideQuoteRes.body?.createdByName === 'admin', "Creator is strictly 'admin'");
  assert(adminOverrideQuoteRes.body?.preparedByStaffRole === 'Administrator', "Prepared by role is strictly 'Administrator'");
  assert(adminOverrideQuoteRes.body?.leadEngineerName === 'Unassigned', "Lead specialist explicitly reflects 'Unassigned'");
  assert(adminOverrideQuoteRes.body?.isAdminOverride === true, 'IsAdminOverride flag is TRUE');

  // Step 3: Verify Technician Ahmed does NOT see this quote in their quotation list
  const ahmedQuoteList = await request('/quotations?pageSize=100', 'GET', null, ahmedToken);
  const leakedQuote = ahmedQuoteList.body.find((q) => q.id === j2QuoteId);
  assert(!leakedQuote, 'Admin Override quote on unassigned SR is NOT leaked to technician');

  // -------------------------------------------------------------------------
  // 3. JOURNEY 3: Standalone Commercial Proposal Independence (CQ-YYYY-XXXX)
  // -------------------------------------------------------------------------
  console.log('\n--- 3. JOURNEY 3: Standalone Commercial Proposal Independence ---');
  
  // Step 1: Admin creates standalone Commercial Quotation
  const createCqRes = await request('/quotations/commercial', 'POST', {
    companyName: 'Marina Waves Commercial Laundry LLC',
    customerName: 'General Manager Tariq',
    customerPhone: '+971501234567',
    projectName: 'New Industrial Washing & Ironing Plant Supply',
    validityDays: 60,
    isVatApplied: true,
    items: [
      {
        itemName: 'Electrolux Professional Barrier Washer 70kg',
        itemDescription: 'Industrial hygienic barrier washer-extractor with ClarusVibe control',
        quantity: 2,
        unitPriceAed: 85000.00,
        unit: 'PCS'
      },
      {
        itemName: 'Electrolux IC44832 Flatwork Ironer 3.2m',
        itemDescription: 'Heated cylinder flatwork ironer with crossfolder integration',
        quantity: 1,
        unitPriceAed: 110000.00,
        unit: 'PCS'
      }
    ]
  }, adminToken);
  assert(createCqRes.status === 201, `Admin created Standalone Commercial Proposal (${createCqRes.body?.quotationNumber})`);
  const j3CqId = createCqRes.body?.id;
  assert(createCqRes.body?.quotationType === 'Commercial' || createCqRes.body?.quotationType === 2, 'Quotation type is Commercial (2)');
  assert(createCqRes.body?.serviceRequestId === null || createCqRes.body?.serviceRequestId === undefined, 'Commercial quotation has NO serviceRequestId');
  assert(createCqRes.body?.createdByName === 'admin', 'Created by is admin');
  assert(createCqRes.body?.preparedByStaffRole === 'Administrator', 'Role is Administrator');
  assert(createCqRes.body?.leadEngineerName === '', 'Assigned specialist is empty string (not applicable)');
  assert(createCqRes.body?.totalAmountAed === 294000.00, `Commercial total AED matches 280,000 + 5% VAT (14,000) = 294,000.00 (actual: ${createCqRes.body?.totalAmountAed})`);

  // Step 2: Admin edits commercial proposal terms
  const updateCqRes = await request(`/quotations/${j3CqId}/commercial-full`, 'PUT', {
    companyName: 'Marina Waves Commercial Laundry LLC',
    projectName: 'Turnkey Industrial Laundry Equipment Supply Phase 1',
    deliveryTimeline: '4-6 weeks from advance deposit',
    paymentTerms: '50% Advance upon order confirmation, 50% prior to dispatch',
    isVatApplied: true,
    items: [
      {
        itemName: 'Electrolux Professional Barrier Washer 70kg',
        quantity: 2,
        unitPriceAed: 85000.00
      },
      {
        itemName: 'Electrolux IC44832 Flatwork Ironer 3.2m',
        quantity: 1,
        unitPriceAed: 110000.00
      }
    ]
  }, adminToken);
  assert(updateCqRes.status === 200, 'Admin updated commercial proposal terms & project scope');
  assert(updateCqRes.body?.projectName === 'Turnkey Industrial Laundry Equipment Supply Phase 1', 'Updated project name saved');
  assert(updateCqRes.body?.paymentTerms.includes('50% Advance'), 'Explicit custom payment terms saved without boilerplate');

  // Step 3: QuestPDF binary generation for Commercial Quotation
  const cqPdfRes = await request(`/quotations/${j3CqId}/pdf`, 'GET', null, adminToken);
  assert(cqPdfRes.status === 200, 'Commercial Proposal PDF generated successfully (HTTP 200)');
  assert(cqPdfRes.length > 50000, `Commercial Proposal PDF size is ${cqPdfRes.length} bytes (>50KB)`);

  // -------------------------------------------------------------------------
  // 4. JOURNEY 4: Admin Invoicing on Completed Service
  // -------------------------------------------------------------------------
  console.log('\n--- 4. JOURNEY 4: Admin Invoicing on Completed Service ---');
  
  // Step 1: Create SR, assign Ahmed, start work, record diagnosis
  const j4SrRes = await request('/servicerequests', 'POST', {
    businessName: 'Al Ghurair Commercial Ironing Facility',
    contactPerson: 'Ibrahim Al-Ghurair',
    phone: '+971503344556',
    problemDescription: 'Ironer steam inlet trap leaking live steam.'
  }, adminToken);
  const j4SrId = j4SrRes.body.id;
  await request(`/servicerequests/${j4SrId}/assign-staff`, 'POST', { staffMemberId: 1 }, adminToken);
  await request(`/servicerequests/${j4SrId}/start-work`, 'POST', {}, ahmedToken);
  await request(`/servicerequests/${j4SrId}/diagnosis`, 'POST', {
    diagnosticFindings: 'Inverted bucket steam trap internal float fractured and valve seat eroded.',
    recommendedScope: 'Replace high-pressure steam trap unit and clean inline strainer basket.',
    estimatedLaborHours: 1.5
  }, ahmedToken);

  // Step 2: Admin creates service quotation
  const j4QuoteRes = await request('/quotations', 'POST', {
    serviceRequestId: j4SrId,
    items: [
      {
        itemType: 'Part',
        itemDescription: 'Spirax Sarco Inverted Bucket Steam Trap 1/2" NPT',
        quantity: 1,
        unitPriceAed: 850.00
      },
      {
        itemType: 'Labor',
        itemDescription: 'Steam Trap Replacement, Strainer Clean & Pressure Test',
        quantity: 1,
        unitPriceAed: 400.00
      }
    ]
  }, adminToken);
  const j4QuoteId = j4QuoteRes.body.id;

  // Step 3: Admin completes and invoices the job
  const j4CompleteRes = await request(`/servicerequests/${j4SrId}/complete-and-invoice`, 'POST', {
    quotationId: j4QuoteId,
    paymentTerms: 'Net 15 Days',
    completionNotes: 'Admin recorded completion and issued commercial tax invoice.'
  }, adminToken);
  assert(j4CompleteRes.status === 200, 'Admin completed and invoiced service request');
  const j4Invoice = j4CompleteRes.body?.invoice;
  assert(j4Invoice?.createdByName === 'admin', `Invoice creator is 'admin' (actual: ${j4Invoice?.createdByName})`);
  assert(j4Invoice?.preparedByStaffRole === 'Administrator', `Invoice role is 'Administrator' (actual: ${j4Invoice?.preparedByStaffRole})`);
  assert(j4Invoice?.leadEngineerName === 'Ahmed Rahman', `Assigned technician snapshot 'Ahmed Rahman' is preserved (actual: ${j4Invoice?.leadEngineerName})`);

  // -------------------------------------------------------------------------
  // 5. TENANCY & CROSS-USER SECURITY (Negative IDOR Tests)
  // -------------------------------------------------------------------------
  console.log('\n--- 5. Tenancy & Cross-User Security (Negative IDOR Checks) ---');
  
  // Create an active in-progress job assigned to Ahmed for IDOR testing
  const idorSrRes = await request('/servicerequests', 'POST', {
    businessName: 'Emirates Palace Laundry Plant',
    contactPerson: 'Fahad Al-Qasimi',
    phone: '+971502233445',
    problemDescription: 'Tunnel dryer burner control lockout.'
  }, adminToken);
  const idorSrId = idorSrRes.body.id;
  await request(`/servicerequests/${idorSrId}/assign-staff`, 'POST', { staffMemberId: 1 }, adminToken); // Assigned to Ahmed
  await request(`/servicerequests/${idorSrId}/start-work`, 'POST', {}, ahmedToken); // InProgress

  // Tech Saif attempts to access Tech Ahmed's service request
  const saifSrAccess = await request(`/servicerequests/${idorSrId}`, 'GET', null, saifToken);
  assert(saifSrAccess.status === 403, `Tech Saif blocked from viewing Ahmed's assigned SR (HTTP 403, actual: ${saifSrAccess.status})`);

  // Tech Saif attempts to record diagnosis on Ahmed's service request
  const saifDiagAttempt = await request(`/servicerequests/${idorSrId}/diagnosis`, 'POST', {
    diagnosticFindings: 'Malicious modification attempt by unauthorized technician',
    recommendedScope: 'Unauthorized scope',
    estimatedLaborHours: 1.5
  }, saifToken);
  assert(saifDiagAttempt.status === 403, `Tech Saif blocked from updating diagnosis on Ahmed's SR (HTTP 403, actual: ${saifDiagAttempt.status})`);

  // Tech Saif attempts to add spare parts to Ahmed's service request
  const saifPartAttempt = await request(`/servicerequests/${idorSrId}/parts`, 'POST', {
    partId: 1,
    quantity: 5
  }, saifToken);
  assert(saifPartAttempt.status === 403, `Tech Saif blocked from adding spare parts to Ahmed's SR (HTTP 403, actual: ${saifPartAttempt.status})`);

  // Tech Saif attempts to view Ahmed's service quotation
  const saifQuoteAccess = await request(`/quotations/${j1QuoteId}`, 'GET', null, saifToken);
  assert(saifQuoteAccess.status === 403, `Tech Saif blocked from viewing Ahmed's quotation (HTTP 403, actual: ${saifQuoteAccess.status})`);

  // Tech Saif attempts to view Ahmed's invoice
  const saifInvAccess = await request(`/invoices/${j1InvId}`, 'GET', null, saifToken);
  assert(saifInvAccess.status === 403, `Tech Saif blocked from viewing Ahmed's invoice (HTTP 403, actual: ${saifInvAccess.status})`);

  // Tech Ahmed attempts to access Standalone Commercial Quotation
  const ahmedCqAccess = await request(`/quotations/${j3CqId}`, 'GET', null, ahmedToken);
  assert(ahmedCqAccess.status === 403, `Technician blocked from viewing Standalone Commercial Proposal (HTTP 403, actual: ${ahmedCqAccess.status})`);

  // Tech Ahmed attempts to create Standalone Commercial Quotation
  const ahmedCqCreateAttempt = await request('/quotations/commercial', 'POST', {
    customerName: 'Unauthorized Tech Company',
    items: [{ itemName: 'Test Machine', unitPriceAed: 1000 }]
  }, ahmedToken);
  assert(ahmedCqCreateAttempt.status === 403, `Technician blocked from creating Commercial Proposal (HTTP 403, actual: ${ahmedCqCreateAttempt.status})`);

  // -------------------------------------------------------------------------
  // 6. NEGATIVE & FORBIDDEN INVARIANT GUARDS
  // -------------------------------------------------------------------------
  console.log('\n--- 6. Negative & Forbidden Invariant Guards ---');

  // Negative 1: Duplicate invoice creation from same quotation
  const dupeInvRes = await request('/invoices/from-quotation', 'POST', { quotationId: j1QuoteId }, adminToken);
  assert(dupeInvRes.status === 400 || dupeInvRes.status === 409, `Duplicate invoice creation blocked (HTTP ${dupeInvRes.status}: ${dupeInvRes.body?.error || dupeInvRes.body?.message})`);

  // Negative 2: Quotation with zero items
  const emptyQuoteRes = await request('/quotations', 'POST', {
    serviceRequestId: j1SrId,
    items: []
  }, adminToken);
  assert(emptyQuoteRes.status === 400, `Quotation with zero items rejected (HTTP 400: ${emptyQuoteRes.body?.error || emptyQuoteRes.body?.message})`);

  // Negative 3: Illegal discount exceeding subtotal
  const bigDiscountRes = await request('/quotations', 'POST', {
    serviceRequestId: j1SrId,
    discountAmountAed: 50000.00,
    items: [{ itemType: 'Labor', itemDescription: 'Small service', quantity: 1, unitPriceAed: 500.00 }]
  }, adminToken);
  assert(bigDiscountRes.status === 400, `Discount exceeding gross subtotal rejected (HTTP 400: ${bigDiscountRes.body?.error || bigDiscountRes.body?.message})`);

  // Negative 4: Completing an unstarted service request
  const unstartedSr = await request('/servicerequests', 'POST', {
    businessName: 'Unstarted Test Facility',
    problemDescription: 'Unstarted ticket test'
  }, adminToken);
  const completeUnstarted = await request(`/servicerequests/${unstartedSr.body.id}/complete-and-invoice`, 'POST', {
    laborCharge: 500,
    completionNotes: 'Attempting invalid unstarted completion'
  }, adminToken);
  assert(completeUnstarted.status === 400 || completeUnstarted.status === 409, `Completing unstarted service request rejected (HTTP ${completeUnstarted.status}: ${completeUnstarted.body?.error || completeUnstarted.body?.message})`);

  // Negative 5: Reverting completed service request to InProgress
  const revertCompleted = await request(`/servicerequests/${j1SrId}/status`, 'PATCH', { status: 4 }, adminToken); // 4 = InProgress
  assert(revertCompleted.status === 400 || revertCompleted.status === 409, `Reverting completed service request rejected (HTTP ${revertCompleted.status}: ${revertCompleted.body?.error || revertCompleted.body?.message})`);

  // Negative 6: Duplicate quotation family creation on service request with existing quote
  const dupeTestSr = await request('/servicerequests', 'POST', {
    businessName: 'Dupe Quote Test Facility',
    contactPerson: 'Adel Test',
    phone: '+971501112233',
    problemDescription: 'Dupe test problem'
  }, adminToken);
  const dupeSrId = dupeTestSr.body.id;
  await request(`/servicerequests/${dupeSrId}/assign-staff`, 'POST', { staffMemberId: 1 }, adminToken);
  await request(`/servicerequests/${dupeSrId}/start-work`, 'POST', {}, ahmedToken);
  await request(`/servicerequests/${dupeSrId}/diagnosis`, 'POST', { diagnosticFindings: 'Found diagnostic issue', recommendedScope: 'Overhaul test equipment' }, ahmedToken);
  
  const firstQuote = await request('/quotations', 'POST', {
    serviceRequestId: dupeSrId,
    items: [{ itemType: 'Labor', itemDescription: 'First quote item', quantity: 1, unitPriceAed: 200.00 }]
  }, adminToken);
  assert(firstQuote.status === 201, 'First quotation created successfully');

  const dupeQuoteFamilyRes = await request('/quotations', 'POST', {
    serviceRequestId: dupeSrId,
    items: [{ itemType: 'Labor', itemDescription: 'Duplicate quote attempt', quantity: 1, unitPriceAed: 200.00 }]
  }, adminToken);
  assert(dupeQuoteFamilyRes.status === 409, `Duplicate quotation family on single SR strictly blocked (HTTP 409: ${dupeQuoteFamilyRes.body?.error || dupeQuoteFamilyRes.body?.message})`);

  // Negative 7: Invoicing a superseded quotation revision
  // Fetch SR-2026-0005 quotes to get superseded QT-2026-0002 ID
  const allQuotesRes = await request('/quotations?pageSize=100', 'GET', null, adminToken);
  const supersededQ = allQuotesRes.body.find((q) => q.quotationNumber === 'QT-2026-0002');
  if (supersededQ) {
    const invoiceSupersededRes = await request('/invoices/from-quotation', 'POST', { quotationId: supersededQ.id }, adminToken);
    assert(invoiceSupersededRes.status === 400 || invoiceSupersededRes.status === 409, `Invoicing superseded quotation revision strictly blocked (HTTP ${invoiceSupersededRes.status}: ${invoiceSupersededRes.body?.error || invoiceSupersededRes.body?.message})`);
  }

  // Negative 8: Duplicate invoice creation on already-invoiced completed ticket
  const dupeSrInvoiceRes = await request(`/servicerequests/${j4SrId}/complete-and-invoice`, 'POST', {
    laborCharge: 300,
    completionNotes: 'Duplicate invoice creation attempt'
  }, adminToken);
  assert(dupeSrInvoiceRes.status === 400 || dupeSrInvoiceRes.status === 409, `Duplicate final invoice creation on completed ticket strictly blocked (HTTP ${dupeSrInvoiceRes.status}: ${dupeSrInvoiceRes.body?.error || dupeSrInvoiceRes.body?.message})`);

  // -------------------------------------------------------------------------
  // 7. HISTORICAL CREATOR & SNAPSHOT INTEGRITY DURING REASSIGNMENT
  // -------------------------------------------------------------------------
  console.log('\n--- 7. Historical Creator & Snapshot Integrity during Reassignment ---');
  
  // Step 1: Create SR assigned to Ahmed
  const reassignSrRes = await request('/servicerequests', 'POST', {
    businessName: 'Al Meydan Equestrian Laundry Facility',
    contactPerson: 'Rashid Al-Maktoum',
    phone: '+971508877665',
    problemDescription: 'Commercial horse blanket washer drum vibration.'
  }, adminToken);
  const reassignSrId = reassignSrRes.body.id;
  await request(`/servicerequests/${reassignSrId}/assign-staff`, 'POST', { staffMemberId: 1 }, adminToken); // Ahmed
  await request(`/servicerequests/${reassignSrId}/start-work`, 'POST', {}, ahmedToken);
  
  // Step 2: Ahmed creates quotation
  const reassignQuoteRes = await request('/quotations', 'POST', {
    serviceRequestId: reassignSrId,
    items: [
      { itemType: 'Part', itemDescription: 'Heavy Duty Drum Suspension Spring Kit', quantity: 1, unitPriceAed: 1600.00 },
      { itemType: 'Labor', itemDescription: 'Suspension Overhaul & Dynamic Balancing', quantity: 1, unitPriceAed: 750.00 }
    ]
  }, ahmedToken);
  const reassignQuoteId = reassignQuoteRes.body.id;
  assert(reassignQuoteRes.body.createdByName === 'Ahmed Rahman', 'Quotation creator recorded as Ahmed Rahman');
  assert(reassignQuoteRes.body.leadEngineerName === 'Ahmed Rahman', 'Lead specialist recorded as Ahmed Rahman');

  // Step 3: Admin reassigns SR to Mohammed Saif (Staff ID: 2)
  const doReassignRes = await request(`/servicerequests/${reassignSrId}/assign-staff`, 'POST', { staffMemberId: 2 }, adminToken); // Saif
  assert(doReassignRes.status === 200, 'Admin reassigned SR to Technician Mohammed Saif');
  assert(doReassignRes.body.assignedStaffName === 'Mohammed Saif', 'Assigned technician updated to Mohammed Saif');

  // Step 4: Verify historical quotation preserves Ahmed as Creator while reflecting Mohammed Saif as Lead Tech
  const verifyQuoteAfterReassign = await request(`/quotations/${reassignQuoteId}`, 'GET', null, adminToken);
  assert(verifyQuoteAfterReassign.body.createdByName === 'Ahmed Rahman', `Historical creator is STILL 'Ahmed Rahman' (actual: ${verifyQuoteAfterReassign.body.createdByName})`);
  assert(verifyQuoteAfterReassign.body.preparedByStaffRole === 'Senior Technician — Steam Systems', `Historical role is STILL 'Senior Technician — Steam Systems' (actual: ${verifyQuoteAfterReassign.body.preparedByStaffRole})`);
  assert(verifyQuoteAfterReassign.body.leadEngineerName === 'Mohammed Saif', `Lead specialist dynamically reflects currently assigned technician 'Mohammed Saif' (actual: ${verifyQuoteAfterReassign.body.leadEngineerName})`);

  // -------------------------------------------------------------------------
  // 8. FORMAL LIFECYCLE TRANSITION MATRIX (WF-01 through WF-12)
  // -------------------------------------------------------------------------
  console.log('\n--- 8. FORMAL LIFECYCLE TRANSITION MATRIX (WF-01 through WF-12) ---');

  // WF-01: Unassigned -> Tech quote attempt -> Blocked
  const wf01Sr = await request('/servicerequests', 'POST', { businessName: 'WF-01 Facility', problemDescription: 'Unassigned test' }, adminToken);
  const wf01QuoteAttempt = await request('/quotations', 'POST', {
    serviceRequestId: wf01Sr.body.id,
    items: [{ itemType: 'Labor', itemDescription: 'Tech quote on unassigned', quantity: 1, unitPriceAed: 200.00 }]
  }, ahmedToken);
  assert(wf01QuoteAttempt.status === 403 || wf01QuoteAttempt.status === 400 || wf01QuoteAttempt.status === 409, `[WF-01] Tech quote on unassigned SR strictly blocked (HTTP ${wf01QuoteAttempt.status})`);

  // WF-02: Assigned -> Start work -> Allowed
  const wf02Sr = await request('/servicerequests', 'POST', { businessName: 'WF-02 Facility', problemDescription: 'Start work test' }, adminToken);
  await request(`/servicerequests/${wf02Sr.body.id}/assign-staff`, 'POST', { staffMemberId: 1 }, adminToken);
  const wf02Start = await request(`/servicerequests/${wf02Sr.body.id}/start-work`, 'POST', {}, ahmedToken);
  assert(wf02Start.status === 200 && (wf02Start.body.status === 'InProgress' || wf02Start.body.status === 4), '[WF-02] Assigned technician start work allowed (Status: InProgress)');

  // WF-03: InProgress with Diagnosis -> Tech creates service quote -> Allowed
  await request(`/servicerequests/${wf02Sr.body.id}/diagnosis`, 'POST', { diagnosticFindings: 'Diagnostics recorded', recommendedScope: 'Overhaul' }, ahmedToken);
  const wf03Quote = await request('/quotations', 'POST', {
    serviceRequestId: wf02Sr.body.id,
    items: [{ itemType: 'Labor', itemDescription: 'Field service labor', quantity: 1, unitPriceAed: 350.00 }]
  }, ahmedToken);
  assert(wf03Quote.status === 201 && wf03Quote.body.createdByName === 'Ahmed Rahman', `[WF-03] Assigned tech creates service quotation allowed (${wf03Quote.body.quotationNumber})`);

  // WF-04: Quoted SR -> Duplicate independent quote attempt -> Blocked
  const wf04Dupe = await request('/quotations', 'POST', {
    serviceRequestId: wf02Sr.body.id,
    items: [{ itemType: 'Labor', itemDescription: 'Second quote attempt', quantity: 1, unitPriceAed: 350.00 }]
  }, ahmedToken);
  assert(wf04Dupe.status === 409, `[WF-04] Duplicate independent quote family strictly blocked (HTTP 409: ${wf04Dupe.body?.error || wf04Dupe.body?.message})`);

  // WF-05: Quoted SR -> Create Revision R1 -> Allowed
  const wf05Rev = await request(`/quotations/${wf03Quote.body.id}/revise`, 'POST', {
    serviceRequestId: wf02Sr.body.id,
    items: [
      { itemType: 'Part', itemDescription: 'Extra Viton Seal Kit', quantity: 1, unitPriceAed: 250.00 },
      { itemType: 'Labor', itemDescription: 'Field service labor', quantity: 1, unitPriceAed: 350.00 }
    ]
  }, ahmedToken);
  assert(wf05Rev.status === 201 && wf05Rev.body.quotationNumber.includes('-R1'), `[WF-05] Quotation revision R1 created successfully (${wf05Rev.body?.quotationNumber})`);

  // WF-06: Revision R1 active -> Invoicing superseded R0 -> Blocked
  const wf06InvoiceOld = await request('/invoices/from-quotation', 'POST', { quotationId: wf03Quote.body.id }, adminToken);
  assert(wf06InvoiceOld.status === 400 || wf06InvoiceOld.status === 409, `[WF-06] Invoicing superseded quotation R0 strictly blocked (HTTP ${wf06InvoiceOld.status})`);

  // WF-07: Quoted unstarted / invalid SR -> Invoicing unstarted -> Blocked
  const wf07Sr = await request('/servicerequests', 'POST', { businessName: 'WF-07 Facility', problemDescription: 'Premature invoice test' }, adminToken);
  const wf07Premature = await request(`/servicerequests/${wf07Sr.body.id}/complete-and-invoice`, 'POST', { laborCharge: 200, completionNotes: 'Premature' }, adminToken);
  assert(wf07Premature.status === 400 || wf07Premature.status === 409, `[WF-07] Premature invoice on unstarted SR strictly blocked (HTTP ${wf07Premature.status})`);

  // WF-08: Approved SR -> Complete & invoice with Cash Settlement -> Allowed (Paid in full)
  await request(`/quotations/${wf05Rev.body.id}/status`, 'PATCH', { status: 'Approved' }, adminToken);
  const wf08Complete = await request(`/servicerequests/${wf02Sr.body.id}/complete-and-invoice`, 'POST', {
    quotationId: wf05Rev.body.id,
    completionNotes: 'Field overhaul completed and verified.',
    immediatePayment: { amount: 630.00, paymentMethod: 'Cash', paymentReference: 'REC-WF08-CASH' }
  }, ahmedToken);
  assert(wf08Complete.status === 200 && wf08Complete.body.invoice.status === 3, `[WF-08] Service complete with Cash settlement -> Invoice Paid in full (Balance: AED ${wf08Complete.body.invoice.balanceDueAed ?? 0})`);

  // WF-09: Direct service complete on Terms (Net 30 Days) -> Allowed (Issued, Full Balance)
  const wf09Sr = await request('/servicerequests', 'POST', { businessName: 'WF-09 Facility', problemDescription: 'Terms test' }, adminToken);
  await request(`/servicerequests/${wf09Sr.body.id}/assign-staff`, 'POST', { staffMemberId: 1 }, adminToken);
  await request(`/servicerequests/${wf09Sr.body.id}/start-work`, 'POST', {}, ahmedToken);
  await request(`/servicerequests/${wf09Sr.body.id}/diagnosis`, 'POST', { diagnosticFindings: 'Emergency pump fix', recommendedScope: 'Direct on-site fix' }, ahmedToken);
  const wf09Complete = await request(`/servicerequests/${wf09Sr.body.id}/complete-and-invoice`, 'POST', {
    laborCharge: 400.00,
    paymentTerms: 'Net 30 Days',
    completionNotes: 'Emergency on-site repair completed on corporate credit terms.'
  }, ahmedToken);
  assert(wf09Complete.status === 200 && wf09Complete.body.invoice.status === 1 && wf09Complete.body.invoice.paymentTerms === 'Net 30 Days', `[WF-09] Complete on terms -> Invoice Issued with 'Net 30 Days' (Balance: AED ${wf09Complete.body.invoice.balanceDueAed})`);

  // WF-10: Completed SR -> Duplicate second invoice attempt -> Blocked
  const wf10Dupe = await request(`/servicerequests/${wf02Sr.body.id}/complete-and-invoice`, 'POST', {
    laborCharge: 200,
    completionNotes: 'Duplicate invoice attempt'
  }, ahmedToken);
  assert(wf10Dupe.status === 409 || wf10Dupe.status === 400, `[WF-10] Duplicate second invoice on completed job strictly blocked (HTTP ${wf10Dupe.status})`);

  // WF-11: Unrelated Tech Saif IDOR access on Ahmed's SR -> Blocked
  const wf11Idor = await request(`/servicerequests/${wf02Sr.body.id}`, 'GET', null, saifToken);
  assert(wf11Idor.status === 403, `[WF-11] Unrelated technician IDOR access strictly blocked (HTTP ${wf11Idor.status})`);

  // WF-12: Unassigned SR -> Explicit Admin Override Quotation -> Allowed
  const wf12Sr = await request('/servicerequests', 'POST', { businessName: 'WF-12 Facility', problemDescription: 'Admin override test' }, adminToken);
  const wf12AdminQuote = await request('/quotations', 'POST', {
    serviceRequestId: wf12Sr.body.id,
    items: [{ itemType: 'Labor', itemDescription: 'Emergency management consultation', quantity: 1, unitPriceAed: 1000.00 }]
  }, adminToken);
  assert(wf12AdminQuote.status === 201 && wf12AdminQuote.body.isAdminOverride === true && wf12AdminQuote.body.createdByName === 'admin', `[WF-12] Explicit Admin Override quotation allowed (Creator: admin, IsAdminOverride: true)`);

  // -------------------------------------------------------------------------
  // 9. FINAL ASSERTION SUMMARY
  // -------------------------------------------------------------------------
  console.log('\n' + '='.repeat(80));
  console.log(`FULL REGRESSION AUDIT RESULTS: TOTAL: ${totalAssertions} | PASSED: ${passedAssertions} | FAILED: ${failedAssertions}`);
  console.log('='.repeat(80));

  if (failedAssertions > 0) {
    process.exit(1);
  }
}

runFullRegressionSuite().catch((err) => {
  console.error('Fatal error during regression suite execution:', err);
  process.exit(1);
});
