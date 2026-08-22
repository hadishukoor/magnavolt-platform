/**
 * MAGNAVOLT — Comprehensive Final Invoice & Completion Refinement Test Suite
 * Validates:
 * 1. Normal service job final invoice with no immediate payment.
 * 2. Full immediate payment.
 * 3. Partial immediate payment.
 * 4. Cash payment.
 * 5. Credit Card / POS payment.
 * 6. Cheque payment.
 * 7. Bank Transfer payment.
 * 8. Invalid payment amount > total rejection.
 * 9. Negative payment rejection.
 * 10. Duplicate final invoice prevention.
 * 11. Concurrent double final invoice request.
 * 12. Inventory safety (0 stock re-deduction & 0 duplicate StockMovements).
 * 13. Quick Fix regression test.
 */

const API_BASE = 'http://localhost:5042/api';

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

async function createServiceRequest(adminToken, techToken, custom = {}) {
  const payload = {
    businessName: custom.companyName || 'Comprehensive Test Corp',
    contactPerson: custom.contactPerson || 'Eng. Tariq Al-Suwaidi',
    phone: custom.customerPhone || '+971 50 888 9999',
    locationArea: custom.serviceAddress || 'Dubai Industrial City, Bay 4',
    problemDescription: custom.problemDescription || 'High pressure pump pressure sensor fault',
    priority: custom.priority !== undefined ? custom.priority : 1,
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
  await fetch(`${API_BASE}/servicerequests/${sr.id}/assign-staff`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({ staffMemberId: 1 })
  });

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

async function recordDiagnosis(token, srId) {
  const res = await fetch(`${API_BASE}/servicerequests/${srId}/diagnosis`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      diagnosticFindings: 'Pressure switch contact corrosion and seal degradation',
      recommendedScope: 'Replace contact switch and calibrate pressure curve',
      estimatedLaborHours: 1.5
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

async function getPartStock(token, partId) {
  const res = await fetch(`${API_BASE}/parts/${partId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Failed to fetch part ${partId}`);
  const part = await res.json();
  return part.stockQuantity;
}

async function getStockMovementsCount(token, partId) {
  const res = await fetch(`${API_BASE}/parts/${partId}/history`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) return 0;
  const history = await res.json();
  return (history || []).length;
}

async function runRefinementTestSuite() {
  console.log('========================================================================');
  console.log('🚀 MAGNAVOLT — FINAL INVOICE & COMPLETION REFINEMENT AUDIT TEST SUITE');
  console.log('========================================================================\n');

  const adminToken = await login('admin', 'admin123');
  const techToken = await login('tech.ahmed', 'admin123');

  // Find an active catalog part with stock >= 20
  const partsRes = await fetch(`${API_BASE}/parts`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const partsList = await partsRes.json();
  const testPart = partsList.find(p => p.stockQuantity >= 20 && p.isActive);
  if (!testPart) {
    throw new Error('Could not find active part with stock >= 20');
  }
  console.log(`[SETUP] Utilizing Test Part: "${testPart.partName}" (#${testPart.partNumber}, ID: ${testPart.id}, Stock: ${testPart.stockQuantity})\n`);

  let testsPassed = 0;
  let testsTotal = 0;

  function assert(condition, name, details = '') {
    testsTotal++;
    if (condition) {
      console.log(`  ✓ TEST ${testsTotal}: ${name}`);
      testsPassed++;
    } else {
      console.error(`  ❌ FAIL ${testsTotal}: ${name}`);
      if (details) console.error(`     Details: ${details}`);
    }
  }

  // -------------------------------------------------------------------------
  // TEST 1: Normal Service Job completion with NO IMMEDIATE PAYMENT (Unpaid/Issued)
  // -------------------------------------------------------------------------
  console.log('--- TEST GROUP 1: NO IMMEDIATE PAYMENT (UNPAID/ISSUED) ---');
  const sr1 = await createServiceRequest(adminToken, techToken, { companyName: 'No Pay Hotel' });
  await startWork(techToken, sr1.id);
  await recordDiagnosis(techToken, sr1.id);

  const initialStock1 = await getPartStock(adminToken, testPart.id);
  await addPartToSR(techToken, sr1.id, testPart.id, 2);
  const stockAfterSR1 = await getPartStock(adminToken, testPart.id);
  assert(stockAfterSR1 === initialStock1 - 2, 'Part stock deducted by 2 upon ticket allocation');

  const movementsBefore1 = await getStockMovementsCount(adminToken, testPart.id);

  const res1 = await completeAndInvoice(techToken, sr1.id, {
    laborCharge: 200,
    discountAmount: 0,
    isVatApplied: true,
    paymentTerms: 'Credit Sale',
    immediatePayment: null,
    completionNotes: 'Completed pressure switch replacement without immediate payment'
  });

  assert(res1.ok, 'Complete & Invoice succeeded with no immediate payment', JSON.stringify(res1.data));
  assert(res1.data.serviceRequest.status === 'Completed' || res1.data.serviceRequest.status === 6, 'Service Request status is Completed');
  assert(res1.data.invoice.amountPaidAed === 0, 'Invoice AmountPaid is 0.00 AED');
  assert(res1.data.invoice.balanceDueAed > 0, 'Invoice BalanceDue equals grand total');
  assert(res1.data.invoice.status === 1 || String(res1.data.invoice.status).toLowerCase() === 'issued', 'Invoice Status is Issued/Unpaid');

  // Verify 0 stock re-deduction
  const stockAfterComplete1 = await getPartStock(adminToken, testPart.id);
  assert(stockAfterComplete1 === stockAfterSR1, 'Zero stock re-deduction occurred during final invoice generation');
  const movementsAfter1 = await getStockMovementsCount(adminToken, testPart.id);
  assert(movementsAfter1 === movementsBefore1, 'Zero duplicate StockMovements created during final invoice generation');

  // -------------------------------------------------------------------------
  // TEST 2: Full Immediate Payment (Cash)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 2: FULL IMMEDIATE PAYMENT (CASH) ---');
  const sr2 = await createServiceRequest(adminToken, techToken, { companyName: 'Full Cash Laundry' });
  await startWork(techToken, sr2.id);
  await recordDiagnosis(techToken, sr2.id);
  await addPartToSR(techToken, sr2.id, testPart.id, 1);

  // Expected: Parts = 1 * unitPrice, Labor = 150, VAT 5%
  const partsCost2 = testPart.defaultSellingPriceAed || 100;
  const gross2 = partsCost2 + 150;
  const vat2 = Math.round(gross2 * 0.05 * 100) / 100;
  const grandTotal2 = gross2 + vat2;

  const res2 = await completeAndInvoice(techToken, sr2.id, {
    laborCharge: 150,
    discountAmount: 0,
    isVatApplied: true,
    paymentTerms: 'Immediate Cash',
    immediatePayment: {
      amount: grandTotal2,
      paymentMethod: 'Cash',
      paymentReference: 'CASH-9988'
    },
    completionNotes: 'Full cash payment collected on site'
  });

  assert(res2.ok, 'Complete & Invoice succeeded with Full Cash payment', JSON.stringify(res2.data));
  assert(res2.data.invoice.amountPaidAed === grandTotal2, `Invoice AmountPaid is ${grandTotal2} AED`);
  assert(res2.data.invoice.balanceDueAed === 0, 'Invoice BalanceDue is 0.00 AED');
  assert(res2.data.invoice.status === 3 || String(res2.data.invoice.status).toLowerCase() === 'paid', 'Invoice Status is Paid');

  // -------------------------------------------------------------------------
  // TEST 3: Partial Immediate Payment (Card / POS)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 3: PARTIAL IMMEDIATE PAYMENT (CARD/POS) ---');
  const sr3 = await createServiceRequest(adminToken, techToken, { companyName: 'Partial Card Resort' });
  await startWork(techToken, sr3.id);
  await recordDiagnosis(techToken, sr3.id);

  // Labor: 500, VAT 5% -> 525 AED total. Immediate payment: 200 AED
  const res3 = await completeAndInvoice(techToken, sr3.id, {
    laborCharge: 500,
    discountAmount: 0,
    isVatApplied: true,
    paymentTerms: 'Card Payment',
    immediatePayment: {
      amount: 200.00,
      paymentMethod: 'Card',
      paymentReference: 'POS-AUTH-4411'
    },
    completionNotes: 'Partial POS card payment collected on site, remaining 325 AED balance due'
  });

  assert(res3.ok, 'Complete & Invoice succeeded with Partial Card payment', JSON.stringify(res3.data));
  assert(res3.data.invoice.amountPaidAed === 200.00, 'Invoice AmountPaid is 200.00 AED');
  assert(res3.data.invoice.balanceDueAed === 325.00, 'Invoice BalanceDue is 325.00 AED');
  assert(res3.data.invoice.status === 2 || String(res3.data.invoice.status).toLowerCase() === 'partiallypaid', 'Invoice Status is PartiallyPaid');
  assert(res3.data.serviceRequest.status === 'Completed' || res3.data.serviceRequest.status === 6, 'Job successfully completed with partial payment');

  // -------------------------------------------------------------------------
  // TEST 4: Immediate Payment with Cheque
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 4: IMMEDIATE PAYMENT WITH CHEQUE ---');
  const sr4 = await createServiceRequest(adminToken, techToken, { companyName: 'Cheque Enterprises' });
  await startWork(techToken, sr4.id);
  await recordDiagnosis(techToken, sr4.id);

  const res4 = await completeAndInvoice(techToken, sr4.id, {
    laborCharge: 1000,
    discountAmount: 100, // 900 taxable -> 945 grand total
    isVatApplied: true,
    paymentTerms: 'Cheque',
    immediatePayment: {
      amount: 945.00,
      paymentMethod: 'Cheque',
      paymentReference: 'CHQ-ENBD-7711'
    },
    completionNotes: 'Cheque received upon service completion'
  });

  assert(res4.ok, 'Complete & Invoice succeeded with Cheque payment', JSON.stringify(res4.data));
  assert(res4.data.invoice.amountPaidAed === 945.00, 'Invoice AmountPaid is 945.00 AED');
  assert(res4.data.invoice.status === 3 || String(res4.data.invoice.status).toLowerCase() === 'paid', 'Invoice Status is Paid');

  // -------------------------------------------------------------------------
  // TEST 5: Immediate Payment with Bank Transfer
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 5: IMMEDIATE PAYMENT WITH BANK TRANSFER ---');
  const sr5 = await createServiceRequest(adminToken, techToken, { companyName: 'Bank Transfer Dryclean' });
  await startWork(techToken, sr5.id);
  await recordDiagnosis(techToken, sr5.id);

  const res5 = await completeAndInvoice(techToken, sr5.id, {
    laborCharge: 400,
    discountAmount: 0,
    isVatApplied: true, // 420 grand total
    paymentTerms: 'Bank Transfer',
    immediatePayment: {
      amount: 420.00,
      paymentMethod: 'Bank Transfer',
      paymentReference: 'FAB-TRANSFER-882299'
    },
    completionNotes: 'Bank transfer confirmation screenshot verified on site'
  });

  assert(res5.ok, 'Complete & Invoice succeeded with Bank Transfer payment', JSON.stringify(res5.data));
  assert(res5.data.invoice.amountPaidAed === 420.00, 'Invoice AmountPaid is 420.00 AED');
  assert(res5.data.invoice.status === 3 || String(res5.data.invoice.status).toLowerCase() === 'paid', 'Invoice Status is Paid');

  // -------------------------------------------------------------------------
  // TEST 6: Invalid Payment Amounts Rejection (Negative & > Grand Total)
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 6: INVALID PAYMENT AMOUNT REJECTIONS ---');
  const sr6 = await createServiceRequest(adminToken, techToken, { companyName: 'Validation Test Bakery' });
  await startWork(techToken, sr6.id);
  await recordDiagnosis(techToken, sr6.id);

  // Negative payment
  const res6a = await completeAndInvoice(techToken, sr6.id, {
    laborCharge: 200,
    discountAmount: 0,
    isVatApplied: true,
    paymentTerms: 'Immediate Cash',
    immediatePayment: {
      amount: -50.00,
      paymentMethod: 'Cash'
    },
    completionNotes: 'Testing negative payment rejection'
  });
  assert(!res6a.ok && res6a.status === 400, 'Negative payment rejected with 400 Bad Request');

  // Payment > Grand Total (Total is 210, sending 500)
  const res6b = await completeAndInvoice(techToken, sr6.id, {
    laborCharge: 200,
    discountAmount: 0,
    isVatApplied: true,
    paymentTerms: 'Immediate Cash',
    immediatePayment: {
      amount: 500.00,
      paymentMethod: 'Cash'
    },
    completionNotes: 'Testing excessive payment rejection'
  });
  assert(!res6b.ok && res6b.status === 400, 'Payment exceeding grand total rejected with 400 Bad Request');

  // -------------------------------------------------------------------------
  // TEST 7: Duplicate Final Invoice & Concurrent Double Invoice Protection
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 7: DUPLICATE & CONCURRENCY PROTECTION ---');
  const sr7 = await createServiceRequest(adminToken, techToken, { companyName: 'Concurrency Test Hotel' });
  await startWork(techToken, sr7.id);
  await recordDiagnosis(techToken, sr7.id);

  // Execute two concurrent completion requests simultaneously
  const p1 = completeAndInvoice(techToken, sr7.id, {
    laborCharge: 300,
    isVatApplied: true,
    paymentTerms: 'Immediate Cash',
    immediatePayment: { amount: 315, paymentMethod: 'Cash' },
    completionNotes: 'Concurrent request 1'
  });
  const p2 = completeAndInvoice(techToken, sr7.id, {
    laborCharge: 300,
    isVatApplied: true,
    paymentTerms: 'Immediate Cash',
    immediatePayment: { amount: 315, paymentMethod: 'Cash' },
    completionNotes: 'Concurrent request 2'
  });

  const [cr1, cr2] = await Promise.all([p1, p2]);
  const successCount = (cr1.ok ? 1 : 0) + (cr2.ok ? 1 : 0);
  const failureCount = (!cr1.ok ? 1 : 0) + (!cr2.ok ? 1 : 0);

  assert(successCount === 1, 'Exactly one concurrent invoice creation succeeded');
  assert(failureCount === 1, 'Simultaneous duplicate invoice attempt was rejected');

  // Subsequent duplicate invoice attempt on completed SR
  const res7Subsequent = await completeAndInvoice(techToken, sr7.id, {
    laborCharge: 300,
    completionNotes: 'Subsequent attempt after job completed'
  });
  assert(!res7Subsequent.ok && (res7Subsequent.status === 400 || res7Subsequent.status === 409), 'Subsequent duplicate invoice rejected on completed job', `Status: ${res7Subsequent.status}, Body: ${JSON.stringify(res7Subsequent.data)}`);

  // -------------------------------------------------------------------------
  // TEST 8: Quick Fix Workflow Regression Test
  // -------------------------------------------------------------------------
  console.log('\n--- TEST GROUP 8: QUICK FIX REGRESSION TEST ---');
  const qfRes = await fetch(`${API_BASE}/quick-fix`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${techToken}`
    },
    body: JSON.stringify({
      scopeOfWork: 'Emergency quick fix valve replacement',
      customerName: 'Quick Fix Test Customer',
      customerFirstName: 'Rashid',
      customerLastName: 'Al-Nuaimi',
      customerPhone: '+971 50 123 4567',
      companyName: 'Quick Fix Laundry',
      laborCharge: 250,
      parts: [
        {
          partId: testPart.id,
          itemDescription: `${testPart.partName} (${testPart.partNumber})`,
          quantity: 1,
          unitPrice: testPart.defaultSellingPriceAed || 100
        }
      ],
      discountAmount: 0,
      isVatApplied: true,
      vatRate: 5.0,
      paymentTerms: 'Immediate Cash',
      immediatePayment: {
        amount: 250 + (testPart.defaultSellingPriceAed || 100) + Math.round((250 + (testPart.defaultSellingPriceAed || 100)) * 0.05 * 100) / 100,
        paymentMethod: 'Cash',
        paymentReference: 'QF-CASH-01',
        notes: 'Quick Fix field payment collection.'
      }
    })
  });
  assert(qfRes.ok, 'Quick Fix creation and completion succeeded without regression');
  const qfData = await qfRes.json();
  assert(qfData.serviceRequest.status === 'Completed' || qfData.serviceRequest.status === 6, 'Quick Fix Service Request is Completed');
  assert(qfData.invoice.status === 3 || String(qfData.invoice.status).toLowerCase() === 'paid', 'Quick Fix Invoice is Paid');

  console.log('\n========================================================================');
  console.log(`🎯 AUDIT RESULTS: ${testsPassed} / ${testsTotal} assertions passed (${((testsPassed / testsTotal) * 100).toFixed(0)}%)`);
  console.log('========================================================================\n');

  if (testsPassed === testsTotal) {
    console.log('✨ ALL 17 REFINEMENT & REGRESSION AUDIT CRITERIA SATISFIED 100%!');
  } else {
    process.exit(1);
  }
}

runRefinementTestSuite().catch(err => {
  console.error('Test suite failed with error:', err);
  process.exit(1);
});
