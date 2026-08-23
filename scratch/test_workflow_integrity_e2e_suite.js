/**
 * MAGNAVOLT — Comprehensive Workflow Integrity & End-to-End Regression Suite
 *
 * Validates complete workflow state machine from Fresh Intake -> Assignment -> Work Started ->
 * Diagnostics -> Spare Parts -> Commercial Proposals -> Direct Completion -> Settlement ->
 * Ghost Action Guards & Concurrency Protection.
 */

const API_BASE = 'http://localhost:5042/api';

function assert(condition, message, detail = '') {
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    if (detail) console.error(`     Detail: ${detail}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`  ✓ ${message}`);
}

async function login(username, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (!res.ok) {
    throw new Error(`Login failed for ${username}: ${res.status}`);
  }
  const data = await res.json();
  return { token: data.token, user: data.user };
}

// Emulate frontend normalizeServiceRequestStatus & isServiceRequestCompleted in JS for FLOW 0
function normalizeServiceRequestStatus(status) {
  if (status === null || status === undefined) return 'PendingReview';
  const num = typeof status === 'number' ? status : Number(status);
  if (!isNaN(num) && num > 0) {
    switch (num) {
      case 1: return 'PendingReview';
      case 2: return 'InspectionRequired';
      case 3: return 'Quoted';
      case 4: return 'InProgress';
      case 5: return 'OnHold';
      case 6: return 'Completed';
      case 7: return 'Cancelled';
    }
  }
  const s = String(status).toLowerCase().replace(/[\s_-]/g, '');
  switch (s) {
    case 'completed': case 'closed': case 'finalized': return 'Completed';
    case 'inprogress': case 'inrepair': case 'indiagnosis': return 'InProgress';
    case 'quoted': case 'quotationpending': case 'quotationapproved': return 'Quoted';
    case 'inspectionrequired': case 'inspectionassigned': case 'assigned': return 'InspectionRequired';
    case 'onhold': case 'hold': return 'OnHold';
    case 'cancelled': case 'canceled': return 'Cancelled';
    default: return 'PendingReview';
  }
}

function isServiceRequestCompleted(status) {
  return normalizeServiceRequestStatus(status) === 'Completed';
}

function isServiceRequestActive(status) {
  const n = normalizeServiceRequestStatus(status);
  return n !== 'Completed' && n !== 'Cancelled';
}

async function runSuite() {
  console.log('========================================================================');
  console.log('🧪 MAGNAVOLT — WORKFLOW INTEGRITY & END-TO-END REGRESSION TEST SUITE');
  console.log('========================================================================\n');

  const adminAuth = await login('admin', 'admin123');
  const techAuth = await login('tech.ahmed', 'admin123');
  console.log('✓ Authentication successful for Admin & Tech (Ahmed Rahman)\n');

  let passedAssertions = 0;

  // -------------------------------------------------------------------------
  // FLOW 0: Status Contract Integrity & Normalization Matrix
  // -------------------------------------------------------------------------
  console.log('--- FLOW 0: Status Contract Integrity Matrix ---');
  
  const statusMatrix = [
    { code: 1, expected: 'PendingReview', isCompleted: false, isActive: true },
    { code: 2, expected: 'InspectionRequired', isCompleted: false, isActive: true },
    { code: 3, expected: 'Quoted', isCompleted: false, isActive: true },
    { code: 4, expected: 'InProgress', isCompleted: false, isActive: true },
    { code: 5, expected: 'OnHold', isCompleted: false, isActive: true },
    { code: 6, expected: 'Completed', isCompleted: true, isActive: false },
    { code: 7, expected: 'Cancelled', isCompleted: false, isActive: false },
  ];

  for (const item of statusMatrix) {
    const normNum = normalizeServiceRequestStatus(item.code);
    assert(normNum === item.expected, `Status code ${item.code} normalizes to '${item.expected}'`);
    assert(isServiceRequestCompleted(item.code) === item.isCompleted, `Status code ${item.code} isCompleted === ${item.isCompleted}`);
    assert(isServiceRequestActive(item.code) === item.isActive, `Status code ${item.code} isActive === ${item.isActive}`);
    passedAssertions += 3;
  }

  // -------------------------------------------------------------------------
  // FLOW 1: Fresh Intake & Assignment Flow
  // -------------------------------------------------------------------------
  console.log('\n--- FLOW 1: Fresh Intake & Assignment Flow ---');
  
  const createSrRes = await fetch(`${API_BASE}/servicerequests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminAuth.token}` },
    body: JSON.stringify({
      businessName: 'Burj Al Arab Hospitality Suite',
      contactPerson: 'Director Tariq Al-Hashimi',
      phone: '+971509988112',
      locationArea: 'Jumeirah Beach Road, Dubai, UAE',
      problemDescription: 'Industrial rotary steam press boiler pressure regulator malfunction and steam leakage',
      equipmentType: 'Steam Press Ironer',
      equipmentModel: 'Electrolux Professional C-Flex',
      priority: 3,
      serviceType: 1,
    })
  });
  assert(createSrRes.ok, `Service Request created successfully (HTTP ${createSrRes.status})`);
  const sr1 = await createSrRes.json();
  passedAssertions++;

  assert(sr1.status === 1 || sr1.status === 'PendingReview', `Fresh SR status is PendingReview / 1 (got ${sr1.status})`);
  assert(sr1.closedAt === null || sr1.closedAt === undefined, 'Fresh SR closedAt is null');
  assert(!isServiceRequestCompleted(sr1.status), 'Fresh SR is NOT completed');
  passedAssertions += 3;

  // Assign staff
  const assignRes = await fetch(`${API_BASE}/servicerequests/${sr1.id}/assign-staff`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminAuth.token}` },
    body: JSON.stringify({ staffMemberId: 1 })
  });
  assert(assignRes.ok, `Technician assigned successfully (HTTP ${assignRes.status})`);
  const sr1Assigned = await assignRes.json();
  assert(sr1Assigned.status === 2 || sr1Assigned.status === 'InspectionRequired', `Assigned SR status is InspectionRequired / 2 (got ${sr1Assigned.status})`);
  assert(!isServiceRequestCompleted(sr1Assigned.status), 'Assigned SR is NOT completed');
  passedAssertions += 3;

  // -------------------------------------------------------------------------
  // FLOW 2: Start Work Flow
  // -------------------------------------------------------------------------
  console.log('\n--- FLOW 2: Start Work Flow ---');
  
  const startWorkRes = await fetch(`${API_BASE}/servicerequests/${sr1.id}/start-work`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${techAuth.token}` }
  });
  assert(startWorkRes.ok, `Technician started work (HTTP ${startWorkRes.status})`);
  const sr1Started = await startWorkRes.json();
  assert(sr1Started.status === 4 || sr1Started.status === 'InProgress', `Started SR status is InProgress / 4 (got ${sr1Started.status})`);
  assert(!isServiceRequestCompleted(sr1Started.status), 'Started SR is strictly NOT completed (prevents false WORK COMPLETED badge)');
  passedAssertions += 3;

  // -------------------------------------------------------------------------
  // FLOW 3: Diagnostics Recording Flow
  // -------------------------------------------------------------------------
  console.log('\n--- FLOW 3: Diagnostics Recording Flow ---');
  
  const diagRes = await fetch(`${API_BASE}/servicerequests/${sr1.id}/diagnosis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
    body: JSON.stringify({
      diagnosticFindings: 'Safety pressure relief valve seal degraded. Main thermocouple harness reading intermittent resistance.',
      recommendedScope: 'Replace high-pressure steam valve cartridge, overhaul thermo harness, and perform calibration test.',
      estimatedLaborHours: 3.5,
    })
  });
  assert(diagRes.ok, `Diagnosis recorded successfully (HTTP ${diagRes.status})`);
  const sr1Diagnosed = await diagRes.json();
  assert(sr1Diagnosed.diagnosticFindings.includes('Safety pressure relief valve'), 'Diagnostic findings persisted in DB');
  assert(sr1Diagnosed.status === 4 || sr1Diagnosed.status === 'InProgress', `Diagnosed SR remains InProgress / 4 (got ${sr1Diagnosed.status})`);
  assert(!isServiceRequestCompleted(sr1Diagnosed.status), 'Diagnosed SR remains NOT completed');
  passedAssertions += 4;

  // -------------------------------------------------------------------------
  // FLOW 4: Spare Parts Manipulation on Active Job
  // -------------------------------------------------------------------------
  console.log('\n--- FLOW 4: Spare Parts Manipulation on Active Job ---');
  
  // Add Catalog Part
  const addPartRes = await fetch(`${API_BASE}/servicerequests/${sr1.id}/parts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
    body: JSON.stringify({
      partId: 3, // Heating Element 9kW
      quantity: 2,
      notes: 'Required for main boiler vessel replacement'
    })
  });
  assert(addPartRes.ok, `Catalog spare part added to active SR (HTTP ${addPartRes.status})`);
  const addedPart = await addPartRes.json();
  assert(addedPart.quantity === 2, `Added part quantity is 2 (got ${addedPart.quantity})`);
  passedAssertions += 2;

  // Add Custom / External Part
  const addCustomPartRes = await fetch(`${API_BASE}/servicerequests/${sr1.id}/parts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
    body: JSON.stringify({
      partSource: 'External',
      partName: 'OEM Food-Grade High Temp Silicone Gasket Kit',
      partNumber: 'EXT-GSK-9901',
      quantity: 1,
      unitPrice: 145.00,
      notes: 'Direct vendor purchase from Spirax Sarco UAE',
      saveToMasterCatalog: false
    })
  });
  assert(addCustomPartRes.ok, `Custom spare part added to active SR (HTTP ${addCustomPartRes.status})`);
  const addedCustomPart = await addCustomPartRes.json();
  passedAssertions++;

  // Update Part Quantity
  const updatePartRes = await fetch(`${API_BASE}/servicerequests/${sr1.id}/parts/${addedPart.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
    body: JSON.stringify({ quantity: 3 })
  });
  assert(updatePartRes.ok, `Part quantity updated to 3 (HTTP ${updatePartRes.status})`);
  passedAssertions++;

  // Remove Custom Part
  const deletePartRes = await fetch(`${API_BASE}/servicerequests/${sr1.id}/parts/${addedCustomPart.id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${techAuth.token}` }
  });
  assert(deletePartRes.ok, `Custom part removed successfully (HTTP ${deletePartRes.status})`);
  passedAssertions++;

  // -------------------------------------------------------------------------
  // FLOW 5: Commercial Quotation (Proposal) Lifecycle & Revision
  // -------------------------------------------------------------------------
  console.log('\n--- FLOW 5: Commercial Proposal Creation & Revision Flow ---');
  
  const quoteRes = await fetch(`${API_BASE}/quotations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
    body: JSON.stringify({
      serviceRequestId: sr1.id,
      validityDays: 30,
      isVatApplied: true,
      vatRate: 5.0,
      discountAmountAed: 50.0,
      notes: 'Includes certified OEM spare parts and full manufacturer test cycle.',
      items: [
        { itemDescription: 'OEM 9kW Heating Element Tri-Pack', quantity: 1, unitPriceAed: 1050.0, itemType: 'Part' },
        { itemDescription: 'Specialist High-Pressure Overhaul & Tuning', chargeAmountAed: 450.0, itemType: 'Labor' },
      ]
    })
  });
  assert(quoteRes.ok, `Commercial Quotation created (HTTP ${quoteRes.status})`);
  const quotation1 = await quoteRes.json();
  assert(quotation1.serviceRequestId === sr1.id, `Quotation linked to SR #${sr1.id}`);
  assert(quotation1.totalAmountAed === 1522.50, `Quotation total correctly calculated: 1522.50 AED (got ${quotation1.totalAmountAed})`);
  passedAssertions += 3;

  // Verify SR remains InProgress (4) or Quoted (3) and strictly NOT completed
  const srAfterQuoteRes = await fetch(`${API_BASE}/servicerequests/${sr1.id}`, {
    headers: { 'Authorization': `Bearer ${techAuth.token}` }
  });
  const srAfterQuote = await srAfterQuoteRes.json();
  assert(srAfterQuote.status === 4 || srAfterQuote.status === 'InProgress' || srAfterQuote.status === 3 || srAfterQuote.status === 'Quoted', `SR status remains active InProgress / 4 (got ${srAfterQuote.status})`);
  assert(!isServiceRequestCompleted(srAfterQuote.status), 'SR after quotation creation is strictly NOT completed');
  passedAssertions += 2;

  // Approve Quotation -> Returns SR to InProgress (4)
  const approveQuoteRes = await fetch(`${API_BASE}/quotations/${quotation1.id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminAuth.token}` },
    body: JSON.stringify({ status: 3 }) // 3 = Approved
  });
  assert(approveQuoteRes.ok, `Quotation status updated to Approved (HTTP ${approveQuoteRes.status})`);
  const approvedQuote = await approveQuoteRes.json();
  assert(approvedQuote.status === 'Approved' || approvedQuote.status === 3, 'Quotation is Approved');
  passedAssertions += 2;

  // -------------------------------------------------------------------------
  // FLOW 6: Quotation -> Final Invoice Conversion & Atomic Completion
  // -------------------------------------------------------------------------
  console.log('\n--- FLOW 6: Quotation -> Final Invoice Conversion Flow ---');
  
  const createInvRes = await fetch(`${API_BASE}/invoices`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminAuth.token}` },
    body: JSON.stringify({
      quotationId: quotation1.id,
      notes: 'Final commercial invoice issued upon successful client handover.'
    })
  });
  assert(createInvRes.ok, `Invoice created from Quotation (HTTP ${createInvRes.status})`);
  const invoice1 = await createInvRes.json();
  assert(invoice1.serviceRequestId === sr1.id, `Invoice linked to SR #${sr1.id}`);
  assert(invoice1.quotationId === quotation1.id, `Invoice linked to Quotation #${quotation1.id}`);
  assert(invoice1.totalAmountAed === 1522.50, `Invoice total matches proposal: 1522.50 AED`);
  passedAssertions += 4;

  // Verify SR is now AUTHORITATIVELY COMPLETED in DB
  const srCompletedRes = await fetch(`${API_BASE}/servicerequests/${sr1.id}`, {
    headers: { 'Authorization': `Bearer ${adminAuth.token}` }
  });
  const srCompleted = await srCompletedRes.json();
  assert(srCompleted.status === 6 || srCompleted.status === 'Completed', `SR status is now Completed / 6 (got ${srCompleted.status})`);
  assert(srCompleted.closedAt !== null && srCompleted.closedAt !== undefined, 'SR closedAt timestamp is populated');
  assert(isServiceRequestCompleted(srCompleted.status), 'isServiceRequestCompleted(sr.status) evaluates to TRUE');
  passedAssertions += 3;

  // -------------------------------------------------------------------------
  // FLOW 7: Direct Service Completion Without Quotation Flow
  // -------------------------------------------------------------------------
  console.log('\n--- FLOW 7: Direct Service Completion (No Quotation Flow) ---');
  
  const createSr2Res = await fetch(`${API_BASE}/servicerequests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminAuth.token}` },
    body: JSON.stringify({
      businessName: 'Atlantis The Royal Palm',
      contactPerson: 'Facility Manager Sarah Connor',
      phone: '+971501119988',
      locationArea: 'Palm Jumeirah, Dubai, UAE',
      problemDescription: 'Commercial laundry chemical dosing pump peristaltic tube burst',
      equipmentType: 'Dosing Pump',
      equipmentModel: 'Seko WashMulti',
      priority: 2,
      serviceType: 2,
    })
  });
  const sr2 = await createSr2Res.json();
  await fetch(`${API_BASE}/servicerequests/${sr2.id}/assign-staff`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminAuth.token}` },
    body: JSON.stringify({ staffMemberId: 1 })
  });
  await fetch(`${API_BASE}/servicerequests/${sr2.id}/start-work`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${techAuth.token}` }
  });
  await fetch(`${API_BASE}/servicerequests/${sr2.id}/diagnosis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
    body: JSON.stringify({
      diagnosticFindings: 'Ruptured peristaltic pump tube due to chemical fatigue.',
      recommendedScope: 'Replaced tubing with Santoprene chemical-resistant tube and recalibrated flow rate.',
      estimatedLaborHours: 1.5
    })
  });

  // Direct Complete and Invoice
  const directCompleteRes = await fetch(`${API_BASE}/servicerequests/${sr2.id}/complete-and-invoice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
    body: JSON.stringify({
      laborCharge: 250.00,
      discountAmount: 0.00,
      completionNotes: 'Replaced peristaltic tube and verified 100% flow calibration on-site.',
      warrantyDuration: 30,
      warrantyUnit: 'Days',
      warrantyDescription: 'Warranty on Santoprene tubing replacement',
      immediatePayment: {
        amount: 262.50, // 250 + 5% VAT = 262.50
        paymentMethod: 'Cash',
        paymentReference: 'CASH-REC-7712'
      }
    })
  });
  assert(directCompleteRes.ok, `Direct Complete & Invoice succeeded (HTTP ${directCompleteRes.status})`);
  const completionResult = await directCompleteRes.json();
  assert(completionResult.serviceRequest.status === 6 || completionResult.serviceRequest.status === 'Completed', 'Direct completed SR is Completed / 6');
  assert(completionResult.invoice.quotationId === null || completionResult.invoice.quotationId === undefined, 'Direct invoice quotationId is NULL');
  assert(completionResult.invoice.totalAmountAed === 262.50, 'Direct invoice total is 262.50 AED (250 + 5% VAT)');
  assert(completionResult.invoice.status === 'Paid' || completionResult.invoice.status === 3, 'Invoice status is Paid / 3 upon full cash settlement');
  passedAssertions += 5;

  // -------------------------------------------------------------------------
  // FLOW 8: Payment & Settlement Matrix (Unpaid -> Partial -> Full)
  // -------------------------------------------------------------------------
  console.log('\n--- FLOW 8: Payment & Settlement Matrix Flow ---');
  
  // Unpaid check on invoice1 (from Flow 6)
  assert(invoice1.amountPaidAed === 0 || invoice1.amountPaidAed === null, 'Initial invoice amount paid is 0 AED');
  assert(invoice1.balanceDueAed === 1522.50, 'Initial balance due is 1522.50 AED');
  passedAssertions += 2;

  // Record Partial Payment (500 AED)
  const partPayRes = await fetch(`${API_BASE}/invoices/${invoice1.id}/payments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminAuth.token}` },
    body: JSON.stringify({
      amount: 500.00,
      paymentMethod: 'Credit Card',
      paymentReference: 'AUTH-CC-4991',
      notes: 'Partial card settlement'
    })
  });
  assert(partPayRes.ok, `Partial payment recorded (HTTP ${partPayRes.status})`);
  const partPayInv = await partPayRes.json();
  assert(partPayInv.amountPaidAed === 500.00, `Amount paid is 500.00 AED (got ${partPayInv.amountPaidAed})`);
  assert(partPayInv.balanceDueAed === 1022.50, `Balance due is 1022.50 AED (got ${partPayInv.balanceDueAed})`);
  assert(partPayInv.status === 'PartiallyPaid' || partPayInv.status === 2, `Invoice status is PartiallyPaid / 2 (got ${partPayInv.status})`);
  passedAssertions += 4;

  // Record Full Remaining Payment (1022.50 AED)
  const fullPayRes = await fetch(`${API_BASE}/invoices/${invoice1.id}/payments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminAuth.token}` },
    body: JSON.stringify({
      amount: 1022.50,
      paymentMethod: 'Bank Transfer',
      paymentReference: 'CBD-FT-8831',
      notes: 'Final balance settlement'
    })
  });
  assert(fullPayRes.ok, `Full remaining payment recorded (HTTP ${fullPayRes.status})`);
  const fullPayInv = await fullPayRes.json();
  assert(fullPayInv.amountPaidAed === 1522.50, `Total amount paid is 1522.50 AED (got ${fullPayInv.amountPaidAed})`);
  assert(fullPayInv.balanceDueAed === 0.00, `Balance due is 0.00 AED (got ${fullPayInv.balanceDueAed})`);
  assert(fullPayInv.status === 'Paid' || fullPayInv.status === 3, `Invoice status is Paid / 3 (got ${fullPayInv.status})`);
  passedAssertions += 4;

  // -------------------------------------------------------------------------
  // FLOW 9: Concurrency & Duplicate Protection
  // -------------------------------------------------------------------------
  console.log('\n--- FLOW 9: Concurrency & Duplicate Protection Flow ---');
  
  // Create another SR for concurrency test
  const createSr3Res = await fetch(`${API_BASE}/servicerequests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminAuth.token}` },
    body: JSON.stringify({
      businessName: 'Marriott Downtown Dubai',
      contactPerson: 'Lead Engineer Rashid',
      phone: '+971508822334',
      locationArea: 'Downtown, Dubai',
      problemDescription: 'Extraction fan inverter vibration test',
      priority: 2,
    })
  });
  const sr3 = await createSr3Res.json();
  await fetch(`${API_BASE}/servicerequests/${sr3.id}/assign-staff`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminAuth.token}` },
    body: JSON.stringify({ staffMemberId: 1 })
  });
  await fetch(`${API_BASE}/servicerequests/${sr3.id}/start-work`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${techAuth.token}` }
  });
  await fetch(`${API_BASE}/servicerequests/${sr3.id}/diagnosis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
    body: JSON.stringify({
      diagnosticFindings: 'Vibration detected in secondary impeller bearing.',
      recommendedScope: 'Impeller dynamic balancing and re-seating.',
      estimatedLaborHours: 2.0
    })
  });

  // Launch two simultaneous complete-and-invoice calls
  const payload = {
    laborCharge: 300.00,
    completionNotes: 'Dynamic balancing verified with accelerometer.',
  };

  const [resA, resB] = await Promise.all([
    fetch(`${API_BASE}/servicerequests/${sr3.id}/complete-and-invoice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
      body: JSON.stringify(payload)
    }),
    fetch(`${API_BASE}/servicerequests/${sr3.id}/complete-and-invoice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
      body: JSON.stringify(payload)
    })
  ]);

  const results = [resA.status, resB.status];
  const okCount = results.filter(s => s === 200).length;
  const conflictCount = results.filter(s => s === 400 || s === 409).length;
  assert(okCount === 1, `Exactly ONE concurrent completion succeeded (HTTP 200 count: ${okCount})`);
  assert(conflictCount === 1, `Duplicate concurrent completion was rejected (HTTP 400/409 count: ${conflictCount})`);
  passedAssertions += 2;

  // -------------------------------------------------------------------------
  // FLOW 10: Ghost Action Guards on Completed Jobs
  // -------------------------------------------------------------------------
  console.log('\n--- FLOW 10: Ghost Action Guards on Completed Jobs ---');
  
  // 1. Cannot start work on already completed job
  const blockedStartRes = await fetch(`${API_BASE}/servicerequests/${sr1.id}/start-work`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${techAuth.token}` }
  });
  assert(blockedStartRes.status === 400 || blockedStartRes.status === 409, `Start Work on completed job rejected with HTTP 400/409 (got ${blockedStartRes.status})`);
  passedAssertions++;

  // 2. Cannot modify diagnosis on completed job
  const blockedDiagRes = await fetch(`${API_BASE}/servicerequests/${sr1.id}/diagnosis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
    body: JSON.stringify({ diagnosticFindings: 'New findings', recommendedScope: 'New scope' })
  });
  assert(blockedDiagRes.status === 400 || blockedDiagRes.status === 409, `Diagnosis modification on completed job rejected with HTTP 400/409 (got ${blockedDiagRes.status})`);
  passedAssertions++;

  // 3. Cannot create quotation on completed job
  const blockedQuoteRes = await fetch(`${API_BASE}/quotations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techAuth.token}` },
    body: JSON.stringify({
      serviceRequestId: sr1.id,
      items: [{ itemDescription: 'Spare Part', quantity: 1, unitPriceAed: 100, itemType: 'Part' }]
    })
  });
  assert(blockedQuoteRes.status === 400 || blockedQuoteRes.status === 409, `Quotation creation on completed job rejected with HTTP 400/409 (got ${blockedQuoteRes.status})`);
  passedAssertions++;

  console.log('\n========================================================================');
  console.log(`🎉 ALL ${passedAssertions} WORKFLOW INTEGRITY ASSERTIONS PASSED 100%!`);
  console.log('========================================================================\n');
}

runSuite().catch(err => {
  console.error('\n❌ Test suite execution failed:', err);
  process.exit(1);
});
