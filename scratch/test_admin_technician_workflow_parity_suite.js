/**
 * MAGNAVOLT — Critical Admin & Technician Workflow Parity Test Suite
 * 
 * Tests:
 * FLOW A — Technician-Led Workflow -> Admin Inspection & Dashboard Integrity
 * FLOW B — Admin-Led Commercial Workflow -> Quotation -> Final Invoice -> Tech Inspection
 * FLOW C — Admin Direct Final Invoice & Completion (Immediate Partial & Full Payment)
 * FLOW D — Inventory Cross-Portal Integrity (Parts add/edit/remove, 0 double deduction)
 * FLOW E — Payment Settlement Cross-Portal Synchronization
 * FLOW F — Cross-Portal Concurrency Race Test (Admin & Tech simultaneous completion)
 * FLOW G — Completed Job Protection (Block restart, re-diagnose, duplicate completion, duplicate invoice)
 */

const API_BASE = 'http://localhost:5042/api';

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`  ✅ [PASS] ${message}`);
    passedTests++;
  } else {
    console.error(`  ❌ [FAIL] ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function login(username, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (!res.ok) throw new Error(`Login failed for ${username}: ${res.statusText}`);
  const data = await res.json();
  return data.token;
}

async function createServiceRequest(adminToken, custom = {}) {
  const payload = {
    businessName: custom.companyName || 'Al Futtaim Logistics Hub',
    contactPerson: custom.contactPerson || 'Rashid Al Nuaimi',
    phone: custom.customerPhone || '+971 50 111 2233',
    locationArea: custom.serviceAddress || 'Jebel Ali Free Zone, Dubai',
    problemDescription: custom.problemDescription || 'Main refrigeration chiller tripping high pressure switch',
    priority: custom.priority !== undefined ? custom.priority : 2,
  };
  const res = await fetch(`${API_BASE}/servicerequests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Failed to create SR: ${txt}`);
  }
  const sr = await res.json();

  // Assign to technician (staff member id 1 = Ahmed)
  const assignRes = await fetch(`${API_BASE}/servicerequests/${sr.id}/assign-staff`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({ staffMemberId: 1 })
  });
  if (!assignRes.ok) throw new Error(`Failed to assign staff to SR ${sr.id}`);

  return sr;
}

async function startWork(token, srId) {
  const res = await fetch(`${API_BASE}/servicerequests/${srId}/start-work`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Failed to start work on ${srId}`);
  return await res.json();
}

async function recordDiagnosis(token, srId, custom = {}) {
  const res = await fetch(`${API_BASE}/servicerequests/${srId}/diagnosis`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      diagnosticFindings: custom.findings || 'Compressor contactor pitting and thermal overload relay malfunction',
      recommendedScope: custom.scope || 'Replace contactor PRT-ELX-001 and thermal relay, test under 100% capacity',
      estimatedLaborHours: custom.hours || 2.0
    })
  });
  if (!res.ok) throw new Error(`Failed to record diagnosis on ${srId}`);
  return await res.json();
}

async function addPartToSR(token, srId, partId, qty) {
  const res = await fetch(`${API_BASE}/servicerequests/${srId}/parts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      partId: partId,
      quantity: qty
    })
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to add part to SR ${srId}: ${err}`);
  }
  return await res.json();
}

async function createQuotation(token, payload) {
  const res = await fetch(`${API_BASE}/quotations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to create quotation: ${err}`);
  }
  return await res.json();
}

async function convertQuotationToInvoice(token, quotationId, paymentTerms = 'Net 30 Days') {
  const res = await fetch(`${API_BASE}/invoices`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      quotationId: quotationId,
      paymentTerms: paymentTerms
    })
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function completeAndInvoice(token, srId, payload) {
  const res = await fetch(`${API_BASE}/servicerequests/${srId}/complete-and-invoice`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function getServiceRequest(token, srId) {
  const res = await fetch(`${API_BASE}/servicerequests/${srId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Failed to fetch SR ${srId}`);
  return await res.json();
}

async function getInvoice(token, invoiceId) {
  const res = await fetch(`${API_BASE}/invoices/${invoiceId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Failed to fetch Invoice ${invoiceId}`);
  return await res.json();
}

async function recordInvoicePayment(token, invoiceId, payload) {
  const res = await fetch(`${API_BASE}/invoices/${invoiceId}/payments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function getPartStock(token, partId) {
  const res = await fetch(`${API_BASE}/parts/${partId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Failed to fetch part ${partId}`);
  const part = await res.json();
  return part.stockQuantity;
}

async function getStockMovementsCount(token, partId) {
  const res = await fetch(`${API_BASE}/parts/${partId}/movements`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) return 0;
  const history = await res.json();
  return history.length;
}

async function getDashboardSummary(token) {
  const res = await fetch(`${API_BASE}/dashboard/summary`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to fetch dashboard summary');
  return await res.json();
}

async function runParitySuite() {
  console.log('================================================================');
  console.log('🚀 MAGNAVOLT — CRITICAL ADMIN & TECHNICIAN WORKFLOW PARITY SUITE');
  console.log('================================================================\n');

  const adminToken = await login('admin', 'admin123');
  const techToken = await login('tech.ahmed', 'admin123');

  console.log('🔑 Authentication successful for Admin and Technician.\n');

  // --------------------------------------------------------------------------
  // FLOW A: Technician-Led Workflow -> Admin Inspection & Dashboard Integrity
  // --------------------------------------------------------------------------
  console.log('▶ TEST 1 [FLOW A]: Technician-Led Flow -> Admin Inspection');
  {
    const sr = await createServiceRequest(adminToken, {
      companyName: 'Emirates Engineering Hub A',
      problemDescription: 'Centrifugal pump mechanical seal failure'
    });

    // Tech starts work & diagnoses
    await startWork(techToken, sr.id);
    await recordDiagnosis(techToken, sr.id);
    await addPartToSR(techToken, sr.id, 1, 1);

    // Tech creates quotation
    const quote = await createQuotation(techToken, {
      serviceRequestId: sr.id,
      discountAmountAed: 50.00,
      validityDays: 30,
      notes: 'Flow A Quote',
      items: [
        { partId: 1, itemDescription: 'Heavy Duty Contactor', quantity: 1, unitPriceAed: 350.00 },
        { partId: null, itemDescription: 'Site Calibration & Testing Labor', quantity: 1, unitPriceAed: 400.00 }
      ]
    });
    assert(quote && quote.id > 0, 'Technician successfully creates commercial proposal');

    // Admin inspects SR in real-time -> must be active InProgress (4)
    const adminSrCheck = await getServiceRequest(adminToken, sr.id);
    assert(adminSrCheck.status === 4 || adminSrCheck.status === 'InProgress', 'Admin sees SR as InProgress (4) during active quoting');

    // Technician completes & invoices with Cash payment
    const completionRes = await completeAndInvoice(techToken, sr.id, {
      quotationId: quote.id,
      completionNotes: 'Replaced contactor, tested under full load. 0 leaks.',
      paymentTerms: 'Immediate Cash',
      immediatePayment: {
        amount: 735.00, // (350+400 - 50 = 700 + 5% VAT = 735)
        paymentMethod: 'Cash',
        paymentReference: 'CASH-REC-FLOWA',
        notes: 'Collected field cash settlement.'
      },
      warrantyDuration: 90,
      warrantyUnit: 'Days',
      warrantyDescription: 'Commercial parts warranty'
    });

    assert(completionRes.ok, `Tech completeAndInvoice succeeded: ${JSON.stringify(completionRes.data)}`);
    assert(completionRes.data.serviceRequest.status === 6 || completionRes.data.serviceRequest.status === 'Completed', 'SR is marked Completed (6)');
    assert(Boolean(completionRes.data.serviceRequest.closedAt), 'ClosedAt is populated');

    // Admin inspects SR post-completion
    const adminSrPost = await getServiceRequest(adminToken, sr.id);
    assert(adminSrPost.status === 6 || adminSrPost.status === 'Completed', 'Admin immediately sees SR Completed (6)');
    assert(Boolean(adminSrPost.closedAt), 'Admin sees valid ClosedAt timestamp');

    // Verify invoice settlement
    const inv = await getInvoice(adminToken, completionRes.data.invoice.id);
    assert(inv.status === 3 || inv.status === 'Paid', 'Admin verifies invoice is Paid in full');
    assert(inv.balanceDueAed === 0, 'Admin verifies BalanceDue is 0.00 AED');
  }
  console.log('✅ TEST 1 Passed.\n');

  // --------------------------------------------------------------------------
  // FLOW B: Admin-Led Commercial Workflow -> Quotation -> Final Invoice
  // --------------------------------------------------------------------------
  console.log('▶ TEST 2 [FLOW B]: Admin-Led Commercial Workflow -> Quotation -> Final Invoice');
  {
    const sr = await createServiceRequest(adminToken, {
      companyName: 'Dubai Industrial Assets B',
      problemDescription: 'Inverter drive cooling fan seized'
    });

    await startWork(techToken, sr.id);
    await recordDiagnosis(techToken, sr.id);

    // Admin creates quotation
    const quote = await createQuotation(adminToken, {
      serviceRequestId: sr.id,
      discountAmountAed: 0,
      validityDays: 14,
      notes: 'Admin pre-bill proposal',
      items: [
        { partId: 2, itemDescription: 'Cooling Blower Unit', quantity: 1, unitPriceAed: 600.00 },
        { partId: null, itemDescription: 'Technical Labor & Inverter Flash', quantity: 1, unitPriceAed: 300.00 }
      ]
    });
    assert(quote && quote.id > 0, 'Admin successfully created quotation');

    // Admin converts Quotation to Final Invoice via from-quotation endpoint
    const convRes = await convertQuotationToInvoice(adminToken, quote.id, 'Net 30 Days');
    assert(convRes.ok, `Admin converted quotation to invoice: ${convRes.status}`);

    const newInvoice = convRes.data;
    assert(newInvoice.quotationId === quote.id, 'Invoice links to source QuotationId');
    assert(newInvoice.serviceRequestId === sr.id, 'Invoice links to source ServiceRequestId');

    // Verify atomic SR completion
    const srAfterAdminConv = await getServiceRequest(adminToken, sr.id);
    assert(srAfterAdminConv.status === 6 || srAfterAdminConv.status === 'Completed', 'SR atomically marked Completed (6) upon Admin quotation conversion');
    assert(Boolean(srAfterAdminConv.closedAt), 'SR ClosedAt is populated');

    // Technician verifies final state
    const techSrCheck = await getServiceRequest(techToken, sr.id);
    assert(techSrCheck.status === 6 || techSrCheck.status === 'Completed', 'Technician sees Completed status');
  }
  console.log('✅ TEST 2 Passed.\n');

  // --------------------------------------------------------------------------
  // FLOW C: Admin Direct Final Invoice & Completion
  // --------------------------------------------------------------------------
  console.log('▶ TEST 3 [FLOW C]: Admin Direct Final Invoice & Completion (Partial Payment)');
  {
    const sr = await createServiceRequest(adminToken, {
      companyName: 'Al Quoz Facilities Management C',
      problemDescription: 'Air handling unit drive belt broken'
    });

    await startWork(techToken, sr.id);
    await recordDiagnosis(techToken, sr.id);
    await addPartToSR(adminToken, sr.id, 2, 1);

    // Admin executes Direct Complete & Invoice with Partial Payment (Card)
    const completionRes = await completeAndInvoice(adminToken, sr.id, {
      laborCharge: 250.00,
      completionNotes: 'Drive belt replaced and tensioned to manufacturer spec by Admin on-site review.',
      paymentTerms: 'Partial Settlement',
      immediatePayment: {
        amount: 300.00, // Partial payment
        paymentMethod: 'Card',
        paymentReference: 'POS-AUTH-9912',
        notes: 'Partial POS card swipe at client desk'
      },
      warrantyDuration: 90,
      warrantyUnit: 'Days',
      warrantyDescription: 'Belt OEM warranty'
    });

    assert(completionRes.ok, `Admin direct completeAndInvoice succeeded: ${completionRes.status}`);
    assert(completionRes.data.serviceRequest.status === 6 || completionRes.data.serviceRequest.status === 'Completed', 'SR is Completed (6)');

    // Verify partial payment state on Invoice
    const invoiceId = completionRes.data.invoice.id;
    const inv = await getInvoice(adminToken, invoiceId);
    assert(inv.status === 2 || inv.status === 'PartiallyPaid', 'Invoice status is PartiallyPaid (2)');
    assert(inv.amountPaidAed === 300.00, 'Invoice AmountPaid is 300.00 AED');
    assert(inv.balanceDueAed > 0, 'Invoice BalanceDue reflects remaining unpaid balance');

    // Technician inspects invoice
    const techInv = await getInvoice(techToken, invoiceId);
    assert(techInv.status === 2 || techInv.status === 'PartiallyPaid', 'Technician sees identical PartiallyPaid status');
    assert(techInv.amountPaidAed === 300.00, 'Technician sees identical AmountPaid 300.00 AED');
  }
  console.log('✅ TEST 3 Passed.\n');

  // --------------------------------------------------------------------------
  // FLOW D: Inventory Cross-Portal Integrity
  // --------------------------------------------------------------------------
  console.log('▶ TEST 4 [FLOW D]: Inventory Cross-Portal Integrity');
  {
    const partId = 1;
    const initialStock = await getPartStock(adminToken, partId);
    const initialMovements = await getStockMovementsCount(adminToken, partId);

    const sr = await createServiceRequest(adminToken, {
      companyName: 'Inventory Test Corp D',
      problemDescription: 'Spare part consumption integrity test'
    });

    await startWork(techToken, sr.id);
    await recordDiagnosis(techToken, sr.id);

    // 1. Tech adds 1 part
    await addPartToSR(techToken, sr.id, partId, 1);
    const stockAfterTechAdd = await getPartStock(adminToken, partId);
    assert(stockAfterTechAdd === initialStock - 1, 'Stock deducted by 1 on Tech part addition');

    const movAfterTechAdd = await getStockMovementsCount(adminToken, partId);
    assert(movAfterTechAdd === initialMovements + 1, 'Exactly 1 StockMovement recorded on Tech part addition');

    // 2. Admin adds 1 part
    await addPartToSR(adminToken, sr.id, partId, 1);
    const stockAfterAdminAdd = await getPartStock(adminToken, partId);
    assert(stockAfterAdminAdd === initialStock - 2, 'Stock deducted by 1 on Admin part addition');

    const movAfterAdminAdd = await getStockMovementsCount(adminToken, partId);
    assert(movAfterAdminAdd === initialMovements + 2, 'Exactly 1 StockMovement recorded on Admin part addition');

    // 3. Create Quotation -> Stock MUST NOT change
    const quote = await createQuotation(adminToken, {
      serviceRequestId: sr.id,
      discountAmountAed: 0,
      validityDays: 30,
      notes: 'Inventory test quote',
      items: [{ partId: partId, itemDescription: 'Part PRT-001', quantity: 2, unitPriceAed: 350.00 }]
    });

    const stockAfterQuote = await getPartStock(adminToken, partId);
    assert(stockAfterQuote === stockAfterAdminAdd, 'Quotation creation does NOT deduct inventory');

    // 4. Generate Final Invoice & Complete -> Stock MUST NOT change
    await completeAndInvoice(adminToken, sr.id, {
      quotationId: quote.id,
      completionNotes: 'Inventory verification complete.',
      paymentTerms: 'Net 30 Days'
    });

    const stockAfterInvoice = await getPartStock(adminToken, partId);
    assert(stockAfterInvoice === stockAfterAdminAdd, 'Final Invoice generation does NOT double-deduct inventory');

    const movAfterInvoice = await getStockMovementsCount(adminToken, partId);
    assert(movAfterInvoice === movAfterAdminAdd, 'Zero duplicate StockMovements logged during Final Invoicing');
  }
  console.log('✅ TEST 4 Passed.\n');

  // --------------------------------------------------------------------------
  // FLOW E: Payment Settlement Synchronization
  // --------------------------------------------------------------------------
  console.log('▶ TEST 5 [FLOW E]: Payment Settlement Cross-Portal Synchronization');
  {
    const sr = await createServiceRequest(adminToken, {
      companyName: 'Payment Sync Corp E',
      problemDescription: 'Hydraulic pack valve block replacement'
    });

    await startWork(techToken, sr.id);
    await recordDiagnosis(techToken, sr.id);

    // Issue invoice on terms (Unpaid)
    const compRes = await completeAndInvoice(adminToken, sr.id, {
      laborCharge: 400.00,
      completionNotes: 'Hydraulic pack tested at 250 Bar.',
      paymentTerms: 'Net 15 Days'
    });
    assert(compRes.ok, `Invoice issued on terms: ${JSON.stringify(compRes.data)}`);

    const invoiceId = compRes.data.invoice.id;
    const invInitial = await getInvoice(adminToken, invoiceId);
    assert(invInitial.status === 1 || invInitial.status === 'Issued', 'Initial status is Issued / Unpaid');
    assert(invInitial.amountPaidAed === 0, 'AmountPaid is 0.00');

    // Admin records 50% partial payment
    const halfAmount = Math.round((invInitial.totalAmountAed / 2) * 100) / 100;
    const payRes1 = await recordInvoicePayment(adminToken, invoiceId, {
      amount: halfAmount,
      paymentMethod: 'Bank Transfer',
      paymentReference: 'TXN-BANK-5521',
      notes: '50% advance bank transfer'
    });
    assert(payRes1.ok, 'Admin recorded partial payment');

    // Technician checks invoice
    const techInvPart = await getInvoice(techToken, invoiceId);
    assert(techInvPart.status === 2 || techInvPart.status === 'PartiallyPaid', 'Technician sees PartiallyPaid status');
    assert(Math.abs(techInvPart.amountPaidAed - halfAmount) < 0.01, 'Technician sees correct AmountPaid');

    // Admin records remaining balance
    const remainingBalance = techInvPart.balanceDueAed;
    const payRes2 = await recordInvoicePayment(adminToken, invoiceId, {
      amount: remainingBalance,
      paymentMethod: 'Cheque',
      paymentReference: 'CHQ-881920',
      notes: 'Final settlement cheque'
    });
    assert(payRes2.ok, 'Admin recorded final payment');

    // Both portals verify Paid in full
    const adminFinalInv = await getInvoice(adminToken, invoiceId);
    const techFinalInv = await getInvoice(techToken, invoiceId);

    assert(adminFinalInv.status === 3 || adminFinalInv.status === 'Paid', 'Admin sees Paid status (3)');
    assert(techFinalInv.status === 3 || techFinalInv.status === 'Paid', 'Technician sees Paid status (3)');
    assert(adminFinalInv.balanceDueAed === 0, 'Admin sees BalanceDue = 0.00');
    assert(techFinalInv.balanceDueAed === 0, 'Technician sees BalanceDue = 0.00');
  }
  console.log('✅ TEST 5 Passed.\n');

  // --------------------------------------------------------------------------
  // FLOW F: Concurrency Race Test (Admin & Tech Simultaneous Completion)
  // --------------------------------------------------------------------------
  console.log('▶ TEST 6 [FLOW F]: Cross-Portal Concurrency Race Test');
  {
    const sr = await createServiceRequest(adminToken, {
      companyName: 'Concurrency Test Hub F',
      problemDescription: 'High temperature sensor faulty'
    });

    await startWork(techToken, sr.id);
    await recordDiagnosis(techToken, sr.id);

    // Fire simultaneous completion requests from Admin and Tech
    const payload = {
      laborCharge: 400.00,
      completionNotes: 'Concurrent race test payload',
      paymentTerms: 'Net 30 Days'
    };

    const [adminAttempt, techAttempt] = await Promise.all([
      completeAndInvoice(adminToken, sr.id, payload),
      completeAndInvoice(techToken, sr.id, payload)
    ]);

    const successes = [adminAttempt, techAttempt].filter(r => r.ok);
    const failures = [adminAttempt, techAttempt].filter(r => !r.ok);

    assert(successes.length === 1, `Exactly 1 concurrent completion succeeded (Got ${successes.length})`);
    assert(failures.length === 1, `Exactly 1 concurrent completion failed safely (Got ${failures.length})`);

    // Verify SR state is clean Completed
    const finalSr = await getServiceRequest(adminToken, sr.id);
    assert(finalSr.status === 6 || finalSr.status === 'Completed', 'SR is Completed (6)');
  }
  console.log('✅ TEST 6 Passed.\n');

  // --------------------------------------------------------------------------
  // FLOW G: Completed Job Protection
  // --------------------------------------------------------------------------
  console.log('▶ TEST 7 [FLOW G]: Completed Job Protection');
  {
    const sr = await createServiceRequest(adminToken, {
      companyName: 'Lockdown Protected Corp G',
      problemDescription: 'Control panel emergency switch replacement'
    });

    await startWork(techToken, sr.id);
    await recordDiagnosis(techToken, sr.id);
    await completeAndInvoice(adminToken, sr.id, {
      laborCharge: 400.00,
      completionNotes: 'Completed and locked down.',
      paymentTerms: 'Net 30 Days'
    });

    // 1. Attempt to restart work -> Must fail (400)
    const restartRes = await fetch(`${API_BASE}/servicerequests/${sr.id}/start-work`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${techToken}` }
    });
    assert(!restartRes.ok, 'Restarting completed job is blocked (400)');

    // 2. Attempt to record diagnosis -> Must fail (400)
    const reDiagRes = await fetch(`${API_BASE}/servicerequests/${sr.id}/diagnosis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techToken}` },
      body: JSON.stringify({ diagnosticFindings: 'Invalid', recommendedScope: 'Invalid', estimatedLaborHours: 1 })
    });
    assert(!reDiagRes.ok, 'Re-diagnosing completed job is blocked (400)');

    // 3. Attempt duplicate completion -> Must fail (400)
    const dupComp = await completeAndInvoice(adminToken, sr.id, {
      laborCharge: 400.00,
      completionNotes: 'Duplicate attempt',
      paymentTerms: 'Net 30 Days'
    });
    assert(!dupComp.ok, 'Duplicate completion is blocked with error');

    // 4. Attempt to add spare parts -> Must fail (400)
    const partRes = await fetch(`${API_BASE}/servicerequests/${sr.id}/parts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techToken}` },
      body: JSON.stringify({ partId: 1, quantity: 1 })
    });
    assert(!partRes.ok, 'Adding spare parts to completed job is blocked (400)');
  }
  console.log('✅ TEST 7 Passed.\n');

  // --------------------------------------------------------------------------
  // Financial Dashboard Integrity
  // --------------------------------------------------------------------------
  console.log('▶ TEST 8: Financial Dashboard Revenue Source of Truth');
  {
    const summary = await getDashboardSummary(adminToken);
    assert(summary.totalInvoicedAed > 0, `Total Invoiced AED is positive: ${summary.totalInvoicedAed.toFixed(2)} AED`);
    assert(summary.totalReceivedAed >= 0, `Total Received AED is positive: ${summary.totalReceivedAed.toFixed(2)} AED`);
    assert(summary.totalOutstandingAed >= 0, `Total Outstanding AED is positive: ${summary.totalOutstandingAed.toFixed(2)} AED`);
    assert(summary.completedServiceRequests > 0, `Completed Service Requests count tracked: ${summary.completedServiceRequests}`);
  }
  console.log('✅ TEST 8 Passed.\n');

  console.log('================================================================');
  console.log(`🎉 ALL PARITY TESTS PASSED! (${passedTests}/${totalTests} Assertions Successful)`);
  console.log('================================================================\n');
}

runParitySuite().catch(err => {
  console.error('\n💥 TEST SUITE EXECUTION FAILED:', err);
  process.exit(1);
});
